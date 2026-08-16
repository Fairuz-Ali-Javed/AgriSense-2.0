GOV_LINKS = [
    {"name": "PM-KISAN Scheme", "url": "https://pmkisan.gov.in", "tags": ["subsidy", "income support"]},
    {"name": "Agmarknet — Mandi Prices", "url": "https://agmarknet.gov.in", "tags": ["price", "market"]},
    {"name": "eNAM — National Agriculture Market", "url": "https://enam.gov.in", "tags": ["market", "trading"]},
    {"name": "Soil Health Card Scheme", "url": "https://soilhealth.dac.gov.in", "tags": ["soil", "advisory"]},
    {"name": "Kisan Call Centre", "url": "https://mkisan.gov.in", "tags": ["helpline", "advisory"]},
    {"name": "Krishi Vigyan Kendra (KVK) Portal", "url": "https://kvk.icar.gov.in", "tags": ["training", "advisory"]},
]


def get_relevant_links(crop_name: str = "") -> list[dict]:
    return GOV_LINKS