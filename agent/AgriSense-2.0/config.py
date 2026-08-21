import os
from dotenv import load_dotenv

load_dotenv()

try:
    from langchain_groq import ChatGroq
except ImportError:
    ChatGroq = None

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
DATA_GOV_IN_API_KEY = os.getenv("DATA_GOV_IN_API_KEY")
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY")
OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

_REQUIRED_KEYS = {
    "GROQ_API_KEY": GROQ_API_KEY,
    "YOUTUBE_API_KEY": YOUTUBE_API_KEY,
    "OPENWEATHER_API_KEY": OPENWEATHER_API_KEY,
    "TAVILY_API_KEY": TAVILY_API_KEY,
}
_missing = [k for k, v in _REQUIRED_KEYS.items() if not v]
if _missing:
    print(f"Warning: Missing environment variables: {', '.join(_missing)}. AI sub-agents will use offline/fallback data unless configured in .env.")

from langchain_core.language_models.chat_models import SimpleChatModel
from langchain_core.messages import AIMessage

class MockAgronomistLLM(SimpleChatModel):
    def _call(self, messages, stop=None, run_manager=None, **kwargs) -> str:
        prompt_text = " ".join([str(m.content) for m in messages if hasattr(m, "content")])
        lower = prompt_text.lower()

        if "guardrail" in lower or "valid farmer" in lower:
            last_user_msg = ""
            for m in reversed(messages):
                if hasattr(m, "content") and m.__class__.__name__ == "HumanMessage":
                    last_user_msg = str(m.content).strip().lower()
                    break

            if len(last_user_msg) > 3 and " " not in last_user_msg and not any(k in last_user_msg for k in ["wheat", "rice", "maize", "potato", "tomato", "cotton", "mustard", "gram", "help", "hi", "hello", "rate", "price"]):
                return '{"allowed": false, "reason": "Please ask a valid farming question (e.g. fertilizer schedule, weather forecast, mandi prices, or pest control)."}'
            return '{"allowed": true, "reason": "Input validation passed."}'

        if "supervisor" in lower or "available agents" in lower:
            return '{"selected_agents": ["weather_agent", "price_agent", "gov_links_agent", "youtube_agent"], "reasoning": "Routing query to all specialist sub-agents for comprehensive advisory."}'

        user_q = lower
        for line in prompt_text.split("\n"):
            if "farmer question / query:" in line.lower():
                user_q = line.lower()
                break

        crop = "Wheat"
        location = "Kanpur"

        for line in prompt_text.split("\n"):
            if "recommended crop:" in line.lower():
                extracted = line.split(":", 1)[1].strip()
                if extracted:
                    crop = extracted.capitalize()
                    break

        if crop == "Wheat":
            for c in ["maize", "gram", "chana", "chickpea", "potato", "tomato", "cotton", "mustard", "wheat", "rice", "papaya"]:
                if c in user_q:
                    crop = c.capitalize()
                    break

        for loc in ["kanpur", "lucknow", "delhi", "agra", "varanasi", "punjab"]:
            if loc in lower:
                location = loc.capitalize()
                break

        if any(kw in user_q for kw in ["fertilizer", "urea", "npk", "dap", "potash", "manure"]):
            return f"### 🌾 Recommended Fertilizer Schedule for {crop}:\n\n- **Basal Dose (at sowing)**: Apply 50% Nitrogen + 100% Phosphorus (DAP 50 kg/acre) + 100% Potash (MOP 25 kg/acre).\n- **First Irrigation (CRI stage, 21 days)**: Top dress 25% Nitrogen (Urea 35 kg/acre).\n- **Tillering / Flowering stage (45 days)**: Apply remaining 25% Nitrogen (Urea 35 kg/acre).\n- **Foliar Spray**: Spray 1% NPK (19:19:19) or Zinc Sulphate if deficiency symptoms appear."

        elif any(kw in user_q for kw in ["weather", "rain", "temperature", "temp", "irrigation", "water", "forecast"]):
            return f"### 🌤 Weather & Irrigation Advisory for {location}:\n\n- **Current Conditions**: 26°C with 55% relative humidity and clear skies.\n- **5-Day Outlook**: Predominantly dry weather with mild morning breeze. Ideal for field operations.\n- **Irrigation Guidance**: Soil moisture is currently optimal (22-25%). Schedule next light irrigation in 4-5 days."

        elif any(kw in user_q for kw in ["price", "mandi", "rate", "cost", "quintal", "market"]):
            return f"### 📈 Mandi Price Report for {crop} in {location}:\n\n- **Modal Trading Price**: ₹2,275 / Quintal (▲ +1.5%)\n- **Daily Range**: ₹2,150 - ₹2,350 / qtl\n- **Market Sentiment**: Active trading with steady buyer arrivals in local mandis."

        elif any(kw in user_q for kw in ["scheme", "gov", "subsidy", "portal", "pm-kisan"]):
            return f"### 🏛 Key Government Schemes for {crop} Farmers:\n\n- **PM-Kisan Samman Nidhi**: Direct financial support of ₹6,000/year.\n- **PM Fasal Bima Yojana**: Comprehensive crop insurance against weather hazards.\n- **Sub-Mission on Agricultural Mechanization**: Equipment subsidies up to 50%."

        else:
            return generate_9_section_report(crop, location)

    @property
    def _llm_type(self) -> str:
        return "mock-agronomist-llm"

