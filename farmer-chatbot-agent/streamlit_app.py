"""
Streamlit UI for the farmer chatbot agent.
Talks directly to the LangGraph/Groq agent — no separate API server needed.

Run with:
  uv run streamlit run streamlit_app.py
"""

import uuid
import streamlit as st

from chat_agent import run_chat

st.set_page_config(page_title="Farmer Chatbot", page_icon="🌾")
st.title("🌾 Farmer Chatbot (Test UI)")
st.caption("Ask about weather, crop videos, farming advice, prices, schemes, etc. — Hindi or English.")

# Give each browser session a stable thread_id so conversation memory works
if "thread_id" not in st.session_state:
    st.session_state.thread_id = str(uuid.uuid4())

# Store chat history for display
if "messages" not in st.session_state:
    st.session_state.messages = []

# Render past messages
for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

# Chat input
user_input = st.chat_input("Type your question... (Hindi ya English mein)")

if user_input:
    st.session_state.messages.append({"role": "user", "content": user_input})
    with st.chat_message("user"):
        st.markdown(user_input)

    with st.chat_message("assistant"):
        with st.spinner("Thinking..."):
            try:
                reply = run_chat(message=user_input, thread_id=st.session_state.thread_id)
            except Exception as e:
                reply = f"⚠️ Something went wrong: {e}"

            st.markdown(reply)

    st.session_state.messages.append({"role": "assistant", "content": reply})

# Sidebar: reset conversation
with st.sidebar:
    st.subheader("Session")
    st.write(f"Thread ID: `{st.session_state.thread_id[:8]}...`")
    if st.button("Reset conversation"):
        st.session_state.thread_id = str(uuid.uuid4())
        st.session_state.messages = []
        st.rerun()