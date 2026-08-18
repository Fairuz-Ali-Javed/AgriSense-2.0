"""
YouTube video search tool for the chatbot agent.
Uses YouTube Data API v3.
"""

import requests
from langchain.tools import tool
from config import YOUTUBE_API_KEY

SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"


@tool
def search_youtube_video(query: str) -> str:
    """
    Search YouTube for a relevant video and return its title and link.
    Use this when the farmer wants to see a video on how to grow, treat,
    or manage a crop/problem (e.g. "how to grow wheat", "tomato pest control video").

    Args:
        query: What to search for, e.g. "how to grow wheat" or "tomato leaf curl treatment".
    """
    if not YOUTUBE_API_KEY:
        return "Video search is not configured right now."

    params = {
        "part": "snippet",
        "q": query,
        "type": "video",
        "maxResults": 1,
        "relevanceLanguage": "hi",
        "key": YOUTUBE_API_KEY,
    }

    try:
        response = requests.get(SEARCH_URL, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()

        items = data.get("items", [])
        if not items:
            return f"No relevant video found for '{query}'."

        video = items[0]
        video_id = video["id"]["videoId"]
        title = video["snippet"]["title"]
        link = f"https://www.youtube.com/watch?v={video_id}"

        return f"{title}: {link}"

    except requests.exceptions.RequestException:
        return "Video search is temporarily unavailable. Please try again shortly."