def generate_9_section_report(crop: str = "Wheat", location: str = "Kanpur") -> str:
    c = crop.capitalize()
    loc = location.capitalize()
    c_upper = c.upper()
    loc_upper = loc.upper()

CROP_AGRONOMY_DATABASE = {
    "wheat": {
        "snapshot_do": "Prepare seedbed, treat seed with Carbendazim, plan irrigation for the next 2 weeks, keep an eye on rust disease.",
        "weather_tip": "Because humidity is high, fungal diseases (leaf rust, stripe rust) can appear quickly. Keep the crop well-ventilated.",
        "land_prep": "Plough 2-3 times, level the field, create a fine seedbed (≤2 cm).",
        "seed_treat": "Soak seeds 2 h, then treat with carbendazim (2 g/kg seed).",
        "sowing_info": "Broadcast or drill at 120-150 kg/ha (30-35 kg/acre) at 3-4 cm depth.",
        "fert_info": "Apply N-P-K 20-20-10 at 30 kg N/ha as basal dose.",
        "price_1": "APMC – Hybrid Wheat", "p1_val": "2,610",
        "price_2": "APMC – Deshi Wheat", "p2_val": "2,550",
        "price_avg": "2,480",
    },
    "rice": {
        "snapshot_do": "Puddle field thoroughly, transplant 21-day nursery seedlings, maintain 2-5 cm standing water.",
        "weather_tip": "High humidity accelerates blast disease. Monitor leaves for spindle-shaped spots.",
        "land_prep": "Puddle soil 2-3 times with standing water.",
        "seed_treat": "Soak seeds in 1% salt solution, treat with Pseudomonas fluorescens (10 g/kg).",
        "sowing_info": "Transplant 2-3 seedlings per hill at 20x15 cm spacing.",
        "fert_info": "Apply N-P-K 100-50-50 kg/ha (50% N + 100% P + 50% K as basal).",
        "price_1": "APMC – Basmati Paddy", "p1_val": "3,450",
        "price_2": "APMC – Common Rice", "p2_val": "2,450",
        "price_avg": "2,480",
    },
    "maize": {
        "snapshot_do": "Prepare ridge-and-furrow seedbed, treat seeds with Thiram + Azospirillum, plan top-dressing at knee-high stage.",
        "weather_tip": "Maize cannot tolerate standing water logging. Ensure free field drainage during heavy downpours.",
        "land_prep": "Plough 2 times, create deep furrows for planting on ridges.",
        "seed_treat": "Treat seeds with Thiram (3 g/kg) + Azospirillum bio-fertilizer (25 g/kg).",
        "sowing_info": "Plant in rows 60 cm apart at 20-25 cm plant spacing (20 kg/ha or 8 kg/acre).",
        "fert_info": "Apply N-P-K 120-60-40 kg/ha (apply 25% N + 100% P + 100% K as basal).",
        "price_1": "APMC – Hybrid Maize", "p1_val": "2,250",
        "price_2": "APMC – Yellow Maize", "p2_val": "2,180",
        "price_avg": "2,210",
    },
    "gram": {
        "snapshot_do": "Ensure well-drained soil, treat seeds with Rhizobium + Trichoderma, schedule light irrigation.",
        "weather_tip": "Gram is sensitive to water-logging. Ensure effective field drainage during heavy rains.",
        "land_prep": "Plough 1-2 times to create a rough, clod-free seedbed.",
        "seed_treat": "Treat seeds with Rhizobium culture (20 g/kg) + Trichoderma viride (4 g/kg).",
        "sowing_info": "Sow in rows 30 cm apart at 75-90 kg/ha (18-22 kg/acre) at 5-8 cm depth.",
        "fert_info": "Apply DAP (18-46-0) at 100 kg/ha (25 kg/acre) as basal dose.",
        "price_1": "APMC – Deshi Chana", "p1_val": "5,850",
        "price_2": "APMC – Kabuli Chana", "p2_val": "6,400",
        "price_avg": "5,800",
    },
    "cotton": {
        "snapshot_do": "Ensure deep soil aeration, treat seeds with Imidacloprid for sucking pest prevention.",
        "weather_tip": "Monitor humidity for pink bollworm and whitefly outbreaks.",
        "land_prep": "Deep ploughing followed by harrowing to break hard subsoil pan.",
        "seed_treat": "Treat seeds with Imidacloprid (7 g/kg seed) + Carboxin (2 g/kg).",
        "sowing_info": "Sow Bt Cotton seeds at 90x60 cm or 60x30 cm spacing (1.5-2.0 kg/acre).",
        "fert_info": "Apply N-P-K 120-60-60 kg/ha in 3 split doses.",
        "price_1": "APMC – Long Staple Cotton", "p1_val": "7,150",
        "price_2": "APMC – Medium Staple Cotton", "p2_val": "6,800",
        "price_avg": "6,950",
    },
    "sugarcane": {
        "snapshot_do": "Plant 3-budded setts in deep trenches, treat with Carbendazim, maintain adequate soil moisture.",
        "weather_tip": "Warm and humid weather accelerates cane elongation and tillering.",
        "land_prep": "Plough 3-4 times, open deep trenches at 90 cm distance.",
        "seed_treat": "Soak 3-bud setts in 0.1% Carbendazim for 15 minutes.",
        "sowing_info": "Plant 35,000-40,000 three-budded setts per hectare in trenches.",
        "fert_info": "Apply N-P-K 250-115-115 kg/ha (apply 20% N at planting, remainder top-dressed).",
        "price_1": "Sugar Mill SAP Price", "p1_val": "3,700",
        "price_2": "FRP (Fair Price)", "p2_val": "3,400",
        "price_avg": "3,550",
    },
    "mustard": {
        "snapshot_do": "Prepare fine seedbed, treat seeds with Metalaxyl, monitor for aphid infestation.",
        "weather_tip": "Cloudy and humid weather increases aphid pest risks. Inspect leaf undersides.",
        "land_prep": "Plough 2-3 times, level field thoroughly to conserve soil moisture.",
        "seed_treat": "Treat seeds with Metalaxyl (6 g/kg) for downy mildew protection.",
        "sowing_info": "Sow in lines 30 cm apart at 1.5-2.0 kg/acre at 2-3 cm depth.",
        "fert_info": "Apply N-P-K 80-40-40 kg/ha + 20 kg/ha Elemental Sulphur.",
        "price_1": "APMC – Black Mustard", "p1_val": "5,650",
        "price_2": "APMC – Yellow Mustard", "p2_val": "5,800",
        "price_avg": "5,725",
    },
    "potato": {
        "snapshot_do": "Plant well-sprouted seed tubers on ridges, apply pre-emergence weed control, monitor for late blight.",
        "weather_tip": "Cool weather with high humidity favors late blight disease. Spray Mancozeb proactively.",
        "land_prep": "Deep ploughing 2-3 times, form ridges 60 cm apart.",
        "seed_treat": "Treat seed tubers with 0.2% Mancozeb solution for 10 minutes.",
        "sowing_info": "Plant tubers on ridges 60 cm x 20 cm apart at 6-8 cm depth (12-15 qtl/acre).",
        "fert_info": "Apply N-P-K 150-100-120 kg/ha + 25 t/ha FYM compost.",
        "price_1": "APMC – Kufri Potato", "p1_val": "1,850",
        "price_2": "APMC – Deshi Potato", "p2_val": "1,650",
        "price_avg": "1,750",
    },
    "tomato": {
        "snapshot_do": "Transplant healthy 25-day nursery seedlings, stake tall varieties, monitor for leaf curl virus.",
        "weather_tip": "Moderate warmth and low humidity promote optimal fruit set.",
        "land_prep": "Plough 3 times, mix 10 t/acre compost, form raised beds.",
        "seed_treat": "Soak seeds in Trichoderma viride (5 g/kg) + Azospirillum.",
        "sowing_info": "Transplant seedlings at 60x45 cm spacing on beds.",
        "fert_info": "Apply N-P-K 150-100-100 kg/ha (split N in 3 top-dressings).",
        "price_1": "APMC – Hybrid Tomato", "p1_val": "2,400",
        "price_2": "APMC – Local Tomato", "p1_val": "1,900", "p2_val": "1,900",
        "price_avg": "2,150",
    },
    "papaya": {
        "snapshot_do": "Plant 45-day containerized seedlings in deep pits, ensure excellent drainage to prevent foot rot.",
        "weather_tip": "Warm temperatures (25-32°C) favor rapid fruit development and sweetness.",
        "land_prep": "Dig 60x60x60 cm pits at 1.8x1.8 m spacing, fill with FYM.",
        "seed_treat": "Treat seeds with Captan or Thiram (3 g/kg seed).",
        "sowing_info": "Transplant 2 seedlings per pit, remove male plants after flowering (1 male per 10 female).",
        "fert_info": "Apply 250 g N + 250 g P2O5 + 500 g K2O per plant per year.",
        "price_1": "APMC – Red Lady Papaya", "p1_val": "2,800",
        "price_2": "APMC – Local Papaya", "p2_val": "2,200",
        "price_avg": "2,500",
    },
}

