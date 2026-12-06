
import os
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai import errors

from backend import concert_api
from prompts.system_prompt import (
    build_system_prompt,
    build_user_prompt
)

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")


class ConcertAssistant:
    """Manage personalized recommendations and conversation context."""

    def __init__(self, profile: dict):
        if not API_KEY:
            raise ValueError("Gemini API key is missing.")

        self.profile = profile
        self.is_first_turn = True
        self.client = genai.Client(api_key=API_KEY)

        self.search_calls = 0
        self.detail_calls = 0

        # Map short event IDs to the original SerpApi tokens.
        self.event_tokens = {}
        self.token_ids = {}

        # Reuse retrieved data within the conversation.
        self.search_cache = {}
        self.details_cache = {}

        # Create a chat session with personalized instructions.
        self.chat = self.client.chats.create(
            model=MODEL,
            config=types.GenerateContentConfig(
                system_instruction=build_system_prompt(profile),
                tools=[
                    self.search_concerts,
                    self.get_concert_details
                ],
                automatic_function_calling=(
                    types.AutomaticFunctionCallingConfig(
                        maximum_remote_calls=8
                    )
                )
            )
        )


    def search_concerts(
        self, location: str, search_terms: str
    ) -> dict:
        """Search for upcoming concerts.

        Args:
            location: City and state for the concert search.
            search_terms: Relevant artists or music genres.
        """

        cache_key = (
            location.strip().lower(),
            search_terms.strip().lower()
        )

        # Reuse identical searches within the session.
        if cache_key in self.search_cache:
            print("\n[CACHE HIT] search_concerts")
            return self.search_cache[cache_key]

        if self.search_calls >= 2:
            return {"error": "Search limit reached for this turn."}

        self.search_calls += 1

        print("\n[TOOL CALL] search_concerts")
        print(f"Location: {location}")
        print(f"Search terms: {search_terms}")

        results = concert_api.search_concerts(
            location, search_terms
        )

        if "error" in results:
            return results

        # Replace long API tokens with short event IDs.
        for event in results.get("events", []):
            token = event.pop("event_token", None)

            if not token:
                continue

            if token not in self.token_ids:
                event_id = f"event_{len(self.event_tokens) + 1}"
                self.event_tokens[event_id] = token
                self.token_ids[token] = event_id

            event["event_id"] = self.token_ids[token]

        self.search_cache[cache_key] = results

        print(f"Events retrieved: {results.get('event_count', 0)}")

        return results





    def get_concert_details(self, event_id: str) -> dict:
        """Retrieve details for a previously discovered concert.

        Args:
            event_id: Short event ID returned by search_concerts.
        """

        if event_id not in self.event_tokens:
            return {"error": "Unknown event ID."}

        # Reuse previously retrieved event details.
        if event_id in self.details_cache:
            print("\n[CACHE HIT] get_concert_details")
            return self.details_cache[event_id]

        if self.detail_calls >= 3:
            return {"error": "Detail retrieval limit reached."}

        self.detail_calls += 1

        print("\n[TOOL CALL] get_concert_details")
        print(f"Event ID: {event_id}")

        token = self.event_tokens[event_id]
        details = concert_api.get_concert_details(token)

        if "error" in details:
            return details

        # Exclude sources that are not ticket vendors.
        excluded_sources = {
            "spotify",
            "apple music",
            "facebook"
        }

        tickets = [
            ticket
            for ticket in details.get("ticket_info", [])
            if (ticket.get("source") or "").lower()
            not in excluded_sources
        ]

        # Prioritize sources with known prices, lowest first.
        tickets.sort(
            key=lambda ticket: (
                ticket.get("extracted_price") is None,
                ticket.get("extracted_price") or 0
            )
        )

        # Limit ticket information sent to Gemini.
        details["ticket_info"] = tickets[:3]
        details["event_id"] = event_id

        self.details_cache[event_id] = details

        print(f"Event: {details.get('title', 'Unavailable')}")

        return details




       def recommend(self, request: str) -> str:
        """Generate recommendations or refine previous results."""

        # Reset API call limits for each user turn.
        self.search_calls = 0
        self.detail_calls = 0

        # Include the saved profile in the initial user prompt.
        # Follow-ups rely on the existing conversation context.
        prompt = build_user_prompt(
            request,
            self.profile if self.is_first_turn else None
        )

        try:
            response = self.chat.send_message(prompt)

            if response.text:
                self.is_first_turn = False
                return response.text

            return "Unable to generate a recommendation."

        except errors.APIError as error:
            # Handle API failures without crashing the application.
            if error.code == 429:
                return (
                    "Gemini's API rate limit has been reached. "
                    "Please wait briefly and retry your request."
                )

            if error.code == 503:
                return (
                    "Gemini is temporarily unavailable. "
                    "Please retry your request."
                )

            print(f"Gemini API error: {error.code}")

            return "An error occurred while generating recommendations."