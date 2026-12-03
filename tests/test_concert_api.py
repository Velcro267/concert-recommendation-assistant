
import json
from backend.concert_api import (
    search_concerts,
    get_concert_details
)


def main():
    # Test concert discovery.
    results = search_concerts(
        location="Philadelphia, Pennsylvania, United States",
        search_terms="upcoming"
    )

    if "error" in results:
        print(results["error"])
        return

    print("--- CONCERT SEARCH ---")
    print(f"Query: {results['query']}")
    print(f"Events retrieved: {results['event_count']}")

    # Display a summary without the lengthy event tokens.
    for index, event in enumerate(results["events"], start=1):
        print(f"\n{index}. {event['title']}")
        print(f"   Type: {event['type']}")
        print(f"   Date: {event['date']}")
        print(f"   Time: {event['time']}")
        print(f"   Address: {event['address']}")

    # Select the first event with a valid token.
    event = next(
        (e for e in results["events"] if e.get("event_token")),
        None
    )

    if event is None:
        print("\nNo events available for detail retrieval.")
        return

    # Retrieve details for one event to conserve API usage.
    details = get_concert_details(event["event_token"])

    print("\n--- CONCERT DETAILS ---")
    print(json.dumps(details, indent=4))


if __name__ == "__main__":
    main()
