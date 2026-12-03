
from pydantic import BaseModel, Field, ConfigDict


class UserProfile(BaseModel):
    """Store the user's musical interests and concert preferences."""

    model_config = ConfigDict(str_strip_whitespace=True)

    location: str = Field(min_length=1, max_length=200)
    favorite_artists: list[str] = Field(default_factory=list)
    favorite_genres: list[str] = Field(default_factory=list)
    max_ticket_price: float | None = Field(default=None, ge=0)
    travel_radius_miles: float | None = Field(default=None, gt=0)
    concert_preferences: str = Field(default="", max_length=2000)


class SessionResponse(BaseModel):
    """Return the identifier for a newly created session."""

    session_id: str


class RecommendationRequest(BaseModel):
    """Receive a new request or conversational follow-up."""

    model_config = ConfigDict(str_strip_whitespace=True)

    session_id: str
    request: str = Field(min_length=1, max_length=5000)


class RecommendationResponse(BaseModel):
    """Return recommendations and external API usage."""

    session_id: str
    response: str
    search_calls: int
    detail_calls: int
