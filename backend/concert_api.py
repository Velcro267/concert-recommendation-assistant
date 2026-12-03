
import os
import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("SERPAPI_API_KEY")
BASE_URL = "https://serpapi.com/search.json"


def _make_request(params: dict) -> dict:
    """Send a request to SerpApi and handle API errors."""

    if not API_KEY:
        return {"error": "SerpApi API key is missing."}

    # Add authentication and language settings.
    params = {
        **params,
        "api_key": API_KEY,
        "hl": "en",
        "gl": "us"
    }

    try:
        response = requests.get(
            BASE_URL,
            params=params,
            timeout=30
        )

        data = response.json()

        if response.status_code != 200:
            return {
                "error": f"SerpApi HTTP error: {response.status_code}"
            }

        if "error" in data:
            return {"error": "SerpApi could not complete the search."}

        return data

    except requests.exceptions.Timeout:
        return {"error": "SerpApi request timed out."}

    except requests.exceptions.RequestException:
        return {"error": "Unable to connect to SerpApi."}

    except ValueError:
        return {"error": "Invalid response received from SerpApi."}


def search_concerts(location: str, search_terms: str) -> dict:
    """Search for upcoming concerts matching a user's preferences.

    Args:
        location: City and state where concerts should be searched.
        search_terms: Concert search criteria, including preferred
            artists, genres, dates, or other relevant preferences.

    Returns:
        A dictionary containing matching concert listings.
    """

    query = f"{search_terms} concerts in {location}"

    params = {
        "engine": "google",
        "q": query,
        "location": location
    }

    data = _make_request(params)

    if "error" in data:
        return data

    events = data.get("events_results", [])
    concerts = []

    # Keep only fields relevant to concert recommendations.
    for event in events:
        concerts.append({
            "title": event.get("title"),
            "type": event.get("type"),
            "date": event.get("date"),
            "time": event.get("time"),
            "address": event.get("address", []),
            "event_token": event.get("event_token")
        })

    return {
        "query": query,
        "location": location,
        "event_count": len(concerts),
        "events": concerts
    }


def get_concert_details(event_token: str) -> dict:
    """Retrieve detailed information about a previously discovered concert.

    Args:
        event_token: Event token returned by search_concerts.

    Returns:
        A dictionary containing the event date, venue,
        and available ticket information.
    """

    if not event_token:
        return {"error": "An event token is required."}

    params = {
        "engine": "google_event_details",
        "event_token": event_token
    }

    data = _make_request(params)

    if "error" in data:
        return data

    event = data.get("event_details")

    if not event:
        return {"error": "No event details found."}

    venue = event.get("venue") or {}
    date = event.get("date") or {}

    # Extract ticket sources, links, and available prices.
    tickets = []

    for ticket in event.get("ticket_info", []):
        tickets.append({
            "source": ticket.get("source"),
            "link": ticket.get("link"),
            "price": ticket.get("price"),
            "extracted_price": ticket.get("extracted_price")
        })

    return {
        "title": event.get("title"),
        "date": date.get("when"),
        "venue": venue.get("name"),
        "venue_website": venue.get("link"),
        "ticket_info": tickets
    }
