"""
Simple command-line entry point for the farmer chatbot agent.
No server, no API — just run this file and chat in the terminal.

Run with:
  uv run main.py
"""

import uuid
from chat_agent import run_chat


def main():
    thread_id = str(uuid.uuid4())
    print("🌾 Farmer Chatbot (CLI)")
    print("Type your question in Hindi or English. Type 'exit' or 'quit' to stop.\n")

    while True:
        user_input = input("You: ").strip()

        if not user_input:
            continue

        if user_input.lower() in ("exit", "quit"):
            print("Goodbye! 👋")
            break

        try:
            reply = run_chat(message=user_input, thread_id=thread_id)
        except Exception as e:
            reply = f"⚠️ Something went wrong: {e}"

        print(f"Bot: {reply}\n")


if __name__ == "__main__":
    main()