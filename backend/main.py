
from uuid import uuid4
from threading import Lock

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from backend.gemini_service import ConcertAssistant
from backend.schemas import (
    UserProfile,
    SessionResponse,
    RecommendationRequest,
    RecommendationResponse
)


app = FastAPI(
    title="Personalized Concert Recommendation Assistant",
    description="AI-powered concert discovery and recommendation API.",
    version="1.0.0"
)

# Allow requests from the local React development server.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"]
)

# Store assistant instances and locks for active conversations.
sessions: dict[str, ConcertAssistant] = {}
session_locks = {}
sessions_lock = Lock()


@app.get("/health")
def health_check():
    """Check whether the backend is running."""

    return {"status": "ok"}


@app.post(
    "/sessions",
    response_model=SessionResponse,
    status_code=201
)
def create_session(profile: UserProfile):
    """Create a personalized assistant session."""

    session_id = str(uuid4())

    # Initialize Gemini using the validated user profile.
    assistant = ConcertAssistant(
        profile.model_dump(exclude_none=True)
    )

    with sessions_lock:
        sessions[session_id] = assistant
        session_locks[session_id] = Lock()

    return SessionResponse(session_id=session_id)


@app.post(
    "/recommend",
    response_model=RecommendationResponse
)
def recommend(data: RecommendationRequest):
    """Generate recommendations within an existing session."""

    with sessions_lock:
        assistant = sessions.get(data.session_id)
        lock = session_locks.get(data.session_id)

    if assistant is None or lock is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found. Create a new session."
        )

    # Prevent overlapping requests from modifying the same chat.
    if not lock.acquire(blocking=False):
        raise HTTPException(
            status_code=409,
            detail="A request is already being processed."
        )

    try:
        response = assistant.recommend(data.request)

        return RecommendationResponse(
            session_id=data.session_id,
            response=response,
            search_calls=assistant.search_calls,
            detail_calls=assistant.detail_calls
        )

    finally:
        lock.release()


@app.delete("/sessions/{session_id}")
def delete_session(session_id: str):
    """Remove a session and its conversation history."""

    with sessions_lock:
        if session_id not in sessions:
            raise HTTPException(
                status_code=404,
                detail="Session not found."
            )

        lock = session_locks[session_id]

        if not lock.acquire(blocking=False):
            raise HTTPException(
                status_code=409,
                detail="A request is already being processed."
            )

        try:
            del sessions[session_id]
            del session_locks[session_id]
        finally:
            lock.release()

    return {"message": "Session deleted successfully."}
