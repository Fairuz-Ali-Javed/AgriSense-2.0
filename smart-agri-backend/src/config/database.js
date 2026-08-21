const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../data_store.json');

const initialData = {
  fields: [
    {
      id: "field_101",
      name: "North Acre Field",
      farmerName: "Rajesh Kumar",
      location: "Punjab, Sector 4",
      soilType: "Loam",
      areaAcres: 5.0,
      createdAt: new Date().toISOString()
    },
    {
      id: "field_102",
      name: "Valley Plot B",
      farmerName: "Anita Sharma",
      location: "Maharashtra, Zone 2",
      soilType: "Clay",
      areaAcres: 3.5,
      createdAt: new Date().toISOString()
    }
  ],
  telemetry: [
    {
      id: "tel_001",
      fieldId: "field_101",
      moisture: 32.5,
      ph: 6.4,
      nitrogen: 28.0,
      phosphorus: 14.5,
      potassium: 110.0,
      soilTemperature: 24.5,
      ambientHumidity: 65.0,
      timestamp: new Date().toISOString()
    }
  ],
  cropCycles: [
    {
      id: "cycle_501",
      fieldId: "field_101",
      cropKey: "tomato",
      sowingDate: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      targetYieldTonsPerAcre: 15.0,
      notes: "Sown with high yield hybrid variety.",
      status: "ACTIVE"
    }
  ],
  alerts: [],
  soils: {
    "SN-AX12B7": {
      sensorId: "SN-AX12B7",
      lastSync: "Just now",
      metrics: {
        N: { value: 90, unit: "kg/ha", label: "High", status: "good" },
        P: { value: 42, unit: "kg/ha", label: "Medium", status: "normal" },
        K: { value: 200, unit: "kg/ha", label: "High", status: "good" },
        ph: { value: 6.5, unit: "", label: "Slightly Acidic", status: "normal" },
        temperature: { value: 25, unit: "°C", label: "Normal", status: "normal" },
        humidity: { value: 80, unit: "%", label: "High", status: "good" },
        rainfall: { value: 200, unit: "mm", label: "Moderate", status: "normal" }
      }
    },
    "SN-BY34C9": {
      sensorId: "SN-BY34C9",
      lastSync: "14 Aug 2025, 10:15 AM",
      metrics: {
        N: { value: 72, unit: "kg/ha", label: "Medium", status: "normal" },
        P: { value: 60, unit: "kg/ha", label: "High", status: "good" },
        K: { value: 230, unit: "kg/ha", label: "High", status: "good" },
        ph: { value: 6.2, unit: "", label: "Optimal", status: "good" },
        temperature: { value: 28, unit: "°C", label: "Warm", status: "normal" },
        humidity: { value: 65, unit: "%", label: "Moderate", status: "normal" },
        rainfall: { value: 150, unit: "mm", label: "Low-Moderate", status: "normal" }
      }
    },
    "SN-CZ56D1": {
      sensorId: "SN-CZ56D1",
      lastSync: "14 Aug 2025, 08:45 AM",
      metrics: {
        N: { value: 118, unit: "kg/ha", label: "Very High", status: "good" },
        P: { value: 48, unit: "kg/ha", label: "Medium-High", status: "good" },
        K: { value: 280, unit: "kg/ha", label: "High", status: "high" },
        ph: { value: 7.0, unit: "", label: "Neutral", status: "good" },
        temperature: { value: 22, unit: "°C", label: "Cool", status: "normal" },
        humidity: { value: 72, unit: "%", label: "Moderate-High", status: "good" },
        rainfall: { value: 110, unit: "mm", label: "Low", status: "normal" }
      }
    },
    "SN-DW78E3": {
      sensorId: "SN-DW78E3",
      lastSync: "12 Aug 2025, 04:20 PM",
      metrics: {
        N: { value: 40, unit: "kg/ha", label: "Low", status: "warning" },
        P: { value: 25, unit: "kg/ha", label: "Low", status: "warning" },
        K: { value: 155, unit: "kg/ha", label: "Medium", status: "normal" },
        ph: { value: 5.8, unit: "", label: "Acidic", status: "warning" },
        temperature: { value: 32, unit: "°C", label: "Hot", status: "warning" },
        humidity: { value: 45, unit: "%", label: "Low", status: "warning" },
        rainfall: { value: 60, unit: "mm", label: "Very Low", status: "warning" }
      }
    },
    "SN-GH78F4": {
      sensorId: "SN-GH78F4",
      lastSync: "Just now",
      metrics: {
        N: { value: 130, unit: "kg/ha", label: "High", status: "good" },
        P: { value: 70, unit: "kg/ha", label: "High", status: "good" },
        K: { value: 310, unit: "kg/ha", label: "Very High", status: "high" },
        ph: { value: 6.8, unit: "", label: "Slightly Acidic", status: "normal" },
        temperature: { value: 24, unit: "°C", label: "Normal", status: "good" },
        humidity: { value: 55, unit: "%", label: "Moderate", status: "normal" },
        rainfall: { value: 95, unit: "mm", label: "Low", status: "normal" }
      }
    },
    "SN-PL90K2": {
      sensorId: "SN-PL90K2",
      lastSync: "Just now",
      metrics: {
        N: { value: 55, unit: "kg/ha", label: "Medium-Low", status: "normal" },
        P: { value: 30, unit: "kg/ha", label: "Medium", status: "normal" },
        K: { value: 175, unit: "kg/ha", label: "Medium", status: "normal" },
        ph: { value: 7.8, unit: "", label: "Alkaline", status: "warning" },
        temperature: { value: 35, unit: "°C", label: "Very Hot", status: "warning" },
        humidity: { value: 30, unit: "%", label: "Very Low", status: "warning" },
        rainfall: { value: 40, unit: "mm", label: "Very Low", status: "warning" }
      }
    },
    "SN-VR45M8": {
      sensorId: "SN-VR45M8",
      lastSync: "Just now",
      metrics: {
        N: { value: 105, unit: "kg/ha", label: "High", status: "good" },
        P: { value: 55, unit: "kg/ha", label: "High", status: "good" },
        K: { value: 260, unit: "kg/ha", label: "High", status: "good" },
        ph: { value: 6.8, unit: "", label: "Slightly Acidic", status: "normal" },
        temperature: { value: 26, unit: "°C", label: "Normal", status: "normal" },
        humidity: { value: 36, unit: "%", label: "Low", status: "normal" },
        rainfall: { value: 85, unit: "mm", label: "Low", status: "normal" }
      }
    }
  },
  soil: {
    sensorId: "SN-AX12B7",
    lastSync: "Just now",
    metrics: {
      N: { value: 90, unit: "kg/ha", label: "High", status: "good" },
      P: { value: 42, unit: "kg/ha", label: "Medium", status: "normal" },
      K: { value: 200, unit: "kg/ha", label: "High", status: "good" },
      ph: { value: 6.5, unit: "", label: "Slightly Acidic", status: "normal" },
      temperature: { value: 25, unit: "°C", label: "Normal", status: "normal" },
      humidity: { value: 80, unit: "%", label: "High", status: "good" },
      rainfall: { value: 200, unit: "mm", label: "Moderate", status: "normal" }
    }
  },
  sensors: [
    {
      id: "SN-AX12B7",
      name: "North Field Sensor",
      location: "Plot 3, North Farm",
      crop: "Wheat",
      status: "online",
      battery: 88,
      lastSync: "Just now",
      signalStrength: "strong",
      moisture: 23,
      temp: 24,
      ph: 6.8
    },
    {
      id: "SN-BY34C9",
      name: "South Orchard Sensor",
      location: "Plot 1, South Farm",
      crop: "Rice (Paddy)",
      status: "online",
      battery: 94,
      lastSync: "14 Aug 2025, 10:15 AM",
      signalStrength: "strong",
      moisture: 34,
      temp: 27,
      ph: 6.2
    },
    {
      id: "SN-CZ56D1",
      name: "Greenhouse Sensor #1",
      location: "Greenhouse A",
      crop: "Tomato / Vegetable",
      status: "warning",
      battery: 32,
      lastSync: "14 Aug 2025, 08:45 AM",
      signalStrength: "fair",
      moisture: 21,
      temp: 25,
      ph: 6.5
    },
    {
      id: "SN-DW78E3",
      name: "East Field Sensor",
      location: "Plot 5, East Farm",
      crop: "Maize",
      status: "offline",
      battery: 0,
      lastSync: "12 Aug 2025, 04:20 PM",
      signalStrength: "none",
      moisture: 18,
      temp: 30,
      ph: 5.8
    },
    {
      id: "SN-GH78F4",
      name: "Greenhouse Polyhouse #2",
      location: "Greenhouse B, Central Polyhouse",
      crop: "Capsicum / Bell Pepper",
      status: "online",
      battery: 96,
      lastSync: "Just now",
      signalStrength: "strong",
      moisture: 28,
      temp: 23,
      ph: 6.4
    },
    {
      id: "SN-PL90K2",
      name: "West Plateau Sensor",
      location: "Plot 8, West Plateau",
      crop: "Cotton",
      status: "online",
      battery: 82,
      lastSync: "Just now",
      signalStrength: "strong",
      moisture: 16,
      temp: 32,
      ph: 7.8
    },
    {
      id: "SN-VR45M8",
      name: "Riverside Alluvial Sensor",
      location: "Plot 2, River Basin East",
      crop: "Sugarcane",
      status: "online",
      battery: 91,
      lastSync: "Just now",
      signalStrength: "strong",
      moisture: 36,
      temp: 26,
      ph: 7.0
    }
  ],
  weather: {
    location: "Kanpur, Uttar Pradesh",
    coordinates: "26.4499° N, 80.3319° E",
    station: "Agromet Doppler Telemetry Station #04",
    current: {
      temp: 32,
      condition: "Partly Cloudy",
      icon: "cloud-sun",
      humidity: 62,
      wind: 12,
      windUnit: "km/h",
      windDirection: "ENE",
      rainfall: 0,
      uvIndex: 7,
      dewPoint: 22,
      pressure: "1012 hPa",
      soilMoistureEvapRate: "3.8 mm/day",
      spraySuitability: "Optimal (Low drift risk)",
      irrigationAdvice: "Normal cycle; conserve water for weekend rain"
    },
    hourlyForecast: [
      { time: "06:00 AM", temp: 26, icon: "sun", rain: "0%" },
      { time: "09:00 AM", temp: 29, icon: "cloud-sun", rain: "0%" },
      { time: "12:00 PM", temp: 33, icon: "sun", rain: "5%" },
      { time: "03:00 PM", temp: 34, icon: "cloud-sun", rain: "10%" },
      { time: "06:00 PM", temp: 31, icon: "cloud-sun", rain: "5%" },
      { time: "09:00 PM", temp: 28, icon: "moon", rain: "0%" }
    ],
    forecast: [
      {
        day: "Today (Fri)",
        date: "15 Aug",
        high: 33,
        low: 25,
        icon: "cloud-sun",
        condition: "Partly Cloudy",
        humidity: 62,
        wind: "12 km/h",
        rainChance: "5%",
        sprayAdvisory: "Ideal for foliar spraying (low wind)",
        harvestAdvisory: "Safe for harvesting & field drying",
        irrigationAdvisory: "Normal irrigation"
      },
      {
        day: "Tomorrow (Sat)",
        date: "16 Aug",
        high: 34,
        low: 26,
        icon: "sun",
        condition: "Sunny & Clear",
        humidity: 55,
        wind: "10 km/h",
        rainChance: "0%",
        sprayAdvisory: "Great for pesticide & nano-urea spraying",
        harvestAdvisory: "Excellent harvest conditions",
        irrigationAdvisory: "Irrigate light soils"
      },
      {
        day: "Sunday (Sun)",
        date: "17 Aug",
        high: 32,
        low: 24,
        icon: "cloud-sun",
        condition: "Mild Clouds",
        humidity: 65,
        wind: "14 km/h",
        rainChance: "15%",
        sprayAdvisory: "Safe for fertilizer application",
        harvestAdvisory: "Cover stored grains before evening",
        irrigationAdvisory: "Hold off on deep irrigation"
      },
      {
        day: "Monday (Mon)",
        date: "18 Aug",
        high: 31,
        low: 24,
        icon: "cloud-rain",
        condition: "Scattered Showers",
        humidity: 78,
        wind: "18 km/h",
        rainChance: "65%",
        sprayAdvisory: "Avoid chemical spraying (Rain will wash chemicals)",
        harvestAdvisory: "Postpone harvest operations",
        irrigationAdvisory: "Stop all irrigation (Rain expected)"
      },
      {
        day: "Tuesday (Tue)",
        date: "19 Aug",
        high: 29,
        low: 23,
        icon: "cloud-rain",
        condition: "Light Rain & Thunder",
        humidity: 82,
        wind: "20 km/h",
        rainChance: "70%",
        sprayAdvisory: "High rain risk — Do not spray",
        harvestAdvisory: "Keep drainage channels clear",
        irrigationAdvisory: "Drain standing water if excess"
      },
      {
        day: "Wednesday (Wed)",
        date: "20 Aug",
        high: 30,
        low: 23,
        icon: "cloud",
        condition: "Overcast",
        humidity: 72,
        wind: "15 km/h",
        rainChance: "25%",
        sprayAdvisory: "Moderate conditions for organic bio-pesticides",
        harvestAdvisory: "Inspect field moisture levels",
        irrigationAdvisory: "No irrigation required"
      },
      {
        day: "Thursday (Thu)",
        date: "21 Aug",
        high: 33,
        low: 25,
        icon: "sun",
        condition: "Sunny & Warm",
        humidity: 58,
        wind: "11 km/h",
        rainChance: "5%",
        sprayAdvisory: "Ideal for field operations & weeding",
        harvestAdvisory: "Safe for drying produce",
        irrigationAdvisory: "Resume scheduled drip cycle"
      }
    ]
  },
  market: [
    { id: 1, crop: "Wheat", price: 2125, unit: "/Quintal", change: 2.5, trend: "up" },
    { id: 2, crop: "Rice (Paddy)", price: 1890, unit: "/Quintal", change: 1.2, trend: "down" },
    { id: 3, crop: "Maize", price: 1780, unit: "/Quintal", change: 1.8, trend: "up" },
    { id: 4, crop: "Gram", price: 5240, unit: "/Quintal", change: 3.1, trend: "up" },
    { id: 5, crop: "Mustard", price: 5450, unit: "/Quintal", change: 0.8, trend: "up" },
    { id: 6, crop: "Cotton", price: 6800, unit: "/Quintal", change: 2.1, trend: "down" },
    { id: 7, crop: "Soybean", price: 4350, unit: "/Quintal", change: 1.5, trend: "up" },
    { id: 8, crop: "Sugarcane", price: 350, unit: "/Quintal", change: 0.0, trend: "up" }
  ],
  news: [
    {
      id: 1,
      title: "PM-KISAN Scheme Income Support",
      description: "Direct benefit transfer of ₹6,000 per year in three equal installments to registered landholding farmers across India.",
      date: "14 Aug 2026",
      category: "Government Schemes",
      image: "assets/news-pm-kisan.jpg",
      url: "https://www.myscheme.gov.in/schemes/pm-kisan"
    },
    {
      id: 2,
      title: "Crop Insurance Subsidies via PMFBY",
      description: "Secure your crop yields against weather hazards, pests, and natural disasters. Easy online registration and subsidized premium rates.",
      date: "13 Aug 2026",
      category: "Technology & Subsidies",
      image: "assets/news-drip-irrigation.jpg",
      url: "https://www.myscheme.gov.in/schemes/pmfby"
    },
    {
      id: 3,
      title: "Soil Health Card Scheme Benefits",
      description: "Get critical crop-wise nutrient and fertilizer recommendations custom-tailored for your farm soil matrix.",
      date: "12 Aug 2026",
      category: "Government Schemes",
      image: "assets/news-soil-health.jpg",
      url: "https://www.myscheme.gov.in/schemes/shc"
    },
    {
      id: 4,
      title: "e-NAM Unified Agriculture Market",
      description: "Online pan-India digital trading portal integrating APMC mandis to facilitate direct bidding and transparent commodity pricing.",
      date: "11 Aug 2026",
      category: "Agri Market",
      image: "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=400",
      url: "https://www.myscheme.gov.in/schemes/enam"
    }
  ],
  activity: [
    {
      id: 1,
      title: "Sensor SN-AX12B7 synced",
      timestamp: "14 Aug 2025, 10:30 AM",
      icon: "radio",
      category: "sensor"
    },
    {
      id: 2,
      title: "Crop recommendation generated",
      timestamp: "14 Aug 2025, 10:31 AM",
      icon: "sprout",
      category: "crop"
    },
    {
      id: 3,
      title: "Soil report updated",
      timestamp: "14 Aug 2025, 10:32 AM",
      icon: "file-text",
      category: "soil"
    }
  ],
  cropRecommendations: [
    {
      rank: 1,
      crop: "Wheat",
      icon: "wheat",
      probability: 90,
      suitability: "Highly Suitable",
      suitClass: "high",
      reasons: [
        "Ideal for current soil nutrients (N: 56, P: 32, K: 245)",
        "Good match for pH (6.8) and organic matter (2.1%)",
        "High yield potential in your region"
      ]
    },
    {
      rank: 2,
      crop: "Rice (Paddy)",
      icon: "wheat",
      probability: 80,
      suitability: "Very Suitable",
      suitClass: "very",
      reasons: [
        "Nutrient levels support good vegetative growth",
        "Suitable for current moisture conditions (23%)",
        "Market demand is high in Kanpur region"
      ]
    },
    {
      rank: 3,
      crop: "Maize",
      icon: "wheat",
      probability: 70,
      suitability: "Moderately Suitable",
      suitClass: "moderate",
      reasons: [
        "Requires medium nitrogen boost (target 120 kg/ha)",
        "Good adaptability to local climate",
        "Average yield expected with current EC (0.78 dS/m)"
      ]
    },
    {
      rank: 4,
      crop: "Mustard",
      icon: "wheat",
      probability: 62,
      suitability: "Moderately Suitable",
      suitClass: "moderate",
      reasons: [
        "Optimal temperature and pH match",
        "Requires moderate moisture adjustment",
        "High profit margin in current season"
      ]
    },
    {
      rank: 5,
      crop: "Gram (Chickpea)",
      icon: "wheat",
      probability: 50,
      suitability: "Less Suitable",
      suitClass: "less",
      reasons: [
        "Low organic matter for optimal pod formation",
        "Needs phosphorus improvement",
        "Irrigation availability may require regulation"
      ]
    }
  ],
  cropRequirements: {
    rice: {
      name: "Rice (Paddy)",
      icon: "wheat",
      requirements: {
        ph: { label: "pH Level", range: "5.5 – 6.5", min: 5.5, max: 6.5 },
        moisture: { label: "Moisture", range: "25% – 35%", min: 25, max: 35 },
        nitrogen: { label: "Nitrogen (N)", range: "80 – 120 kg/ha", min: 80, max: 120 },
        phosphorus: { label: "Phosphorus (P)", range: "40 – 60 kg/ha", min: 40, max: 60 },
        potassium: { label: "Potassium (K)", range: "200 – 300 kg/ha", min: 200, max: 300 },
        organicMatter: { label: "Organic Matter", range: "> 2.5%", min: 2.5, max: 999 },
        ec: { label: "EC", range: "< 1.0 dS/m", min: 0, max: 1.0 },
        soilTemp: { label: "Soil Temperature", range: "25°C – 30°C", min: 25, max: 30 }
      }
    },
    wheat: {
      name: "Wheat",
      icon: "wheat",
      requirements: {
        ph: { label: "pH Level", range: "6.0 – 7.5", min: 6.0, max: 7.5 },
        moisture: { label: "Moisture", range: "20% – 30%", min: 20, max: 30 },
        nitrogen: { label: "Nitrogen (N)", range: "100 – 120 kg/ha", min: 100, max: 120 },
        phosphorus: { label: "Phosphorus (P)", range: "40 – 60 kg/ha", min: 40, max: 60 },
        potassium: { label: "Potassium (K)", range: "150 – 250 kg/ha", min: 150, max: 250 },
        organicMatter: { label: "Organic Matter", range: "> 2.0%", min: 2.0, max: 999 },
        ec: { label: "EC", range: "< 1.5 dS/m", min: 0, max: 1.5 },
        soilTemp: { label: "Soil Temperature", range: "15°C – 25°C", min: 15, max: 25 }
      }
    },
    maize: {
      name: "Maize",
      icon: "wheat",
      requirements: {
        ph: { label: "pH Level", range: "5.8 – 7.0", min: 5.8, max: 7.0 },
        moisture: { label: "Moisture", range: "20% – 30%", min: 20, max: 30 },
        nitrogen: { label: "Nitrogen (N)", range: "120 – 150 kg/ha", min: 120, max: 150 },
        phosphorus: { label: "Phosphorus (P)", range: "50 – 80 kg/ha", min: 50, max: 80 },
        potassium: { label: "Potassium (K)", range: "150 – 250 kg/ha", min: 150, max: 250 },
        organicMatter: { label: "Organic Matter", range: "> 2.0%", min: 2.0, max: 999 },
        ec: { label: "EC", range: "< 1.0 dS/m", min: 0, max: 1.0 },
        soilTemp: { label: "Soil Temperature", range: "20°C – 30°C", min: 20, max: 30 }
      }
    },
    gram: {
      name: "Gram (Chickpea)",
      icon: "wheat",
      requirements: {
        ph: { label: "pH Level", range: "6.0 – 8.0", min: 6.0, max: 8.0 },
        moisture: { label: "Moisture", range: "15% – 25%", min: 15, max: 25 },
        nitrogen: { label: "Nitrogen (N)", range: "20 – 40 kg/ha", min: 20, max: 40 },
        phosphorus: { label: "Phosphorus (P)", range: "40 – 60 kg/ha", min: 40, max: 60 },
        potassium: { label: "Potassium (K)", range: "100 – 200 kg/ha", min: 100, max: 200 },
        organicMatter: { label: "Organic Matter", range: "> 1.5%", min: 1.5, max: 999 },
        ec: { label: "EC", range: "< 1.0 dS/m", min: 0, max: 1.0 },
        soilTemp: { label: "Soil Temperature", range: "20°C – 30°C", min: 20, max: 30 }
      }
    },
    tomato: {
      name: "Tomato / Vegetable",
      icon: "sprout",
      requirements: {
        ph: { label: "pH Level", range: "6.0 – 7.0", min: 6.0, max: 7.0 },
        moisture: { label: "Moisture", range: "18% – 26%", min: 18, max: 26 },
        nitrogen: { label: "Nitrogen (N)", range: "85 – 140 kg/ha", min: 85, max: 140 },
        phosphorus: { label: "Phosphorus (P)", range: "45 – 80 kg/ha", min: 45, max: 80 },
        potassium: { label: "Potassium (K)", range: "220 – 320 kg/ha", min: 220, max: 320 },
        organicMatter: { label: "Organic Matter", range: "> 2.5%", min: 2.5, max: 999 },
        ec: { label: "EC", range: "< 1.2 dS/m", min: 0, max: 1.2 },
        soilTemp: { label: "Soil Temperature", range: "20°C – 28°C", min: 20, max: 28 }
      }
    },
    mustard: {
      name: "Mustard",
      icon: "wheat",
      requirements: {
        ph: { label: "pH Level", range: "6.0 – 7.5", min: 6.0, max: 7.5 },
        moisture: { label: "Moisture", range: "15% – 24%", min: 15, max: 24 },
        nitrogen: { label: "Nitrogen (N)", range: "50 – 90 kg/ha", min: 50, max: 90 },
        phosphorus: { label: "Phosphorus (P)", range: "30 – 50 kg/ha", min: 30, max: 50 },
        potassium: { label: "Potassium (K)", range: "100 – 180 kg/ha", min: 100, max: 180 },
        organicMatter: { label: "Organic Matter", range: "> 1.8%", min: 1.8, max: 999 },
        ec: { label: "EC", range: "< 1.5 dS/m", min: 0, max: 1.5 },
        soilTemp: { label: "Soil Temperature", range: "15°C – 25°C", min: 15, max: 25 }
      }
    },
    cotton: {
      name: "Cotton",
      icon: "leaf",
      requirements: {
        ph: { label: "pH Level", range: "6.0 – 8.0", min: 6.0, max: 8.0 },
        moisture: { label: "Moisture", range: "15% – 25%", min: 15, max: 25 },
        nitrogen: { label: "Nitrogen (N)", range: "70 – 120 kg/ha", min: 70, max: 120 },
        phosphorus: { label: "Phosphorus (P)", range: "35 – 60 kg/ha", min: 35, max: 60 },
        potassium: { label: "Potassium (K)", range: "150 – 250 kg/ha", min: 150, max: 250 },
        organicMatter: { label: "Organic Matter", range: "> 1.5%", min: 1.5, max: 999 },
        ec: { label: "EC", range: "< 1.8 dS/m", min: 0, max: 1.8 },
        soilTemp: { label: "Soil Temperature", range: "24°C – 34°C", min: 24, max: 34 }
      }
    },
    sugarcane: {
      name: "Sugarcane",
      icon: "leaf",
      requirements: {
        ph: { label: "pH Level", range: "6.5 – 7.8", min: 6.5, max: 7.8 },
        moisture: { label: "Moisture", range: "30% – 42%", min: 30, max: 42 },
        nitrogen: { label: "Nitrogen (N)", range: "120 – 180 kg/ha", min: 120, max: 180 },
        phosphorus: { label: "Phosphorus (P)", range: "50 – 85 kg/ha", min: 50, max: 85 },
        potassium: { label: "Potassium (K)", range: "200 – 300 kg/ha", min: 200, max: 300 },
        organicMatter: { label: "Organic Matter", range: "> 2.5%", min: 2.5, max: 999 },
        ec: { label: "EC", range: "< 1.0 dS/m", min: 0, max: 1.0 },
        soilTemp: { label: "Soil Temperature", range: "22°C – 32°C", min: 22, max: 32 }
      }
    }
  },
  diseases: {
    history: [
      {
        id: "DET-1092",
        crop: "Wheat",
        disease: "Yellow Rust (Puccinia striiformis)",
        confidence: 94.6,
        severity: "Moderate",
        detectedAt: "14 Aug 2025, 09:15 AM",
        status: "treated",
        symptoms: "Yellowish-orange powdery pustules arranged in long stripes on leaves.",
        treatment: "Spray Propiconazole 25% EC @ 1ml/litre of water immediately. Ensure full leaf coverage.",
        prevention: "Use certified rust-resistant wheat varieties (e.g., HD-2967, DBW-187). Avoid excessive nitrogen."
      },
      {
        id: "DET-1085",
        crop: "Rice (Paddy)",
        disease: "Bacterial Leaf Blight",
        confidence: 88.2,
        severity: "Mild",
        detectedAt: "10 Aug 2025, 04:30 PM",
        status: "monitoring",
        symptoms: "Water-soaked streaks on leaf blades that enlarge and turn yellow to white with wavy margins.",
        treatment: "Apply Streptocycline @ 0.1g + Copper Oxychloride @ 2.5g per litre of water.",
        prevention: "Ensure balanced fertilizer application. Drain excess standing water from field."
      }
    ],
    commonDiseases: [
      {
        name: "Wheat Leaf Rust",
        crop: "Wheat",
        risk: "High in humid conditions",
        treatment: "Mancozeb 75% WP"
      },
      {
        name: "Paddy Blast",
        crop: "Rice",
        risk: "Cool night temperatures",
        treatment: "Tricyclazole 75% WP"
      },
      {
        name: "Maize Downy Mildew",
        crop: "Maize",
        risk: "Waterlogging",
        treatment: "Metalaxyl 35% WS"
      }
    ]
  },
  profile: {
    name: "Divyansh Saini",
    role: "Farmer & Landowner",
    phone: "+91 98765 43210",
    email: "divyansh.saini@agrisense.in",
    location: "Kanpur Nagar, Uttar Pradesh, India",
    avatar: "assets/farmer-premium.jpg",
    memberSince: "March 2024",
    plan: "AgriSense Pro",
    farmDetails: {
      totalArea: "14.5 Acres",
      soilType: "Alluvial / Loamy Soil",
      primaryCrops: [
        "Wheat",
        "Rice (Paddy)",
        "Mustard"
      ],
      irrigationType: "Tube-well with Drip System",
      activeSensors: 4
    },
    notifications: {
      smsAlerts: true,
      whatsappUpdates: true,
      weatherWarnings: true,
      marketPriceAlerts: false
    }
  }
};

