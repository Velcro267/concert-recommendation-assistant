
from backend.gemini_service import ConcertAssistant


def main():
    # Example user profile for testing personalization.
    profile = {
        "location": "Philadelphia, Pennsylvania, United States",
        "favorite_artists": [
            "Radiohead",
            "The Strokes"
        ],
        "favorite_genres": [
            "Indie rock",
            "Alternative rock"
        ],
        "max_ticket_price": 75,
        "travel_radius_miles": 25
    }

    assistant = ConcertAssistant(profile)

    request = (
        "Find upcoming concerts this month "
        "that match my musical interests and budget."
    )

    print("--- USER REQUEST ---")
    print(request)

    response = assistant.recommend(request)

    print("\n--- PERSONALIZED RECOMMENDATIONS ---")
    print(response)

    print("\n--- API USAGE ---")
    print(f"Search calls: {assistant.search_calls}")
    print(f"Detail calls: {assistant.detail_calls}")

    # Test refinement using the existing conversation context.
    follow_up = "Only show me concerts happening on weekends."

    print("\n--- FOLLOW-UP REQUEST ---")
    print(follow_up)

    response = assistant.recommend(follow_up)

    print("\n--- REFINED RECOMMENDATIONS ---")
    print(response)

    print("\n--- FOLLOW-UP API USAGE ---")
    print(f"Search calls: {assistant.search_calls}")
    print(f"Detail calls: {assistant.detail_calls}")

    # Test an additional constraint without repeating the profile.
    follow_up = "Reduce my maximum ticket budget to $30."

    print("\n--- SECOND FOLLOW-UP REQUEST ---")
    print(follow_up)

    response = assistant.recommend(follow_up)

    print("\n--- REFINED RECOMMENDATIONS ---")
    print(response)

    print("\n--- FOLLOW-UP API USAGE ---")
    print(f"Search calls: {assistant.search_calls}")
    print(f"Detail calls: {assistant.detail_calls}")


if __name__ == "__main__":
    main()
