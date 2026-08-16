import json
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
    return response.content


def _json_from_llm(text: str) -> dict:
    print("\n RAW LLM RESPONSE ")
    print(text)
    print("======================================\n")

    start = text.index("{")
    end = text.rindex("}") + 1
    json_text = text[start:end]

    print("\n========== EXTRACTED JSON ==========")
    print(json_text)
    print("====================================\n")

    return json.loads(json_text)


# ─────────────────────────────────────────────
# SUPERVISOR
# ─────────────────────────────────────────────

def supervisor_agent(state: FarmerAdvisoryState):
    location = state["farmer_location"]
    crop = state["recommended_crop"]

    guardrail_prompt = f"""
Determine whether the following is a valid farmer advisory request.
Location: {location}
Crop: {crop}

Return only JSON:
{{
    "allowed": true,
    "reason": ""
}}
"""
    guardrail_raw = _llm_text(
        "You are an input validation guardrail. Return strict JSON only.",
        guardrail_prompt,
    )

    print("\n========== GUARDRAIL RESPONSE ==========")
    print(guardrail_raw)
    print("========================================\n")

    guardrail_result = _json_from_llm(guardrail_raw)

    if not guardrail_result.get("allowed", False):
        reason = guardrail_result.get("reason", "Request rejected.")
        return {
            "selected_agents": [],
            "supervisor_reasoning": reason,
            "final_report": reason,
            "messages": [AIMessage(content=f"Guardrail blocked: {reason}")],
            "llm_calls": state.get("llm_calls", 0) + 1,
        }

    prompt = f"""
You are the supervisor of a farmer advisory multi-agent system.

Farmer location: {location}
Recommended crop: {crop}

Available agents:
- weather_agent: current weather and forecast for the farmer's location
- price_agent: current mandi/market prices for the crop
- gov_links_agent: relevant government scheme links
- youtube_agent: YouTube videos on how to grow the crop

Decide which agents are needed. Almost always all four are relevant.

Return only JSON:
{{
    "selected_agents": ["weather_agent", "price_agent", "gov_links_agent", "youtube_agent"],
    "reasoning": ""
}}
"""

    raw = _llm_text(
        "You route work to specialist agents. Return strict JSON only.",
        prompt,
    )
    parsed = _json_from_llm(raw)

    return {
        "selected_agents": parsed["selected_agents"],
        "supervisor_reasoning": parsed["reasoning"],
        "messages": [AIMessage(content="Supervisor routing complete.")],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }


# ─────────────────────────────────────────────
# WEATHER AGENT
# ─────────────────────────────────────────────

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


# ─────────────────────────────────────────────
# PRICE AGENT
# ─────────────────────────────────────────────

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


# ─────────────────────────────────────────────
# GOV LINKS AGENT
# ─────────────────────────────────────────────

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


# ─────────────────────────────────────────────
# YOUTUBE AGENT
# ─────────────────────────────────────────────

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


# ─────────────────────────────────────────────
# FINAL REPORT AGENT
# ─────────────────────────────────────────────

def final_report_agent(state: FarmerAdvisoryState):
    print("\n========== FINAL REPORT AGENT ==========\n")

    youtube_text = "\n".join(
        [f"- {v['title']} ({v['url']})" for v in state.get("youtube_results", [])]
    ) or "No videos found."

    gov_text = "\n".join(
        [f"- {l['name']}: {l['url']}" for l in state.get("gov_links", [])]
    ) or "No links available."

    prompt = f"""
Create a clear, practical farmer advisory report.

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

Write a structured, simple report a farmer can read and act on.
Include: weather summary, price summary, relevant schemes, and video links.
"""

    result = _llm_text(
        "You are an expert agricultural advisor. Write clear, simple reports for farmers.",
        prompt,
    )

    print("\n========== FINAL REPORT ==========")
    print(result)
    print("==================================\n")

    return {
        "final_report": result,
        "messages": [AIMessage(content=result)],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }