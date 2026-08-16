from typing import Annotated, Any, TypedDict
import operator
from langchain_core.messages import AnyMessage


class FarmerAdvisoryState(TypedDict, total=False):
    messages: Annotated[list[AnyMessage], operator.add]

    farmer_location: str
    recommended_crop: str

    weather_results: str
    price_results: str
    gov_links: list[dict]
    youtube_results: list[dict]

    supervisor_reasoning: str
    selected_agents: list[str]

    final_report: str
    llm_calls: int