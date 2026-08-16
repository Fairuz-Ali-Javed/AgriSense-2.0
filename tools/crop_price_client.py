import asyncio
from langchain_mcp_adapters.client import MultiServerMCPClient
from config import TAVILY_API_KEY

client = MultiServerMCPClient(
    {
        "tavily": {
            "transport": "streamable_http",
            "url": f"https://mcp.tavily.com/mcp/?tavilyApiKey={TAVILY_API_KEY}",
        }
    }
)

_tools_cache = None


async def _get_tools():
    global _tools_cache
    if _tools_cache is None:
        try:
            _tools_cache = await client.get_tools()
        except Exception as e:
            print(f"\n CROP PRICE CLIENT ERROR ")
            print(type(e), repr(e))
            raise
    return _tools_cache


async def _tavily_search(query: str) -> str:
    tools = await _get_tools()
    tool = next((t for t in tools if t.name == "tavily_search"), None)
    if tool is None:
        raise ValueError("tavily_search tool not found in MCP tools list.")
    return await tool.ainvoke({"query": query})


def get_crop_prices(crop_name: str, location: str = "India") -> str:
    try:
        query = f"{crop_name} mandi price today {location} 2026"
        result = asyncio.run(_tavily_search(query))
        return str(result)
    except Exception as e:
        print(f"crop_price_client error: {e}")
        return "Crop price data temporarily unavailable."