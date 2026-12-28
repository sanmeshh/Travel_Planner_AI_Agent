from agents.itinerary_agent import plan_itinerary

def test_itinerary_node():
    mock_state = {
        "resolved": {
            "final_location": "south goa,Palolem,",
            "activities": ["kayaking",'clubbing','dinner','breakfast'],
            "trip_type": "Adventure",
            "final_budget": {
                "min_budget": 15000,
                "max_budget": 20000,
            },
            "final_start_date": "2026-11-6",
            "final_end_date": "2026-11-10",
        }
    }

    print("Testing itinerary node with Groq and Tavily...")

    try:
        result = plan_itinerary(mock_state)

        itinerary = result.get("itinerary", [])

        if not itinerary:
            print("FAILED: Itinerary is empty.")
            return

        print("SUCCESS: Itinerary generated.")

        for day in itinerary:
            print(f"\nDay {day.get('day_number')}: {day.get('theme')}")

            for activity in day.get("activities", []):
                print(
                    f"  - {activity.get('time')}: "
                    f"{activity.get('desc')} "
                    f"({activity.get('link')})"
                )

    except Exception as exc:
        print(f"FAILED: {type(exc).__name__}: {exc}")
        raise


if __name__ == "__main__":
    test_itinerary_node()
