
# Personalized Concert Recommendation Assistant

## Project Overview

The Personalized Concert Recommendation Assistant is a full-stack AI application that helps users discover upcoming live music events based on their musical interests, location, budget, and concert preferences.

The application combines personalized prompt engineering, Google Gemini's automatic function calling, and real-world concert data retrieved through SerpApi. Users can refine recommendations through follow-up requests while the assistant maintains relevant conversation context.

- **Developer:** Abeil Tedla
- **Institution:** Temple University
- **Course:** CIS 4626 — Deep Learning and LLMs
- **Project Type:** Individual Final Project
- **Domain:** Personalized Music and Live Event Discovery
- **Advanced Technique:** Automatic Function Calling

## Features

### Personalized User Profile

Users can create and save a music profile containing:

- Geographic location
- Favorite artists
- Favorite music genres
- Maximum ticket price
- Preferred travel radius
- Additional concert preferences

The profile is stored in browser localStorage and restored when the application is reopened.

### AI-Powered Concert Recommendations

Users submit natural-language requests to discover concerts matching their interests and constraints. Recommendations may include:

- Event and artist names
- Dates and times
- Venues and locations
- Available ticket prices
- Personalized explanations
- Ticket purchasing links

The assistant distinguishes between matches supported by retrieved information and potential matches with missing details, although classification errors remain possible.

### Automatic Function Calling

Gemini determines when to invoke Python tools that retrieve concert information from SerpApi. The application does not rely exclusively on the model's pretrained knowledge for event recommendations.

### Iterative Refinement

Users can refine recommendations through follow-up requests, such as:

- Only show me concerts happening on Saturdays and Sundays.
- Reduce my maximum ticket budget to $40.
- Focus on smaller venues.

The assistant maintains conversation context within an active backend session.

### Additional Features

- Persistent profile storage
- Live character and estimated token counts
- Markdown-formatted assistant responses
- Session-level caching
- External API request counters
- Loading indicators and error handling
- Backend connection monitoring
- Conversation reset functionality
- Responsive dark-themed interface

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, JavaScript, Vite |
| Styling | CSS |
| Response Rendering | React Markdown |
| Backend | Python, FastAPI, Uvicorn |
| Data Validation | Pydantic |
| LLM Provider | Google Gemini |
| LLM SDK | Google Gen AI SDK |
| Default LLM | gemini-3.5-flash-lite |
| External Event Data | SerpApi |
| Advanced Technique | Automatic Function Calling |
| Profile Persistence | Browser localStorage |
| Conversation State | Gemini chat sessions and Python in-memory storage |
| Version Control | Git and GitHub |

## System Architecture

The application separates the user interface, backend API, prompt engineering layer, LLM integration, and external event retrieval.

```mermaid
flowchart TD
    U[User] <--> F[React Frontend]
    F <--> L[Browser localStorage]
    F <-->|HTTP / JSON| B[FastAPI Backend]
    B <--> S[ConcertAssistant Session]
    S <--> P[Prompt Engineering Layer]
    S <--> C[Conversation Context and Caches]
    S <-->|Prompts and Responses| G[Google Gemini API]
    G <-->|Automatic Function Calling| T[Python Callable Tools]
    T <-->|Event Searches and Details| E[SerpApi]
```

### Data Flow

1. The user enters and saves a personalized music profile.
2. The frontend stores the profile in localStorage.
3. When the user submits an initial request, the frontend creates a backend session.
4. The backend constructs a personalized system prompt and initializes a Gemini chat session.
5. A dynamic user prompt is constructed using the current date, the request, and the saved profile for the initial turn.
6. Gemini determines whether external concert information is needed and invokes the appropriate Python tools.
7. The tools retrieve and process event information through SerpApi or return previously cached results.
8. Gemini incorporates the retrieved information into a personalized response.
9. FastAPI returns the response and external request counters to the frontend.
10. React renders the response using Markdown.
11. Follow-up requests reuse the active session and relevant conversation history.

## Prompt Engineering

The prompt engineering layer is implemented in `prompts/system_prompt.py`.

The system prompt defines:

- The assistant's role and responsibilities
- Personalization using structured profile information
- Constraint preservation across follow-up requests
- Concert search and tool invocation strategies
- Accuracy and reliability instructions
- Uncertainty communication
- Recommendation structure and tone

The system prompt incorporates the saved user profile as structured JSON.

The initial user prompt combines the current date, saved profile, and free-text request. Subsequent user prompts include the current date and refinement request while relying on the existing conversation context.

Explicit user requests can override corresponding saved preferences within a conversation without permanently changing the stored profile.

## Advanced Technique: Automatic Function Calling

The application uses Gemini's automatic function calling capabilities to retrieve external concert information.

Two Python functions are registered as callable tools.

