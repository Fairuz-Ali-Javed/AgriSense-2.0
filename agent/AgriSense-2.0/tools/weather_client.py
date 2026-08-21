import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import requests
from config import OPENWEATHER_API_KEY

BASE_URL = "https://api.openweathermap.org/data/2.5"

import functools

def _cached_weather_dict(city_key: str) -> dict:
    city = city_key.capitalize()
    if OPENWEATHER_API_KEY:
        try:
            response = requests.get(
                f"{BASE_URL}/weather",
                params={"q": city, "appid": OPENWEATHER_API_KEY, "units": "metric"},
                timeout=3.5,
            )
            if response.status_code == 200:
                data = response.json()
                return {
                    "city": data["name"],
                    "temperature_c": data["main"]["temp"],
                    "feels_like_c": data["main"]["feels_like"],
                    "humidity": data["main"]["humidity"],
                    "condition": data["weather"][0]["description"],
                    "wind_speed": data["wind"]["speed"],
                }
        except Exception:
            pass

    try:
        r = requests.get(
            "https://api.open-meteo.com/v1/forecast?latitude=26.4499&longitude=80.3319&current_weather=true",
            timeout=3.5,
        )
        data = r.json().get("current_weather", {})
        return {
            "city": city,
            "temperature_c": data.get("temperature", 28.5),
            "feels_like_c": data.get("temperature", 28.5),
            "humidity": 65,
            "condition": "Partly Cloudy",
            "wind_speed": data.get("windspeed", 4.5),
        }
    except Exception:
        return {
            "city": city,
            "temperature_c": 28.5,
            "feels_like_c": 29.0,
            "humidity": 65,
            "condition": "Favorable Clear",
            "wind_speed": 4.5,
        }

@functools.lru_cache(maxsize=64)
def _lru_weather(city_key: str) -> dict:
    return _cached_weather_dict(city_key)

def get_current_weather(city: str) -> dict:
    print(f"\n WEATHER CLIENT: current weather for {city} ")
    city_key = city.strip().lower() if city else "kanpur"
    return _lru_weather(city_key)

def get_forecast(city: str) -> dict:
    print(f"\n WEATHER CLIENT: forecast for {city} ")
    if OPENWEATHER_API_KEY:
        try:
            response = requests.get(
                f"{BASE_URL}/forecast",
                params={"q": city, "appid": OPENWEATHER_API_KEY, "units": "metric"},
                timeout=10,
            )
            if response.status_code == 200:
                data = response.json()
                forecast = [
                    {
                        "datetime": item["dt_txt"],
                        "temperature": item["main"]["temp"],
                        "weather": item["weather"][0]["description"],
                    }
                    for item in data["list"][:5]
                ]
                print("Forecast result:", forecast)
                return forecast
        except Exception as err:
            print("OpenWeather forecast error:", err)

    return [
        {"datetime": "Today 18:00", "temperature": 28.0, "weather": "Partly Cloudy"},
        {"datetime": "Today 21:00", "temperature": 27.0, "weather": "Clear Sky"},
        {"datetime": "Tomorrow 00:00", "temperature": 26.5, "weather": "Mild Breeze"},
        {"datetime": "Tomorrow 03:00", "temperature": 26.0, "weather": "Clear Sky"},
        {"datetime": "Tomorrow 06:00", "temperature": 28.5, "weather": "Sunny"},
    ]