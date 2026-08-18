"""
Web search tool for the chatbot agent, using Tavily.
Used for current/factual info the LLM doesn't already know
(e.g. today's mandi prices, recent news, scheme updates).
"""

from langchain_tavily import TavilySearch
from config import TAVILY_API_KEY

web_search_tool = TavilySearch(
    max_results=3,
    topic="general",
    tavily_api_key=TAVILY_API_KEY,
)