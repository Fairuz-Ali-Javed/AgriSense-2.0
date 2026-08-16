import requests
from config import YOUTUBE_API_KEY

YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"


def search_crop_videos(crop_name: str, max_results: int = 5) -> list[dict]:
    print(f"\n YOUTUBE CLIENT: searching for {crop_name} ")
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
        response = requests.get(YOUTUBE_SEARCH_URL, params=params, timeout=10)

        if response.status_code == 403:
            print("YouTube API: 403 forbidden — quota or key restriction.")
            return []
        if response.status_code == 429:
            print("YouTube API: 429 rate limit hit.")
            return []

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
        print(f"YouTube: found {len(results)} videos.")
        return results

    except Exception as e:
        print(f"YouTube client error: {e}")
        return []