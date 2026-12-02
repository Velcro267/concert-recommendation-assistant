import os
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key is missing.")

client = genai.Client(api_key=api_key)

MODEL = "gemini-3.5-flash-lite"

# Test 1: Basic text generation

response = client.models.generate_content(
    model=MODEL,
    contents="Explain what a personalized concert recommendation assistant does in two sentences."
)

print("--- TEXT GENERATION ---")
print(response.text)


# Test 2: Function calling

def search_concerts(location: str, genre: str) -> dict:
    """Search for concerts in a specified location and music genre.

    Args:
        location: The city where concerts should be searched.
        genre: The preferred music genre.
    """

    print("\n--- FUNCTION INVOCATION ---")
    print(f"Location: {location}")
    print(f"Genre: {genre}")

    return {
        "location": location,
        "genre": genre,
        "status": "Test function executed successfully."
    }


response = client.models.generate_content(
    model=MODEL,
    contents="Search for upcoming jazz concerts in Philadelphia.",
    config=types.GenerateContentConfig(
        tools=[search_concerts],
        system_instruction=(
            "You are a concert recommendation assistant. "
            "Use the search_concerts tool when a user "
            "requests concert information. "
            "Do not invent concert information."
        )
    )
)

print("\n--- FUNCTION CALLING RESPONSE ---")
print(response.text)