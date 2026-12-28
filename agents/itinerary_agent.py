import json
import re
from langchain_tavily import TavilySearch
from agents.llm_wrapper import llm

search_tool = TavilySearch(max_results=5, topic="general")

def parse_itinerary_response(raw):
    """Parse and validate the LLM's itinerary JSON."""
    if hasattr(raw, "content"):
        raw = raw.content

    if not isinstance(raw, str) or not raw.strip():
        raise ValueError(f"LLM returned an empty or invalid response: {raw!r}")

    text = raw.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
    text = re.sub(r"\s*```$", "", text)

    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        print(
            f"Invalid itinerary JSON: {exc}; "
            f"response_length={len(text)}; "
            f"response_start={text[:250]!r}"
        )
        raise ValueError("LLM returned malformed itinerary JSON") from exc

    if not isinstance(data, dict):
        raise ValueError("Expected a JSON object for the itinerary")

    days = data.get("days")
    if not isinstance(days, list) or not days:
        raise ValueError("Itinerary JSON has no non-empty 'days' list")

    for index, day in enumerate(days):
        if not isinstance(day, dict):
            raise ValueError(f"Day {index + 1} must be an object")

        activities = day.get("activities")
        if not isinstance(activities, list):
            raise ValueError(f"Day {index + 1} has no valid activities list")

        for activity in activities:
            if not isinstance(activity, dict):
                raise ValueError(f"Day {index + 1} contains an invalid activity")

    return days


def plan_itinerary(state):
    if hasattr(state, "model_dump"):
        state = state.model_dump()

    resolved = state.get("resolved")
    if not isinstance(resolved, dict):
        raise ValueError("Cannot plan itinerary: resolved group preferences are missing")

    required = [
        "final_location",
        "trip_type",
        "final_start_date",
        "final_end_date",
        "final_budget",
    ]
    missing = [key for key in required if not resolved.get(key)]
    if missing:
        raise ValueError(f"Missing resolved trip fields: {', '.join(missing)}")

    activities = resolved.get("activities") or []
    activities_str = ", ".join(activities) if activities else "sightseeing and local attractions"
    trip_type = (
        resolved["trip_type"]
        if resolved["trip_type"].lower() != "not specified"
        else ""
    )

    #reuse cached/previous tavily results if this attempt is a retry
    search_results = state.get("search_results")

    if not search_results:
        query = (
            f"Top-rated venues and attractions for {activities_str} "
            f"in {resolved['final_location']} {trip_type} "
            "with official websites or booking links"
        ).strip()

        try:
            raw_search = search_tool.invoke({"query": query})
            search_results = (
                raw_search.get("results", [])
                if isinstance(raw_search, dict)
                else raw_search
            )
        except Exception as exc:
            print(f"Tavily search failed: {type(exc).__name__}: {exc}")
            raise RuntimeError("Unable to retrieve travel search results") from exc

        if not search_results:
            raise ValueError("Travel search returned no results; cannot verify venue links")

    sys_prompt = """
You are a travel itinerary planner.

Return ONLY valid JSON, with no Markdown fences or extra commentary.
Use exactly this structure:
{
  "days": [
    {
      "day_number": 1,
      "theme": "A distinct daily theme",
      "activities": [
        {
          "time": "10:00 AM",
          "desc": "Specific activity and venue",
          "link": "https://example.com"
        }
      ]
    }
  ]
}

Rules:
-Make the itinerary practically achievable within the Group budget
- Strictly obey ALL inclusion and exclusion constraints in Preferred activities 
* Essential logistics (arrival/departure transit, hotel check-in/stay, meals, and rest) are always allowed.
* When a user specifies a strict scope like "water park only" or "no trekking", NEVER add unrelated sightseeing detours (such as viewpoints, forts, or hikes)—keep non-transit slots
 focused strictly on the requested activity, water-park/resort facilities, or relaxing at the hotel.
- Never invent URLs or claim a link was verified if it was not.
- Prefer official venue websites or booking pages.
- Use a Google Maps search link (with unique place query parameters) if no reliable venue link is available.
- Every single activity across all days MUST have a unique URL.
- Give each day a distinct theme and avoid repeating major venues (unless the user explicitly requested a single-venue or "only" activity).
- Include reasonable travel and rest buffers.
- Follow the supplied dates and budget.
- Do not claim prices or availability are confirmed unless the evidence supports that claim.
- Ensure all JSON strings and brackets are correctly closed.
"""


    user_prompt = f"""
Trip start: {resolved['final_start_date']}
Trip end: {resolved['final_end_date']}
Destination: {resolved['final_location']}
Trip style: {resolved['trip_type']}
Group budget: {resolved['final_budget']}
Preferred activities: {activities}


Travel search results:
{json.dumps(search_results, ensure_ascii=False, default=str)}

Total days required: {resolved['total_days']}
(You MUST generate exact objects for day_number 1 through remaning {resolved['total_days']}).


Create an itinerary covering the full trip duration using ONLY activities that strictly
comply with Preferred activities and any negative exclusions,keeping in mind of the preferences and constraints.
"""

    #inject the validation feedback from validate_itinerary() in the retry loop
    #either no days in the itinerary or the search didnt give proper unique venues/ urls
    validation_error = state.get("validation_error")
    if validation_error:
        user_prompt += (
            f"\nIMPORTANT FIX REQUIRED FROM PREVIOUS ATTEMPT: {validation_error}\n"
            "Fix this issue and ensure every activity URL is strictly unique."
        )

    response = llm.invoke(sys_prompt, user_prompt)
    days = parse_itinerary_response(response)

    print(f"Itinerary generated: {len(days)} days")

    return {
        "itinerary": days,
        "search_results": search_results,
    }