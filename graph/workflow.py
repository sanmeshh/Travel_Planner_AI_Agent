from langgraph.graph import StateGraph
from graph.state import TripState
from agents.conflict_resolver import resolve_group
from schemas.preferences import UserPreference
from langgraph.graph import StateGraph, END
from agents.itinerary_agent import plan_itinerary

def resolve(state: TripState):
    #pydantic models
    prefs = [
        UserPreference(**p)
        for p in state.preferences.values()
    ]

    result = resolve_group(prefs)

    # store as dict ONLY
    state.resolved = result.model_dump()

    return state.model_dump()

def should_retry(state: TripState):
    
    if not state.itinerary or len(state.itinerary) < 1:
        print("No more links ,printing the itinerary")
        return "plan_itinerary" 
    
    #check for duplicate links 
    all_links = [act.get('link') for day in state.itinerary for act in day['activities'] if act.get('link')]
    count=0
    if len(all_links) != len(set(all_links)) and len(all_links) > 0 and count<3:
        
        print("DUPLICATE LINKS DETECTED DOST",count)
        count+=1
        return "plan_itinerary"
    
    print('Itinerary generated successfully')
    return END

builder = StateGraph(TripState)

builder.add_node("resolve", resolve)
builder.add_node("plan_itinerary", plan_itinerary)

builder.set_entry_point("resolve")
builder.add_edge("resolve", "plan_itinerary")


builder.add_conditional_edges(
    "plan_itinerary",  
    should_retry,       
    {
        "plan_itinerary": "plan_itinerary", #if fails loop back
        END: END                           
    }
)

app = builder.compile()


