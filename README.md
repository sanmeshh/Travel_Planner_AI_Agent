# Group Travel Planner

An intelligent group trip planning application that uses AI-powered conflict resolution to create collaborative itineraries. This project combines multiple user preferences into a unified trip plan using LangGraph, Groq LLM, and FastAPI.
ChatGPT and Gemini are great single-player brainstormers, but they fail at multi-user planning because llms compromise unfairly on hard budgets and lack a shared state that facilitates a multi user planner.
## 🎯 Features

- **Group Preference Collection**: Users submit their travel preferences including budget, location, activities, and dates
- **Intelligent Conflict Resolution**: AI-powered system resolves conflicting preferences using voting algorithms and LLM reasoning
- **Automated Itinerary Generation**: Generates detailed day-by-day trip itineraries based on group decisions
- **Decision Explanations**: Provides transparent explanations for all resolved conflicts and excluded preferences
- **Session Management**: Supports multiple concurrent trip planning sessions
- **Group Locking**: Prevents new members from joining after the group is finalized
- **Real-time Status Updates**: Track user readiness and resolution progress

## 🏗️ Architecture
<img width="1536" height="1024" alt="ChatGPT Image Jun 16, 2026, 10_31_00 AM" src="https://github.com/user-attachments/assets/34d1e5b3-a327-4499-8fa8-e7e82a876eb7" />


### Backend Structure

```
├── agents/                    # AI agents for various tasks
│   ├── conflict_resolver.py   # Resolution algorithms for group preferences
│   ├── explanation_agent.py   # Generates explanations for decisions
│   ├── itinerary_agent.py     # Creates detailed trip itineraries
│   └── llm_wrapper.py         # LLM integration utilities
├── graph/                     # LangGraph workflow engine
│   ├── state.py              # Trip state management
│   └── workflow.py           # Workflow orchestration
├── schemas/                   # Data models
│   ├── input.py              # User preference input schema
│   ├── preferences.py        # Individual user preferences
│   ├── group_preferences.py  # Resolved group preferences
│   └── explanation.py        # Decision explanations
├── api.py                    # FastAPI application
├── requirements.txt          # Python dependencies
└── Dockerfile               # Container configuration
```

### Frontend

React/Vite-based single-page application for user interactions and preference submission.

## 🔑 Key Concepts

### Trip State Management
- **users**: List of participating users
- **preferences**: Dictionary storing each user's preferences
- **ready_users**: Users who have confirmed their preferences
- **expected_users**: Total number of users (set when group is locked)
- **resolved**: Final group decision once all preferences are resolved
- **itinerary**: Generated day-by-day trip plan

### Resolution Algorithms

1. **Budget Resolution**: Intersection of all user budget ranges (most restrictive bounds)
2. **Location Resolution**: Majority voting with alphabetical tie-breaking
3. **Trip Type Resolution**: Most common trip type across all users
4. **Activities Resolution**: Majority voting with fallback to highest vote count
5. **Date Resolution**: Overlapping date ranges with fallback mechanism

## 📋 API Endpoints

### POST `/submit_preferences`
Submit user preferences for a trip session.

**Parameters:**
- `session_id` (query): Unique session identifier
- `user_id` (query): Unique user identifier
- `data` (body): PreferenceInput object containing:
  - `budget`: Budget range (min/max)
  - `preferred_location`: Target location
  - `trip_type`: Type of trip (e.g., adventure, relaxation)
  - `activities`: List of preferred activities
  - `startdate`: Trip start date
  - `enddate`: Trip end date

**Response:**
```json
{
  "status": "saved"
}
```

### POST `/lock_group`
Finalize the group membership. No new users can join after this.

**Parameters:**
- `session_id` (query): Unique session identifier

**Response:**
```json
{
  "status": "locked",
  "expected_users": 3
}
```

### POST `/ready`
Mark user as ready and trigger conflict resolution if all users are ready.

**Parameters:**
- `session_id` (query): Unique session identifier
- `user_id` (query): Unique user identifier

**Response (Waiting):**
```json
{
  "status": "waiting",
  "ready": ["user1", "user2"],
  "users": ["user1", "user2", "user3"],
  "expected_users": 3
}
```

**Response (Final):**
```json
{
  "status": "final",
  "result": {
    "final_location": "Paris",
    "trip_type": "adventure",
    "activities": ["sightseeing", "hiking"],
    "final_start_date": "2024-06-01",
    "final_end_date": "2024-06-10",
    "total_days": 10,
    "final_budget": {"min_budget": 1000, "max_budget": 2000},
    "votes": {...},
    "excluded_preferences": {...},
    "reasoning": {...}
  },
  "explanation": "The group decided on Paris because...",
  "itinerary": [...]
}
```

### GET `/sessions`
Debug endpoint to view all current sessions.

**Response:**
```json
{
  "session_1": { "users": [...], "preferences": {...}, ... }
}
```

## 🚀 Getting Started

### Prerequisites

- Python 3.12+
- Node.js (for frontend development)
- Docker (optional, for containerization)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/sanmeshh/Travel_Planner_AI_Agent.git
   cd Travel_Planner_AI_Agent
   ```

2. **Set up Python environment:**
   ```bash
   python -m venv tripenv
   source tripenv/bin/activate  # On Windows: tripenv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables:**
   Create a `.env` file in the root directory with necessary configurations:
   ```
   GROQ_API_KEY=your_api_key_here
   ```

5. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   ```

### Running the Application

**Backend (FastAPI):**
```bash
uvicorn api:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

**Frontend (Development):**
```bash
cd frontend
npm run dev
```

### Docker Deployment

Build and run the Docker container:
```bash
docker build -t ai-trip-planner .
docker run -p 8000:8000 -e GROQ_API_KEY=your_api_key ai-trip-planner
```

## 📦 Dependencies

- **FastAPI**: Web framework for building the API
- **LangGraph**: Agentic workflow engine for orchestrating AI agents
- **LangChain**: Framework for building LLM applications
- **Groq**: High-speed LLM inference
- **Pydantic**: Data validation and serialization
- **Uvicorn**: ASGI web server
- **python-dotenv**: Environment variable management

## 🔄 Workflow

1. **Session Creation**: A new trip planning session is created with a unique `session_id`
2. **Preference Submission**: Each user submits their travel preferences
3. **Group Lock**: Administrator locks the group to finalize membership
4. **Ready Confirmation**: Users confirm they're ready to resolve preferences
5. **Conflict Resolution**: AI system resolves conflicts using voting and LLM reasoning
6. **Itinerary Generation**: Detailed day-by-day itinerary is generated
7. **Result Delivery**: Final plan, explanations, and itinerary are returned

## 🛠️ Development

### Project Structure

- **agents/**: AI agents for specific planning tasks
- **graph/**: LangGraph workflow definitions
- **schemas/**: Pydantic models for type safety
- **frontend/**: React application
- **api.py**: Main FastAPI application

### Agent Overview

- **Preference Collector Agent**: Collects and normalizes preferences from users into UserPreference schema
- **Conflict Resolver Agent**: Aggregates all user preferences and resolves conflicts using majority voting and budget constraints
- **Itinerary Planner Agent**: Generates detailed day-wise itineraries from resolved preferences
- **Explanation Agent**: Explains trade-offs and rejected preferences to users

### Adding New Features

1. Define data models in `schemas/`
2. Implement agents in `agents/`
3. Update the workflow in `graph/workflow.py`
4. Add API endpoints in `api.py`



