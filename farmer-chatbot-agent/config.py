"""
Loads all API keys / configuration for the farmer chatbot agent
from environment variables (.env file).
"""

import os
from dotenv import load_dotenv

load_dotenv()

# LLM provider key (Groq)
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# Tool API keys
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")
WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY")

# Model to use for the chat agent
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

# Basic startup check — fail early and loudly if critical keys are missing
_required = {
    "GROQ_API_KEY": GROQ_API_KEY,
    "TAVILY_API_KEY": TAVILY_API_KEY,
}

missing = [name for name, value in _required.items() if not value]
if missing:
    raise EnvironmentError(
        f"Missing required environment variables: {', '.join(missing)}. "
        f"Add them to your .env file."
    )