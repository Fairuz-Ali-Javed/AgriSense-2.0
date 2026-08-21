import functools
import sys
from pathlib import Path
from urllib.parse import quote
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import requests
from config import YOUTUBE_API_KEY

YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"

def _fallback_videos(crop_name: str) -> list[dict]:
    crop = crop_name.capitalize() if crop_name else "Wheat"
    q_crop = quote(crop)

    return [
        {
            "title": f"Complete {crop} Cultivation & Farming Guide (ICAR Standard)",
            "url": f"https://www.youtube.com/results?search_query=how+to+grow+{q_crop}",
            "channel": "Kisan Krishi Mitra",
            "thumbnail": "",
        },
        {
            "title": f"{crop} Fertilizer Schedule & Disease Control Methods",
            "url": f"https://www.youtube.com/results?search_query={q_crop}+fertilizer+schedule+disease+control",
            "channel": "AgriTech India",
            "thumbnail": "",
        },
        {
            "title": f"High-Yield Organic Farming Techniques for {crop}",
            "url": f"https://www.youtube.com/results?search_query={q_crop}+organic+farming+tips",
            "channel": "Digital Farmer India",
            "thumbnail": "",
        },
    ]

@functools.lru_cache(maxsize=64)
def _cached_search_crop_videos(crop_name_key: str, max_results: int = 5) -> list[dict]:
    crop_name = crop_name_key.capitalize()
    if not YOUTUBE_API_KEY:
        return _fallback_videos(crop_name)

    query = f"how to grow {crop_name} farming guide"
    params = {
        "part": "snippet",
        "q": query,
        "type": "video",
        "maxResults": max_results,
        "relevanceLanguage": "en",
        "safeSearch": "strict",
        "key": YOUTUBE_API_KEY,
    }

    try:
        response = requests.get(YOUTUBE_SEARCH_URL, params=params, timeout=3.5)

        if response.status_code in (403, 429):
            return _fallback_videos(crop_name)

        response.raise_for_status()
        data = response.json()

        results = [
            {
                "title": item["snippet"]["title"],
                "url": f"https://www.youtube.com/watch?v={item['id']['videoId']}",
                "channel": item["snippet"]["channelTitle"],
                "thumbnail": item["snippet"]["thumbnails"]["medium"]["url"],
            }
            for item in data.get("items", [])
        ]

        if not results:
            return _fallback_videos(crop_name)

        return results

    except Exception:
        return _fallback_videos(crop_name)

def search_crop_videos(crop_name: str, max_results: int = 5) -> list[dict]:
    print(f"\n YOUTUBE CLIENT: searching for {crop_name} ")
    crop_key = crop_name.strip().lower() if crop_name else "wheat"
    return _cached_search_crop_videos(crop_key, max_results)

