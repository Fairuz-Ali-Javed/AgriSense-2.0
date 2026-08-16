import requests
from config import OPENWEATHER_API_KEY

BASE_URL = "https://api.openweathermap.org/data/2.5"


def get_current_weather(city: str) -> dict:
    print(f"\n WEATHER CLIENT: current weather for {city} ")
    response = requests.get(
        f"{BASE_URL}/weather",
        params={"q": city, "appid": OPENWEATHER_API_KEY, "units": "metric"},
        timeout=10,
    )
    data = response.json()

    if response.status_code != 200:
        result = {"error": data.get("message", "Unable to fetch weather.")}
        print("Weather error:", result)
        return result

    result = {
        "city": data["name"],
        "temperature_c": data["main"]["temp"],
        "feels_like_c": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "condition": data["weather"][0]["description"],
        "wind_speed": data["wind"]["speed"],
    }
    print("Weather result:", result)
    return result


def get_forecast(city: str) -> dict:
    print(f"\n WEATHER CLIENT: forecast for {city} ")
    response = requests.get(
        f"{BASE_URL}/forecast",
        params={"q": city, "appid": OPENWEATHER_API_KEY, "units": "metric"},
        timeout=10,
    )
    data = response.json()

    if response.status_code != 200:
        result = {"error": data.get("message", "Unable to fetch forecast.")}
        print("Forecast error:", result)
        return result

    forecast = [
        {
            "datetime": item["dt_txt"],
            "temperature": item["main"]["temp"],
            "weather": item["weather"][0]["description"],
        }
        for item in data["list"][:5]
    ]

    result = {"city": city, "forecast": forecast}
    print("Forecast result:", result)
    return result