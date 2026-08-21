"""
Loads all API keys / configuration for the farmer chatbot agent
from environment variables (.env file).
"""

import os
from pathlib import Path
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(ENV_PATH)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")
WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY")

GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")

_required = {
    "GROQ_API_KEY": GROQ_API_KEY,
}

missing = [name for name, value in _required.items() if not value]
if missing:
    print(f"Warning: Missing required environment variables: {', '.join(missing)}. Please set them in .env")
