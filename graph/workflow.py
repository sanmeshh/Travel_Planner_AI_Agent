from langgraph.graph import StateGraph,END
from typing import Literal#fixed values 

from graph.state import TripState
from agents.conflict_resolver import resolve_group
from schemas.preferences import UserPreference
from agents.itinerary_agent import plan_itinerary


def resolve(state: TripState):
    preferences = [
        UserPreference(**p)
        for p in state.preferences.values()
    ]
    result = resolve_group(preferences)
    return {"resolved": result.model_dump()}


def validate_itinerary(state: TripState):#retries for itinerary if url arent proper and days 
    itinerary = state.itinerary or []

    if not itinerary:
        return {
            "validation_error": "Itinerary generation returned no days.",
            "retry_count": state.retry_count + 1,
        }

    all_links = [
        activity.get("link")
        for day in itinerary
        for activity in day.get("activities", [])
        if activity.get("link")
    ]

    if len(all_links) != len(set(all_links)):
        return {
            "validation_error": "Duplicate activity URLs detected.Every activity must have a unique venue or search URL.",
            "retry_count": state.retry_count + 1,
        }

    
    

    return {"validation_error": None}


MAX_RETRIES = 5

def route_after_validation(state: TripState) -> Literal["plan_itinerary", "__end__"]:
    if not state.validation_error:
        return END

    if state.retry_count <= MAX_RETRIES:
        return "plan_itinerary"

    #retries exhausted
    raise ValueError(
        f"Itinerary validation failed after {MAX_RETRIES} retries: {state.validation_error}"
    )


builder = StateGraph(TripState)

builder.add_node("resolve", resolve)
builder.add_node("plan_itinerary", plan_itinerary)
builder.add_node("validate_itinerary", validate_itinerary)

builder.set_entry_point("resolve")
builder.add_edge("resolve", "plan_itinerary")
builder.add_edge("plan_itinerary", "validate_itinerary")
builder.add_conditional_edges(
    "validate_itinerary",#the current node ->if error go back to plan_itinerary or if not then go to end
    route_after_validation,#helper function that decides which node to go (over here,plan_itinerary or END)
    {
        "plan_itinerary": "plan_itinerary",
        END: END,
    },
)


app = builder.compile()