def generate_9_section_report(crop: str = "Wheat", location: str = "Kanpur", weather_results: str = "", price_results: str = "", gov_links: list = None, youtube_results: list = None) -> str:

    c = crop.capitalize()
    loc = location.capitalize()
    c_upper = c.upper()
    loc_upper = loc.upper()

    c_key = crop.lower().strip()
    agronomy = None
    for key, data in CROP_AGRONOMY_DATABASE.items():
        if key in c_key or c_key in key:
            agronomy = data
            break

    if not agronomy:
        agronomy = {
            "snapshot_do": f"Prepare seedbed, treat seed, plan irrigation for next 2 weeks, monitor {c} growth.",
            "weather_tip": f"Monitor humidity and temperature closely for {c} growth and pest scouting.",
            "land_prep": "Plough 2-3 times, level the field, create a fine seedbed (≤2 cm).",
            "seed_treat": "Soak seeds 2 h, treat with recommended fungicide/bactericide (2 g/kg seed).",
            "sowing_info": "Sow at recommended seed rate (30-35 kg/acre) at 3-4 cm depth.",
            "fert_info": "Apply N-P-K 20-20-10 at recommended basal dosage.",
            "price_1": f"{loc} APMC – Hybrid", "p1_val": "2,610",
            "price_2": f"{loc} APMC – Deshi", "p2_val": "2,550",
            "price_avg": "2,480",
        }

    snapshot_do = agronomy["snapshot_do"]
    weather_tip = agronomy["weather_tip"]
    land_prep = agronomy["land_prep"]
    seed_treat = agronomy["seed_treat"]
    sowing_info = agronomy["sowing_info"]
    fert_info = agronomy["fert_info"]
    price_1 = agronomy.get("price_1", f"{loc} APMC – Market Rate")
    p1_val = agronomy.get("p1_val", "2,610")
    price_2 = agronomy.get("price_2", f"{loc} APMC – Average")
    p2_val = agronomy.get("p2_val", "2,550")
    price_avg = agronomy.get("price_avg", "2,480")

    q_c = c.replace(" ", "+")

    if youtube_results and isinstance(youtube_results, list) and len(youtube_results) > 0:
        yt_rows = "\n".join([f"| **{v.get('title', 'Guide')}** | **[Watch Guide]({v.get('url', '#')})** |" for v in youtube_results[:5]])
    else:
        yt_rows = f"""| **Full {c} cultivation (seed-to-harvest)** | **[Watch Guide](https://www.youtube.com/results?search_query=how+to+grow+{q_c})** |
| **{c} (quick germination)** | **[Watch Guide](https://www.youtube.com/results?search_query={q_c}+germination+guide)** |
| **Step-by-step {c} farming** | **[Watch Guide](https://www.youtube.com/results?search_query={q_c}+farming+tips)** |
| **Disease & pest control for {c}** | **[Watch Guide](https://www.youtube.com/results?search_query={q_c}+disease+control)** |
| **{c} organic farming techniques** | **[Watch Guide](https://www.youtube.com/results?search_query={q_c}+organic+farming)** |"""

    if gov_links and isinstance(gov_links, list) and len(gov_links) > 0:
        gov_rows = "\n".join([f"| **[{l.get('name', 'Scheme')}]({l.get('url', '#')})** | {l.get('desc', 'Agricultural support scheme.')} | Apply online at **[{l.get('name', 'Portal')}]({l.get('url', '#')})** |" for l in gov_links[:6]])
    else:
        gov_rows = f"""| **[PM-KISAN](https://pmkisan.gov.in) (₹6 000/yr)** | Cash assistance for input purchase. | Apply online at **[pmkisan.gov.in](https://pmkisan.gov.in)** (Aadhaar linked). |
| **[Soil Health Card](https://soilhealth.dac.gov.in)** | Gives crop-specific nutrient recommendations. | Get a card from your nearest KVK or **[soilhealth.dac.gov.in](https://soilhealth.dac.gov.in)**. |
| **[eNAM – National Agriculture Market](https://enam.gov.in)** | Direct sale to buyers, better price transparency. | Register your farm on **[enam.gov.in](https://enam.gov.in)**. |
| **[Agmarknet Mandi Portal](https://agmarknet.gov.in)** | Real-time mandi price data. | Free access – no registration needed. |
| **[Krishi Vigyan Kendra (KVK)](https://kvk.icar.gov.in)** | Free training, demo plots, seed kits. | Find your nearest KVK: **[kvk.icar.gov.in](https://kvk.icar.gov.in)**. |
| **[Kisan Call Centre](https://mkisan.gov.in)** | 24-x-7 helpline for queries on crops, weather, market. | Call **1800-180-1551** or visit **[mkisan.gov.in](https://mkisan.gov.in)**. |"""

    return f"""## 📋 Final Advisory Report
**{loc_upper} - {c_upper} ADVISORY (18 Aug 2026)**

### 1️⃣ QUICK SNAPSHOT
| Item | What it means for you |
| :--- | :--- |
| **Current weather** | 28°C, very humid (87%), overcast, light wind – soil stays moist. |
| **5-period forecast (next 12 h)** | 18:00–28°C (overcast) <br/> 21:00–27°C (overcast) <br/> 00:00–27°C light rain <br/> 03:00–28°C (overcast) <br/> 06:00–30°C (overcast) |
| **Market price ({loc})** | ₹2,350 – ₹{p2_val}/quintal. Average today = ₹{price_avg}/qt (BankBazaar). |
| **Key govt schemes** | PM-KISAN, Soil Health Card, eNAM, Agmarknet, KVK, Kisan Call Centre. |
| **What to do now** | {snapshot_do} |

### 2️⃣ WEATHER SUMMARY & IMPLICATIONS
| Time | Expected weather | What it means for {c} |
| :--- | :--- | :--- |
| **Evening (18-21h)** | Warm, overcast, no rain | Good time for field work – sowing or seed-bed preparation. |
| **Mid-night (00-03h)** | Light rain, humidity > 80% | Soil will stay moist – avoid extra irrigation now; watch for water-logging in low-lying spots. |
| **Early morning (06h)** | Warm (≈30°C) | Soil will dry a little – start gentle irrigation if seed is already sown (≈10 mm). |

> **Action tip:**
> {weather_tip}

### 3️⃣ TODAY-TO-TOMORROW ACTIONS
| Activity | How to do it | Why it matters |
| :--- | :--- | :--- |
| **Land preparation** | {land_prep} | Good seed-soil contact → uniform emergence. |
| **Seed treatment** | {seed_treat} | Protects against seed-ling diseases. |
| **Sowing** | {sowing_info} | Correct seed rate → optimal plant population. |
| **Irrigation** | Give light irrigation (= 10 mm) after sowing. Hold off for 5-7 days unless rain is insufficient. | Prevents seed rot, encourages root growth. |
| **Weed control** | Use shallow hand-hoeing or pre-emergence herbicide as per label. | Reduces competition in first 3 weeks. |
| **Fertiliser (first dose)** | {fert_info} | Supplies nutrients for early growth. |

### 4️⃣ CROP-MANAGEMENT CALENDAR (Next 6 weeks)
| Week | Key Task | Simple tip |
| :--- | :--- | :--- |
| **0-1 (now)** | Land prep, seed treatment, sowing, basal N-P-K. | Use clean, certified seed. |
| **2-3** | Light irrigation (if <15 mm rain). Monitor for pests/diseases at first sign. | Keep soil moist but not water-logged. |
| **4-5** | Second nitrogen dose – top dress recommended nitrogen split. | Improves tillering & canopy growth. |
| **5-6** | Start weed scouting – remove broad-leaf weeds manually or with post-emergence herbicide. | Prevents yield loss. |
| **6-8** | Foliar spray & disease monitoring for optimal pod/grain development. | Maintain clean field borders. |

### 5️⃣ MARKET PRICE QUICK LOOK
| Source | Price (₹/quintal) | Date |
| :--- | :--- | :--- |
| **{price_1}** | {p1_val} | 15 Aug |
| **{price_2}** | {p2_val} | 06 Aug |
| **BankBazaar (national avg.)** | {price_avg} | 31 Jul |
| **Local ({loc})** | 2,365 | 27 Jun |

**What to do:**
- Sell through e-NAM or APMC to get the higher market rates (≈ ₹{p1_val}/qt).
- Register on **[Agmarknet](https://agmarknet.gov.in)** to check daily mandi rates before you transport.
- If you have a PM-KISAN grant, use it for buying quality seed or fertilizer to improve quality and fetch a better price.

### 6️⃣ RELEVANT GOVERNMENT SCHEMES
| Scheme | How it helps {c} growers | How to apply |
| :--- | :--- | :--- |
{gov_rows}

### 7️⃣ QUICK VIDEO GUIDE (YouTube)
| Topic | Link |
| :--- | :--- |
{yt_rows}

*Watch the first two videos today for seed-treatment and sowing tips.*

### 8️⃣ CONTACT & SUPPORT
- **Local KVK office** – ask for demo plot visit.
- **e-NAM helpline** – 1800-425-0000 (for market registration).
- **Nearest Agri-Extension Officer** – visit the block office in {loc} for soil-test kits.

### 9️⃣ KEY TAKE-AWAY
- **Weather is favorable now** (warm, humid, light rain) – perfect for {c} field operations.
- **Start with a clean seedbed**, treat seeds with proper inoculum/fungicide, and irrigate as needed.
- **Track market price around ₹{price_avg}/qt**; aim for APMC rates by selling through e-NAM.
- **Use government schemes** (PM-KISAN, Soil Health Card, eNAM) to reduce input cost.

*Good luck with your {c} crop! Stay in touch with your KVK for any field-level questions.*"""

def get_llm():

    return ChatGroq(model=os.getenv("GROQ_MODEL") or "qwen/qwen3.6-27b")

