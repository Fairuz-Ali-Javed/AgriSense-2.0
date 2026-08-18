"""
Weather tool for the chatbot agent.
Uses OpenWeatherMap's current weather API.
"""

import requests
from langchain.tools import tool
from config import WEATHER_API_KEY

BASE_URL = "https://api.openweathermap.org/data/2.5/weather"


@tool
def get_current_weather(location: str) -> str:
    """
    Get the current weather for a given location (city/town/village name).
    Use this when the farmer asks about today's weather, rain, temperature,
    or general conditions for a specific place.

    Args:
        location: Name of the city/town/area, e.g. "Faridabad" or "Ludhiana".
    """
    if not WEATHER_API_KEY:
        return "Weather service is not configured right now."

    params = {
        "q": location,
        "appid": WEATHER_API_KEY,
        "units": "metric",
    }

    try:
        response = requests.get(BASE_URL, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()

        description = data["weather"][0]["description"]
        temp = data["main"]["temp"]
        feels_like = data["main"]["feels_like"]
        humidity = data["main"]["humidity"]
        wind_speed = data["wind"]["speed"]

        return (
            f"Weather in {location}: {description}, "
            f"temperature {temp}°C (feels like {feels_like}°C), "
            f"humidity {humidity}%, wind speed {wind_speed} m/s."
        )

    except requests.exceptions.HTTPError:
        return f"Could not find weather data for '{location}'. Please check the location name."
    except requests.exceptions.RequestException:
        return "Weather service is temporarily unavailable. Please try again shortly."