import streamlit as st
from langchain_core.messages import HumanMessage

from graph import app

st.set_page_config(page_title="Farmer Advisory System", layout="wide")
st.title("🌾 Farmer Advisory Multi-Agent System")

with st.sidebar:
    st.subheader("Farmer Details")
    farmer_location = st.text_input("Your Location (District/City)", placeholder="e.g. Lucknow, Kanpur")
    recommended_crop = st.text_input("Crop Name", placeholder="e.g. Wheat, Rice, Potato")
    st.caption("ML crop recommendation will be auto-filled here once integrated.")

if st.button("Get Advisory", type="primary"):
    if not farmer_location.strip() or not recommended_crop.strip():
        st.warning("Please enter both your location and crop name.")
    else:
        with st.spinner("Agents are gathering data for you..."):
            result = app.invoke(
                {
                    "messages": [HumanMessage(content=f"Advisory for {recommended_crop} in {farmer_location}")],
                    "farmer_location": farmer_location,
                    "recommended_crop": recommended_crop,
                    "weather_results": "",
                    "price_results": "",
                    "gov_links": [],
                    "youtube_results": [],
                    "final_report": "",
                    "llm_calls": 0,
                }
            )

        st.subheader("Supervisor Plan")
        st.write(result.get("supervisor_reasoning", ""))
        st.write("Selected agents:", result.get("selected_agents", []))

        col1, col2 = st.columns(2)

        with col1:
            st.subheader("🌤 Weather")
            st.markdown(result.get("weather_results", ""))

            st.subheader("💰 Market Prices")
            st.markdown(result.get("price_results", ""))

        with col2:
            st.subheader("🏛 Government Schemes")
            for link in result.get("gov_links", []):
                st.markdown(f"- [{link['name']}]({link['url']})")

            st.subheader("🎥 YouTube Videos")
            for video in result.get("youtube_results", []):
                st.markdown(f"- [{video['title']}]({video['url']}) — *{video['channel']}*")

        st.divider()
        st.subheader("📋 Final Advisory Report")
        st.markdown(result.get("final_report", ""))