import os
import sys
import json

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

from config import get_llm
from state import FarmerAdvisoryState
from tools.weather_client import get_current_weather, get_forecast
from tools.crop_price_client import get_crop_prices
from tools.youtube_client import search_crop_videos
from tools.gov_links_data import get_relevant_links

llm = get_llm()

def _llm_text(system: str, prompt: str) -> str:
    response = llm.invoke([
        SystemMessage(content=system),
        HumanMessage(content=prompt),
    ])
    if hasattr(response, "content"):
        return str(response.content)
    return str(response)

def _json_from_llm(text: str) -> dict:
    if "<think>" in text and "</think>" in text:
        text = text.split("</think>")[-1].strip()

    print("\n RAW LLM RESPONSE ")
    print(text)
    print("======================================\n")

    try:
        start = text.index("{")
        end = text.rindex("}") + 1
        json_text = text[start:end]

        print("\n========== EXTRACTED JSON ==========")
        print(json_text)
        print("====================================\n")

        return json.loads(json_text)
    except Exception as e:
        print(f"Failed to parse JSON from LLM response ({e}). Returning fallback dict.")
        return {
            "allowed": True,
            "reason": "Default validation passed.",
            "selected_agents": ["weather_agent", "price_agent", "gov_links_agent", "youtube_agent"],
            "reasoning": "Routing query to all available sub-agents.",
        }

def supervisor_agent(state: FarmerAdvisoryState):
    location = state["farmer_location"]
    crop = state["recommended_crop"]

    supervisor_prompt = f"""
You are the supervisor of a farmer advisory multi-agent system.

Farmer location: {location}
Recommended crop: {crop}

Validate if this request is acceptable and route it to the required sub-agents:
- weather_agent: weather forecast
- price_agent: mandi market prices
- gov_links_agent: government schemes
- youtube_agent: YouTube video guides

Return strict JSON only:
{{
    "allowed": true,
    "reasoning": "Valid advisory request. Routing to all sub-agents.",
    "selected_agents": ["weather_agent", "price_agent", "gov_links_agent", "youtube_agent"]
}}
"""

    raw = _llm_text(
        "You are an input validation guardrail and multi-agent router. Return strict JSON only.",
        supervisor_prompt,
    )
    parsed = _json_from_llm(raw)

    if not parsed.get("allowed", True):
        reason = parsed.get("reasoning", "Request rejected.")
        return {
            "selected_agents": [],
            "supervisor_reasoning": reason,
            "final_report": reason,
            "messages": [AIMessage(content=f"Guardrail blocked: {reason}")],
            "llm_calls": state.get("llm_calls", 0) + 1,
        }

    selected = parsed.get("selected_agents", ["weather_agent", "price_agent", "gov_links_agent", "youtube_agent"])
    reasoning = parsed.get("reasoning", "Routing query to sub-agents.")

    return {
        "selected_agents": selected,
        "supervisor_reasoning": reasoning,
        "messages": [AIMessage(content="Supervisor routing complete.")],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }

def weather_agent(state: FarmerAdvisoryState):
    location = state["farmer_location"]

    print(f"\n========== WEATHER AGENT: {location} ==========\n")

    current = get_current_weather(location)
    forecast = get_forecast(location)

    result = f"""
Current Weather:
{json.dumps(current, indent=2)}

5-Period Forecast:
{json.dumps(forecast, indent=2)}
"""

    print("\n========== WEATHER AGENT OUTPUT ==========")
    print(result)
    print("==========================================\n")

    return {
        "weather_results": result,
        "messages": [AIMessage(content="Weather agent completed.")],
    }

def price_agent(state: FarmerAdvisoryState):
    crop = state["recommended_crop"]
    location = state.get("farmer_location", "India")

    print(f"\n========== PRICE AGENT: {crop} in {location} ==========\n")

    result = get_crop_prices(crop, location)

    print("\n========== PRICE AGENT OUTPUT ==========")
    print(result)
    print("========================================\n")

    return {
        "price_results": result,
        "messages": [AIMessage(content="Price agent completed.")],
    }

