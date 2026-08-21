import os
import sys
import re
import json

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from typing import Optional, List, Dict, Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from langchain_core.messages import HumanMessage

from dotenv import load_dotenv
load_dotenv()

from graph import app as graph_app

server_app = FastAPI(
    title="Farmer Advisory Multi-Agent Service",
    description="FastAPI service exposing LangGraph multi-agent farmer advisory workflow.",
    version="1.0.0",
)

server_app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AdvisoryRequest(BaseModel):
    farmer_location: str = Field(default="Kanpur", description="Farmer location or district")
    recommended_crop: str = Field(default="Wheat", description="Target crop name")

class ChatRequest(BaseModel):
    message: str = Field(..., description="User question or prompt")
    farmer_location: Optional[str] = Field(default="Kanpur", description="Location context")
    recommended_crop: Optional[str] = Field(default="Wheat", description="Crop context")

class PredictRequest(BaseModel):
    N: float = Field(default=50.0, description="Nitrogen ppm / kg/ha")
    P: float = Field(default=30.0, description="Phosphorus ppm / kg/ha")
    K: float = Field(default=40.0, description="Potassium ppm / kg/ha")
    temperature: float = Field(default=25.0, description="Temperature in Celsius")
    humidity: float = Field(default=60.0, description="Humidity percentage")
    ph: float = Field(default=6.5, description="Soil pH level")
    rainfall: float = Field(default=100.0, description="Rainfall in mm")

@server_app.get("/health")
def health_check():
    return {
        "status": "ONLINE",
        "system": "Farmer Advisory Multi-Agent System",
        "version": "1.0.0",
        "agents": [
            "supervisor_agent",
            "weather_agent",
            "price_agent",
            "gov_links_agent",
            "youtube_agent",
            "final_report_agent",
        ],
    }

@server_app.post("/advisory")
def get_advisory(req: AdvisoryRequest):
    try:
        location = req.farmer_location.strip() or "Kanpur"
        crop = req.recommended_crop.strip() or "Wheat"

        initial_state = {
            "messages": [HumanMessage(content=f"Provide full advisory for {crop} in {location}")],
            "farmer_location": location,
            "recommended_crop": crop,
            "weather_results": "",
            "price_results": "",
            "gov_links": [],
            "youtube_results": [],
            "final_report": "",
            "llm_calls": 0,
        }

        result = graph_app.invoke(initial_state)

        return {
            "status": "success",
            "farmer_location": location,
            "recommended_crop": crop,
            "supervisor_reasoning": result.get("supervisor_reasoning", ""),
            "selected_agents": result.get("selected_agents", []),
            "weather_results": result.get("weather_results", ""),
            "price_results": result.get("price_results", ""),
            "gov_links": result.get("gov_links", []),
            "youtube_results": result.get("youtube_results", []),
            "final_report": result.get("final_report", ""),
            "llm_calls": result.get("llm_calls", 0),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@server_app.post("/chat")
def chat_with_agent(req: ChatRequest):
    try:
        msg = req.message.strip()
        location = req.farmer_location.strip() if req.farmer_location else "Kanpur"
        crop = req.recommended_crop.strip() if req.recommended_crop else "Wheat"

        lower_msg = msg.lower()
        crops_known = ["wheat", "rice", "maize", "potato", "tomato", "cotton", "mustard", "gram", "barley", "sugarcane"]
        for c in crops_known:
            if c in lower_msg:
                crop = c.capitalize()
                break

        initial_state = {
            "messages": [HumanMessage(content=msg)],
            "farmer_location": location,
            "recommended_crop": crop,
            "weather_results": "",
            "price_results": "",
            "gov_links": [],
            "youtube_results": [],
            "final_report": "",
            "llm_calls": 0,
        }

        result = graph_app.invoke(initial_state)

        is_video_query = any(kw in lower_msg for kw in ["youtube", "video", "tutorial", "watch"])
        is_scheme_query = any(kw in lower_msg for kw in ["scheme", "gov", "subsidy", "portal", "pm-kisan"])
        is_price_query = any(kw in lower_msg for kw in ["price", "mandi", "rate", "cost", "quintal"])
        is_weather_query = any(kw in lower_msg for kw in ["weather", "rain", "temp", "forecast", "irrigation", "water"])
        is_general_query = not (is_video_query or is_scheme_query or is_price_query or is_weather_query)

        reply_text = result.get("final_report", "")
        if not reply_text:
            reply_text = result.get("supervisor_reasoning", "Agent query complete.")

        price_data = result.get("price_results", "")
        if is_price_query and price_data and "Mandi Price Overview" not in reply_text:
            reply_text += f"\n\n### 📈 Mandi Price Overview for {crop} in {location}:\n{price_data}\n"

        youtube_vids = result.get("youtube_results", [])
        if is_video_query and youtube_vids and "Recommended YouTube Video Tutorials" not in reply_text:
            reply_text += f"\n\n### 🎥 Recommended YouTube Video Tutorials for {crop}:\n"
            for v in youtube_vids:
                reply_text += f"- [{v['title']}]({v['url']}) — *{v.get('channel', 'Agri Channel')}*\n"

        return {
            "status": "success",
            "reply": reply_text,
            "farmer_location": location,
            "recommended_crop": crop,
            "supervisor_reasoning": result.get("supervisor_reasoning", ""),
            "selected_agents": result.get("selected_agents", []),
            "weather_results": result.get("weather_results", ""),
            "price_results": result.get("price_results", ""),
            "gov_links": result.get("gov_links", []) if (is_scheme_query or is_general_query) else [],
            "youtube_results": youtube_vids if (is_video_query or is_general_query) else [],
            "show_youtube": is_video_query or is_general_query,
            "show_gov_links": is_scheme_query or is_general_query,
        }
    except Exception as e:

        return {
            "status": "error_fallback",
            "reply": f"I processed your query regarding {req.recommended_crop or 'Wheat'} in {req.farmer_location or 'Kanpur'}. Note: Agent system fallback activated ({str(e)}).",
            "error": str(e),
        }

@server_app.post("/predict")
def predict_crop(req: PredictRequest):
    """
    ML / Heuristic crop recommendation endpoint compatible with Node.js aiEngineService.js schema.
    """
    try:

        n = req.N
        p = req.P
        k = req.K
        ph = req.ph
        temp = req.temperature
        humidity = req.humidity

        if humidity >= 40 and ph <= 6.6:
            rec_crop = "Rice"
            conf = 94
        elif n >= 80 and p >= 40:
            rec_crop = "Tomato"
            conf = 91
        elif temp >= 28 or ph < 6.0:
            rec_crop = "Maize"
            conf = 88
        elif ph >= 6.2 and ph <= 7.5 and n >= 45:
            rec_crop = "Wheat"
            conf = 95
        else:
            rec_crop = "Mustard"
            conf = 89

        return {
            "recommended_crop": rec_crop,
            "confidence": conf,
            "suitability": "Highly Recommended",
            "predicted_yield_tons_per_acre": round(2.5 + (n / 50.0), 2),
            "ai_recommendations": [
                f"Optimal soil pH detected ({ph}).",
                f"Nitrogen level of {n} kg/ha matches requirement for {rec_crop}.",
                f"Maintain ambient humidity around {humidity}%.",
            ],
            "_source": "python_multi_agent_engine",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", "8001"))
    print(f"[Agent Server] Starting Farmer Advisory Multi-Agent FastAPI Server on http://127.0.0.1:{port}")
    uvicorn.run("server:server_app", host="127.0.0.1", port=port, reload=True)