| Function | Parameters | Purpose |
| --- | --- | --- |
| `search_concerts` | `location`, `search_terms` | Discover candidate concert events |
| `get_concert_details` | `event_id` | Retrieve detailed event and ticket information |

Gemini determines which tools to invoke and constructs the corresponding function arguments based on the user's request and conversation context.

The Python implementation includes additional safeguards:

- Maximum of two external search requests per user turn
- Maximum of three external detail requests per user turn
- Automatic function calling configuration with a maximum remote-call setting of eight
- Session-level caching of search results and event details
- Short event identifiers mapped to original SerpApi event tokens
- Validation of event identifiers
- Filtering of selected non-ticket sources
- Limiting ticket information to three entries per retrieved event

These mechanisms reduce redundant requests, limit retrieval overhead, and help control API usage.

The application uses tool-based retrieval rather than an embedding-based Retrieval-Augmented Generation (RAG) pipeline.

## Project Structure

```text
concert-recommendation-assistant/
├── backend/
│   ├── __init__.py
│   ├── concert_api.py
│   ├── gemini_service.py
│   ├── main.py
│   └── schemas.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Conversation.jsx
│   │   │   └── ProfileForm.jsx
│   │   ├── api.js
│   │   ├── profile.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── prompts/
│   ├── __init__.py
│   └── system_prompt.py
├── tests/
│   ├── __init__.py
│   ├── test_serpapi.py
│   ├── test_gemini.py
│   ├── test_concert_api.py
│   └── test_assistant.py
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

### Component Responsibilities

- `backend/concert_api.py`: Communicates with SerpApi and processes event search and detail responses.
- `backend/gemini_service.py`: Manages Gemini integration, automatic function calling, conversation context, caching, and API request limits.
- `backend/main.py`: Defines the FastAPI endpoints and manages backend sessions.
- `backend/schemas.py`: Defines and validates API request and response models.
- `prompts/system_prompt.py`: Defines the system prompt and dynamic prompt construction functions.
- `frontend/`: Contains the React user interface, profile persistence, API client, and conversation management.
- `tests/`: Contains development and API integration test scripts.

## Local Setup Instructions

### 1. Prerequisites

The following software and credentials are required:

- Git
- Python 3.11
- Node.js 22.12 or later within the Node.js 22 release line
- npm
- Google Gemini API key
- SerpApi API key

The application was developed and tested using:

- Python 3.11.9
- Node.js 22.23.5
- npm 10.9.9
- React 19.3.1
- Vite 7.3.8

API keys can be obtained from:

- [Google AI Studio](https://aistudio.google.com/apikey)
- [SerpApi](https://serpapi.com/)

API usage may be subject to provider quotas, rate limits, and billing policies.

### 2. Clone the Repository

```bash
git clone https://github.com/Velcro267/concert-recommendation-assistant.git
cd concert-recommendation-assistant
```

### 3. Create the Python Virtual Environment

On macOS or Linux:

```bash
python3.11 -m venv .venv
source .venv/bin/activate
```

On Windows PowerShell:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 4. Install Backend Dependencies

With the virtual environment activated:

```bash
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

The root `requirements.txt` contains the pinned Python dependencies.

### 5. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a template.

On macOS or Linux:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Open `.env` and provide your own API credentials:

```dotenv
SERPAPI_API_KEY=your_serpapi_api_key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

The configured Gemini model must be available to your API account and support the required function calling capabilities.

API credentials are stored on the backend and must never be committed to the repository or included in frontend source code.

### 6. Install Frontend Dependencies

From the project root:

```bash
cd frontend
npm ci
```

The `package-lock.json` file records the resolved frontend dependency versions for reproducible installation.

### 7. Start the Backend

Open a terminal in the project root and activate the Python virtual environment if it is not already active.

Run:

```bash
python -m uvicorn backend.main:app --reload
```

The backend will be available at:

- API: http://127.0.0.1:8000
- Interactive API documentation: http://127.0.0.1:8000/docs
- Health endpoint: http://127.0.0.1:8000/health

Keep this terminal running.

### 8. Start the Frontend

Open a separate terminal and navigate to the frontend directory.

```bash
cd frontend
npm run dev
```

If the new terminal is not already in the project root, navigate to the cloned repository first.

Open the application in your browser:

http://localhost:5173/

Both the backend and frontend servers must be running for AI recommendations to work.

The frontend is configured to use port 5173, consistent with the backend's Cross-Origin Resource Sharing (CORS) configuration.

## Using the Application

1. Enter your location, favorite artists, favorite genres, budget, travel radius, and any additional preferences.
2. Click **Save Profile**.
3. Confirm that the backend connection indicator displays **Backend connected**.
4. Enter a natural-language concert recommendation request.
5. Click **Send Request**.
6. Review the generated recommendations and available ticket information.
7. Submit follow-up requests to refine the results.
8. Click **New Conversation** to clear the current conversation while retaining your saved profile.

### Example User Profile

| Field | Example |
| --- | --- |
| Location | Philadelphia, Pennsylvania |
| Favorite Artists | MIKE, Sideshow |
| Favorite Genres | Hip-hop, Rap |
| Maximum Ticket Price | $75 |
| Travel Radius | 25 miles |
| Additional Preferences | None |

### Example Conversation

Initial request:

> Find upcoming hip-hop concerts this month that match my musical interests and budget.

First follow-up:

> Only show me concerts happening on Saturdays and Sundays.

Second follow-up:

> Reduce my maximum ticket budget to $40.

The assistant uses the existing conversation context to refine the recommendations while preserving relevant constraints.

Actual results depend on retrieved event data, API availability, and model behavior.

## Backend API Endpoints

| HTTP Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Check backend availability |
| POST | `/sessions` | Create a personalized assistant session |
| POST | `/recommend` | Generate recommendations or follow-up responses |
| DELETE | `/sessions/{session_id}` | Delete an existing session |

The interactive FastAPI documentation provides additional information about request schemas and response formats.

## Testing and Evaluation

The application was tested through standalone API integration scripts, backend API testing, frontend validation, and full-stack evaluation.

Four distinct recommendation scenarios were evaluated:

| Scenario | Evaluation Focus |
| --- | --- |
| Indie rock and alternative rock | Personalization, search strategy, and budget refinement |
| Jazz | Venue preferences, unknown ticket prices, and caching |
| Restrictive Radiohead request | No-results handling and strict artist constraints |
| Hip-hop and rap | Revised prompt construction and consecutive follow-up refinements |

Across these four scenarios, nine recommendation turns were evaluated, including five follow-up requests.

The tests demonstrated autonomous tool invocation, personalized responses, conversation context retention, and reuse of previously retrieved information. They also revealed limitations involving search strategy, incomplete event verification, and inconsistent recommendation classification.

The first three scenarios used the original user prompt construction. The hip-hop scenario was conducted after the initial user prompt was revised to explicitly incorporate the saved profile.

Additional frontend and backend checks included:

- Profile validation and persistence
- Browser-to-backend communication
- Session creation and deletion
- Backend disconnection and reconnection
- Missing-session recovery following a backend restart
- Responsive layout
- Markdown rendering
- Frontend linting and production builds

### Running Development Tests

From the project root with the Python virtual environment activated:

```bash
python -m tests.test_concert_api
python -m tests.test_assistant
```

These development scripts may make real API requests and consume provider quotas.

### Frontend Code Quality and Build

From the frontend directory:

```bash
npm run lint
npm run build
```

The production build is generated in `frontend/dist/`.

## Known Limitations

The application is a working academic prototype rather than a production-ready concert recommendation service.

- Event search results may be incomplete, outdated, or incorrectly classified.
- Ticket prices and availability can change.
- Some events may have unavailable pricing or ticket links.
- AI-generated recommendations may contain factual inaccuracies or incorrectly classify events as valid matches.
- Exact geographic travel distances are not calculated.
- Search and detail request limits restrict the number of candidates evaluated per turn.
- Ticket links are not independently validated.
- Session-level caches do not automatically expire or refresh.
- Conversation sessions are stored in memory and are lost when the backend restarts.
- API rate limits and service interruptions may affect recommendation generation.

Users should confirm event details and ticket information with official venues or ticket providers before purchasing.

## Privacy and Responsible AI

The saved music profile is stored locally in the user's browser. Relevant profile information and user requests are transmitted to Gemini for personalized recommendation generation. Search terms and locations are transmitted to SerpApi when event retrieval is needed.

API credentials remain on the backend and are excluded from version control.

The application includes prompt-based accuracy instructions, uncertainty disclosures, external request limits, and a user-facing disclaimer. These measures reduce certain risks but do not guarantee the accuracy or completeness of generated recommendations.

The application is intended for local use and does not implement production-level authentication or encrypted profile storage. Users should avoid entering sensitive personal information.

## Future Improvements

Potential improvements include:

- Deterministic filtering of event dates and ticket prices
- Improved genre and artist matching
- Geographic distance calculations
- Direct validation of ticket purchasing links
- Structured recommendation objects
- Time-aware cache expiration
- More comprehensive event retrieval
- Persistent conversation history
- Expanded automated testing

## References

- [Google Gemini API Documentation](https://ai.google.dev/gemini-api/docs)
- [SerpApi Documentation](https://serpapi.com/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vite.dev/)
- [React Markdown](https://github.com/remarkjs/react-markdown)

---

Developed as an individual final project for CIS 4626 — Deep Learning and LLMs at Temple University, Fall 2026.