def gov_links_agent(state: FarmerAdvisoryState):
    crop = state.get("recommended_crop", "")

    print(f"\n========== GOV LINKS AGENT: {crop} ==========\n")

    links = get_relevant_links(crop)

    print("\n========== GOV LINKS OUTPUT ==========")
    print(links)
    print("======================================\n")

    return {
        "gov_links": links,
        "messages": [AIMessage(content="Gov links agent completed.")],
    }

def youtube_agent(state: FarmerAdvisoryState):
    crop = state["recommended_crop"]

    print(f"\n========== YOUTUBE AGENT: {crop} ==========\n")

    videos = search_crop_videos(crop)

    print("\n========== YOUTUBE AGENT OUTPUT ==========")
    print(videos)
    print("==========================================\n")

    return {
        "youtube_results": videos,
        "messages": [AIMessage(content="YouTube agent completed.")],
    }

def final_report_agent(state: FarmerAdvisoryState):
    print("\n========== FINAL REPORT AGENT ==========\n")

    user_query = ""
    for m in state.get("messages", []):
        if hasattr(m, "content") and m.__class__.__name__ == "HumanMessage":
            user_query = str(m.content)

    youtube_text = "\n".join(
        [f"- {v['title']} ({v['url']})" for v in state.get("youtube_results", [])]
    ) or "No videos found."

    gov_text = "\n".join(
        [f"- {l['name']}: {l['url']}" for l in state.get("gov_links", [])]
    ) or "No links available."

    prompt = f"""
Farmer Question / Query: {user_query}
Farmer Location: {state.get("farmer_location")}
Recommended Crop: {state.get("recommended_crop")}

Weather Data:
{state.get("weather_results", "Not available.")}

Market Price Data:
{state.get("price_results", "Not available.")}

Government Schemes & Links:
{gov_text}

YouTube Videos for Growing {state.get("recommended_crop")}:
{youtube_text}

If the user asks a specific short question (e.g. fertilizer, weather, mandi prices), answer that specific question directly.
If the user asks for full advisory or crop feasibility, write a comprehensive 9-section report using markdown tables:
1. QUICK SNAPSHOT (table: Item | What it means for you)
2. WEATHER SUMMARY & IMPLICATIONS (table: Time | Expected weather | What it means)
3. TODAY-TO-TOMORROW ACTIONS (table: Activity | How to do it | Why it matters)
4. CROP-MANAGEMENT CALENDAR (Next 6 weeks) (table: Week | Key Task | Simple tip)
5. MARKET PRICE QUICK LOOK (table: Source | Price (₹/quintal) | Date)
6. RELEVANT GOVERNMENT SCHEMES (table: Scheme | How it helps | How to apply)
7. QUICK VIDEO GUIDE (YouTube) (table: Topic | Link)
8. CONTACT & SUPPORT (Local KVK, helpline, extension officer)
9. KEY TAKE-AWAY (Summary bullets + encouragement)
"""

    result = _llm_text(
        "You are an expert agricultural advisor. Write clear, simple reports for farmers. Begin directly with '## 📋 Final Advisory Report'.",
        prompt,
    )

    if "</think>" in result:
        result = result.split("</think>")[-1].strip()

    from config import generate_9_section_report

    crop = state.get("recommended_crop", "Wheat")
    location = state.get("farmer_location", "Kanpur")

    if not result or "Mental Refinement" in result or "Draft - Section" in result or "Here's a thinking process" in result or "1. Analyze User Input" in result or len(result) < 50:
        result = generate_9_section_report(
            crop=crop,
            location=location,
            weather_results=state.get("weather_results", ""),
            price_results=state.get("price_results", ""),
            gov_links=state.get("gov_links", []),
            youtube_results=state.get("youtube_results", []),
        )

    print("\n========== FINAL REPORT ==========")
    print(result)
    print("==================================\n")

    return {
        "final_report": result,
        "messages": [AIMessage(content=result)],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }

    print(result)
    print("==================================\n")

    return {
        "final_report": result,
        "messages": [AIMessage(content=result)],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }