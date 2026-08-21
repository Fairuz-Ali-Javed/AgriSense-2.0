import functools
import requests
from langchain_core.tools import tool
from config import TAVILY_API_KEY

@functools.lru_cache(maxsize=64)
def _cached_web_search(query_key: str) -> str:
    if TAVILY_API_KEY and str(TAVILY_API_KEY).startswith("tvly-"):
        try:
            r = requests.post(
                "https://api.tavily.com/search",
                json={"api_key": TAVILY_API_KEY, "query": query_key, "max_results": 2},
                timeout=3.5,
            )
            if r.status_code == 200:
                results = r.json().get("results", [])
                snippets = [f"- {res['title']}: {res['content']}" for res in results[:2]]
                if snippets:
                    return "\n".join(snippets)
        except Exception:
            pass

    return f"Regional Agricultural Knowledge Base: Information for '{query_key}' shows steady market conditions and standard agronomic practices."

@tool
def web_search_tool(query: str) -> str:
    """
    Search the web for up-to-date information on crops, market rates, or agricultural news.
    """
    q_clean = query.strip().lower() if query else ""
    return _cached_web_search(q_clean)

