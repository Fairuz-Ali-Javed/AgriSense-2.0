"""
Core LangGraph agent for the farmer chatbot, powered by Groq.
Keeps per-thread conversation memory so each farmer/session has
its own history (keyed by thread_id from the API request).
"""

from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from langgraph.checkpoint.memory import MemorySaver

from config import GROQ_API_KEY, GROQ_MODEL
from prompts import SYSTEM_PROMPT
from weather_client import get_current_weather
from youtube_client import search_youtube_video
from web_search_tool import web_search_tool

# LLM (Groq only)
llm = ChatGroq(
    api_key=GROQ_API_KEY,
    model=GROQ_MODEL,
    temperature=0.3,
)

tools = [get_current_weather, search_youtube_video, web_search_tool]

# In-memory checkpointer keeps conversation history per thread_id.
# Swap this for a persistent checkpointer (e.g. SqliteSaver/PostgresSaver)
# if you need history to survive server restarts.
_checkpointer = MemorySaver()

agent = create_react_agent(
    model=llm,
    tools=tools,
    prompt=SYSTEM_PROMPT,
    checkpointer=_checkpointer,
)


def run_chat(message: str, thread_id: str) -> str:
    """
    Run one turn of the conversation for the given thread_id and
    return the assistant's reply text.
    """
    config = {"configurable": {"thread_id": thread_id}}
    result = agent.invoke(
        {"messages": [{"role": "user", "content": message}]},
        config=config,
    )
    last_message = result["messages"][-1]
    return last_message.content