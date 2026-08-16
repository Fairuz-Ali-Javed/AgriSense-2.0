import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
DATA_GOV_IN_API_KEY = os.getenv("DATA_GOV_IN_API_KEY")
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY")
OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

_REQUIRED_KEYS = {
    "GROQ_API_KEY": GROQ_API_KEY,
    "YOUTUBE_API_KEY": YOUTUBE_API_KEY,
    "OPENWEATHER_API_KEY": OPENWEATHER_API_KEY,
    "TAVILY_API_KEY": TAVILY_API_KEY,
}
_missing = [k for k, v in _REQUIRED_KEYS.items() if not v]
if _missing:
    raise RuntimeError(
        f"Missing required environment variables: {', '.join(_missing)}. Check your .env file."
    )


def get_llm():
    from langchain_groq import ChatGroq
    return ChatGroq(model=os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"))