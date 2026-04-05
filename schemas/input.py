from pydantic import BaseModel
from typing import List, Optional
from schemas.preferences import BudgetRange
from datetime import date

class PreferenceInput(BaseModel):
    budget: Optional[BudgetRange] = None
    preferred_location: Optional[str] = None
    trip_type: Optional[str] = None
    activities: List[str] = []   
    # Change these temporarily to str to see if the save works
    startdate: Optional[str] = None
    enddate: Optional[str] = None

    
