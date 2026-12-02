import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("SERPAPI_API_KEY")

if not api_key:
    raise ValueError("SerpApi API key is missing.")

url = "https://serpapi.com/search.json"

params = {
    "engine": "google",
    "q": "upcoming concerts in Philadelphia",
    "location": "Philadelphia, Pennsylvania, United States",
    "hl": "en",
    "gl": "us",
    "api_key": api_key
}

response = requests.get(url, params=params, timeout=30)
data = response.json()

if response.status_code != 200 or "error" in data:
    print("API Error:", data.get("error", response.status_code))
else:
    events = data.get("events_results", [])

    print(f"Number of events retrieved: {len(events)}")
    print(json.dumps(events, indent=4))



# Test retrieving details for the first event
if events:
    event = events[0]

    details_params = {
        "engine": "google_event_details",
        "event_token": event["event_token"],
        "hl": "en",
        "gl": "us",
        "api_key": api_key
    }

    details_response = requests.get(
        url,
        params=details_params,
        timeout=30
    )

    details_data = details_response.json()

    print("\n--- EVENT DETAILS ---\n")
    print(json.dumps(details_data, indent=4))