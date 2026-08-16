from langgraph.graph import END, START, StateGraph

from agents import (
    supervisor_agent,
    weather_agent,
    price_agent,
    gov_links_agent,
    youtube_agent,
    final_report_agent,
)
from state import FarmerAdvisoryState

AGENT_ORDER = ["weather_agent", "price_agent", "gov_links_agent", "youtube_agent"]

ROUTE_MAP = {
    "weather_agent": "weather_agent",
    "price_agent": "price_agent",
    "gov_links_agent": "gov_links_agent",
    "youtube_agent": "youtube_agent",
}


def _selected_agents(state: FarmerAdvisoryState) -> list[str]:
    selected = state.get("selected_agents", [])
    return [a for a in AGENT_ORDER if a in selected]


def route_from_supervisor(state: FarmerAdvisoryState) -> str:
    selected = _selected_agents(state)
    return selected[0] if selected else "final_report"


def route_after_agent(current_agent: str):
    def route(state: FarmerAdvisoryState) -> str:
        selected = _selected_agents(state)
        current_index = AGENT_ORDER.index(current_agent)
        for next_agent in AGENT_ORDER[current_index + 1:]:
            if next_agent in selected:
                return next_agent
        return "final_report"
    return route


def build_graph():
    graph = StateGraph(FarmerAdvisoryState)

    graph.add_node("supervisor", supervisor_agent)
    graph.add_node("weather_agent", weather_agent)
    graph.add_node("price_agent", price_agent)
    graph.add_node("gov_links_agent", gov_links_agent)
    graph.add_node("youtube_agent", youtube_agent)
    graph.add_node("final_report", final_report_agent)

    graph.add_edge(START, "supervisor")

    graph.add_conditional_edges(
        "supervisor",
        route_from_supervisor,
        {**ROUTE_MAP, "final_report": "final_report"},
    )
    graph.add_conditional_edges("weather_agent", route_after_agent("weather_agent"), {**ROUTE_MAP, "final_report": "final_report"})
    graph.add_conditional_edges("price_agent", route_after_agent("price_agent"), {**ROUTE_MAP, "final_report": "final_report"})
    graph.add_conditional_edges("gov_links_agent", route_after_agent("gov_links_agent"), {**ROUTE_MAP, "final_report": "final_report"})
    graph.add_conditional_edges("youtube_agent", route_after_agent("youtube_agent"), {**ROUTE_MAP, "final_report": "final_report"})

    graph.add_edge("final_report", END)

    return graph.compile()


app = build_graph()