class FileDatabase {
  constructor() {
    this.data = initialData;
    this.init();
  }

  init() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        const loaded = JSON.parse(raw);
        this.data = {
          ...initialData,
          ...loaded,
          sensors: loaded.sensors || initialData.sensors,
          cropRequirements: initialData.cropRequirements,
          news: initialData.news,
          soils: {
            ...initialData.soils,
            ...(loaded.soils || {})
          }
        };
        this.save();
        console.log('[DB] Database loaded and soils/sensors synced from storage file.');
      } else {
        this.save();
        console.log('[DB] Initialized new database storage file.');
      }
    } catch (err) {
      console.error('[DB] Failed to load data, using in-memory state:', err.message);
    }
  }

  save() {
    try {
      const dir = path.dirname(DB_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2));
    } catch (err) {
      console.error('[DB] Failed to persist data to disk:', err.message);
    }
  }

  getFields() { return this.data.fields || []; }
  getFieldById(id) { return (this.data.fields || []).find(f => f.id === id); }
  addField(field) {
    if (!this.data.fields) this.data.fields = [];
    this.data.fields.push(field);
    this.save();
    return field;
  }

  getTelemetryHistory(fieldId, limit = 20) {
    const list = (this.data.telemetry || [])
      .filter(t => t.fieldId === fieldId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return list.slice(0, limit);
  }

  getLatestTelemetry(fieldId) {
    const history = this.getTelemetryHistory(fieldId, 1);
    return history[0] || null;
  }

  addTelemetry(reading) {
    if (!this.data.telemetry) {
      this.data.telemetry = [];
    }

    const newReading = {
      ...reading,
      id: reading.id || `tel_${Date.now()}`,
      timestamp: reading.timestamp || new Date().toISOString(),
    };

    this.data.telemetry.push(newReading);

    const sensorId = newReading.sensorId || 'SN-AX12B7';

    if (!this.data.soil) {
      this.data.soil = {
        sensorId,
        lastSync: newReading.timestamp,
        metrics: {},
      };
    }

    if (!this.data.soil.metrics) {
      this.data.soil.metrics = {};
    }

    const metrics = this.data.soil.metrics;

    if (newReading.moisture !== undefined) {
      metrics.moisture = {
        value: newReading.moisture,
        unit: '%',
        label:
          newReading.moisture < 20
            ? 'Low Moisture'
            : newReading.moisture <= 35
              ? 'Optimal'
              : 'High Moisture',
        status:
          newReading.moisture < 20
            ? 'low'
            : newReading.moisture <= 35
              ? 'good'
              : 'high',
      };
    }

    if (newReading.ph !== undefined) {
      metrics.ph = {
        value: newReading.ph,
        unit: '',
        label:
          newReading.ph < 5.5
            ? 'Acidic Soil'
            : newReading.ph > 7.5
              ? 'Alkaline Soil'
              : 'Optimal pH',
        status:
          newReading.ph < 5.5 || newReading.ph > 7.5
            ? 'warning'
            : 'good',
      };
    }

    if (newReading.nitrogen !== undefined) {
      metrics.nitrogen = {
        value: newReading.nitrogen,
        unit: 'kg/ha',
        label:
          newReading.nitrogen < 25
            ? 'Severe Deficit'
            : newReading.nitrogen < 50
              ? 'Low'
              : 'Good',
        status:
          newReading.nitrogen < 25
            ? 'danger'
            : newReading.nitrogen < 50
              ? 'warning'
              : 'good',
      };
    }

    if (newReading.phosphorus !== undefined) {
      metrics.phosphorus = {
        value: newReading.phosphorus,
        unit: 'kg/ha',
        label:
          newReading.phosphorus < 20
            ? 'Low'
            : 'Good',
        status:
          newReading.phosphorus < 20
            ? 'warning'
            : 'good',
      };
    }

    if (newReading.potassium !== undefined) {
      metrics.potassium = {
        value: newReading.potassium,
        unit: 'kg/ha',
        label:
          newReading.potassium < 50
            ? 'Low'
            : 'Good',
        status:
          newReading.potassium < 50
            ? 'warning'
            : 'good',
      };
    }

    const soilTemperature =
      newReading.soilTemperature ??
      newReading.soilTemp ??
      newReading.temp;

    if (soilTemperature !== undefined) {
      metrics.soilTemp = {
        value: soilTemperature,
        unit: '°C',
        label:
          soilTemperature < 15
            ? 'Low Temperature'
            : soilTemperature > 35
              ? 'High Temperature'
              : 'Normal',
        status:
          soilTemperature < 15 || soilTemperature > 35
            ? 'warning'
            : 'good',
      };
    }

    if (newReading.organicMatter !== undefined) {
      metrics.organicMatter = {
        value: newReading.organicMatter,
        unit: '%',
        label:
          newReading.organicMatter < 2
            ? 'Low'
            : 'Good',
        status:
          newReading.organicMatter < 2
            ? 'warning'
            : 'good',
      };
    }

    if (newReading.ec !== undefined) {
      metrics.ec = {
        value: newReading.ec,
        unit: 'dS/m',
        label:
          newReading.ec > 1.5
            ? 'High'
            : 'Normal',
        status:
          newReading.ec > 1.5
            ? 'warning'
            : 'good',
      };
    }

    this.data.soil.sensorId = sensorId;
    this.data.soil.lastSync = newReading.timestamp;

    if (!this.data.soils) {
      this.data.soils = { ...initialData.soils };
    }
    this.data.soils[sensorId] = {
      sensorId,
      lastSync: newReading.timestamp,
      metrics: JSON.parse(JSON.stringify(metrics))
    };

    if (!this.data.sensors) {
      this.data.sensors = [];
    }

    const sensor = this.data.sensors.find(
      (item) => item.id.toUpperCase() === sensorId
    );

    if (sensor) {
      if (newReading.moisture !== undefined) {
        sensor.moisture = newReading.moisture;
      }

      if (newReading.ph !== undefined) {
        sensor.ph = newReading.ph;
      }

      if (soilTemperature !== undefined) {
        sensor.temp = soilTemperature;
      }

      sensor.lastSync = newReading.timestamp;
      sensor.status = 'online';
    }

    this.save();

    console.log(
      '[DB] Telemetry added and live soil data updated for sensor:',
      sensorId
    );

    return newReading;
  }

  getCropCycles() { return this.data.cropCycles || []; }
  getCropCycleById(id) { return (this.data.cropCycles || []).find(c => c.id === id); }
  getActiveCycleForField(fieldId) {
    return (this.data.cropCycles || []).find(c => c.fieldId === fieldId && c.status === "ACTIVE");
  }

  addCropCycle(cycle) {
    if (!this.data.cropCycles) this.data.cropCycles = [];
    this.data.cropCycles.forEach(c => {
      if (c.fieldId === cycle.fieldId) c.status = "COMPLETED";
    });
    this.data.cropCycles.push(cycle);
    this.save();
    return cycle;
  }

  addAlert(alert) {
    if (!this.data.alerts) this.data.alerts = [];
    this.data.alerts.unshift(alert);
    if (this.data.alerts.length > 100) this.data.alerts.pop();
    this.save();
    return alert;
  }

  getAlerts(limit = 20) {
    return (this.data.alerts || []).slice(0, limit);
  }

  getSoilData(sensorId = 'SN-AX12B7') {
    const id = String(sensorId || 'SN-AX12B7').trim().toUpperCase();
    if (!this.data.soils) {
      this.data.soils = { ...initialData.soils };
    }

    if (this.data.soils[id]) {
      return JSON.parse(JSON.stringify(this.data.soils[id]));
    }

    const foundSensor = (this.data.sensors || initialData.sensors).find(s => s.id.toUpperCase() === id);
    if (foundSensor) {
      const generated = {
        sensorId: foundSensor.id,
        lastSync: foundSensor.lastSync || "Just now",
        metrics: {
          ph: { value: foundSensor.ph ?? 6.5, unit: "", label: "Optimal", status: "good" },
          moisture: { value: foundSensor.moisture ?? 22, unit: "%", label: "Optimal", status: "good" },
          nitrogen: { value: 50, unit: "kg/ha", label: "Medium", status: "normal" },
          phosphorus: { value: 30, unit: "kg/ha", label: "Medium", status: "normal" },
          potassium: { value: 180, unit: "kg/ha", label: "Medium", status: "normal" },
          organicMatter: { value: 2.0, unit: "%", label: "Good", status: "good" },
          ec: { value: 0.75, unit: "dS/m", label: "Normal", status: "normal" },
          soilTemp: { value: foundSensor.temp ?? 26, unit: "°C", label: "Normal", status: "normal" }
        }
      };
      this.data.soils[id] = generated;
      return generated;
    }

    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = ((hash << 5) - hash) + id.charCodeAt(i);
      hash |= 0;
    }
    const absHash = Math.abs(hash);
    const customMoisture = 14 + (absHash % 26);
    const customPh = Number((5.2 + ((absHash % 28) / 10)).toFixed(1));
    const customN = 25 + ((absHash * 7) % 95);
    const customP = 15 + ((absHash * 5) % 55);
    const customK = 120 + ((absHash * 11) % 170);
    const customTemp = 20 + (absHash % 14);
    const customOM = Number((1.5 + ((absHash % 20) / 10)).toFixed(1));
    const customEc = Number((0.45 + ((absHash % 8) / 10)).toFixed(2));

    const customProfile = {
      sensorId: id,
      lastSync: "Just now",
      metrics: {
        ph: { value: customPh, unit: "", label: customPh < 6.0 ? "Acidic" : customPh > 7.5 ? "Alkaline" : "Optimal", status: customPh >= 6.0 && customPh <= 7.5 ? "good" : "warning" },
        moisture: { value: customMoisture, unit: "%", label: customMoisture < 20 ? "Low" : customMoisture > 35 ? "High" : "Optimal", status: customMoisture >= 20 && customMoisture <= 35 ? "good" : "normal" },
        nitrogen: { value: customN, unit: "kg/ha", label: customN > 80 ? "High" : customN < 40 ? "Low" : "Medium", status: customN < 40 ? "warning" : "normal" },
        phosphorus: { value: customP, unit: "kg/ha", label: customP > 40 ? "High" : "Medium", status: "normal" },
        potassium: { value: customK, unit: "kg/ha", label: customK > 200 ? "High" : "Medium", status: customK > 200 ? "high" : "normal" },
        organicMatter: { value: customOM, unit: "%", label: "Good", status: "good" },
        ec: { value: customEc, unit: "dS/m", label: "Normal", status: "normal" },
        soilTemp: { value: customTemp, unit: "°C", label: "Normal", status: "normal" }
      }
    };
    this.data.soils[id] = customProfile;
    return customProfile;
  }

  getSensors() {
    return this.data.sensors || initialData.sensors;
  }

  addSensor(sensor) {
    if (!this.data.sensors) {
      this.data.sensors = [...this.getSensors()];
    } else if (this.data.sensors === initialData.sensors) {
      this.data.sensors = [...initialData.sensors];
    }
    const exists = this.data.sensors.some(s => s.id.toUpperCase() === sensor.id.toUpperCase());
    if (!exists) {
      this.data.sensors.unshift(sensor);
      this.save();
    }
    return sensor;
  }

  getWeather() {
    return this.data.weather || initialData.weather;
  }

  getMarketPrices(mandiKey = 'kanpur') {
    const base = this.data.market || initialData.market;
    const offsets = {
      kanpur: 0,
      lucknow: 45,
      agra: -30,
      varanasi: 60,
      meerut: 25,
      indore: 110,
      ludhiana: 80,
    };
    const offset = offsets[mandiKey.toLowerCase()] || 0;
    return base.map((item, idx) => ({
      ...item,
      price: Math.max(100, item.price + offset + (idx % 2 === 0 ? 15 : -10)),
    }));
  }

  getNews() {
    return this.data.news || initialData.news;
  }

  getActivity() {
    return this.data.activity || initialData.activity;
  }

  getCropRecommendations() {
    return this.data.cropRecommendations || initialData.cropRecommendations;
  }

  getCropRequirements() {
    return this.data.cropRequirements || initialData.cropRequirements;
  }

  getDiseaseHistory() {
    return (this.data.diseases && this.data.diseases.history) ? this.data.diseases.history : initialData.diseases.history;
  }

  getCommonDiseases() {
    return (this.data.diseases && this.data.diseases.commonDiseases) ? this.data.diseases.commonDiseases : initialData.diseases.commonDiseases;
  }

  addDiseaseRecord(record) {
    if (!this.data.diseases) this.data.diseases = { history: [], commonDiseases: [] };
    if (!this.data.diseases.history) this.data.diseases.history = [];
    this.data.diseases.history.unshift(record);
    this.save();
    return record;
  }

  getProfile() {
    return this.data.profile || initialData.profile;
  }

  updateProfile(profileData) {
    this.data.profile = { ...(this.data.profile || initialData.profile), ...profileData };
    this.save();
    return this.data.profile;
  }

  addFeedback(feedback) {
    if (!this.data.feedbacks) {
      this.data.feedbacks = [];
    }
    const newFeedback = {
      id: `fb_${Date.now()}`,
      ...feedback,
      timestamp: feedback.timestamp || new Date().toISOString()
    };
    this.data.feedbacks.push(newFeedback);
    this.save();
    return newFeedback;
  }

  getFeedbacks() {
    return this.data.feedbacks || [];
  }
}

module.exports = new FileDatabase();
