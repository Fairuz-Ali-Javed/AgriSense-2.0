import os
import sys
import uuid
from pathlib import Path
from typing import Optional

CURRENT_DIR = str(Path(__file__).resolve().parent)
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from dotenv import load_dotenv
load_dotenv()

from chat_agent import run_chat

app = FastAPI(
    title="Farmer Query Chatbot Agent API",
    description="FastAPI service exposing LangGraph ReAct chatbot agent for agricultural Q&A.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str = Field(..., description="User question or prompt")
    thread_id: Optional[str] = Field(default=None, description="Conversation session ID")
    farmer_location: Optional[str] = Field(default="Kanpur", description="Location context")
    recommended_crop: Optional[str] = Field(default="Wheat", description="Crop context")

@app.get("/health")
def health_check():
    return {
        "status": "ONLINE",
        "system": "Farmer Query Chatbot Agent",
        "version": "1.0.0",
    }

@app.post("/chat")
def chat_endpoint(req: ChatRequest):
    try:
        msg = req.message.strip()
        if not msg:
            raise HTTPException(status_code=400, detail="Message cannot be empty.")

        thread_id = req.thread_id or "default-session"
        reply = run_chat(message=msg, thread_id=thread_id)

        return {
            "status": "success",
            "reply": reply,
            "thread_id": thread_id,
        }
    except Exception as e:
        print("Chatbot Agent Error:", e)
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8002))
    print(f"🌾 Starting Farmer Chatbot Agent FastAPI server on port {port}...")
    uvicorn.run("server:app", host="0.0.0.0", port=port, reload=True)
