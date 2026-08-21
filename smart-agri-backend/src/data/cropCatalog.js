
const CROPS = {
  tomato: {
    key: "tomato",
    name: "Tomato (Solanum lycopersicum)",
    category: "Horticulture / Vegetable",
    totalDurationDays: 110,
    optimalPh: { min: 6.0, max: 6.8 },
    stages: [
      {
        stageId: "germination",
        stageName: "Sowing & Germination",
        startDay: 0,
        endDay: 15,
        optimalMoisture: { min: 60, max: 75 },
        targetNPK: { n: 20, p: 30, k: 30 },
        waterReqLitersPerAcreDay: 3000,
        advice: "Ensure consistent light moisture. Avoid waterlogging during seed sprout."
      },
      {
        stageId: "vegetative",
        stageName: "Vegetative Growth",
        startDay: 16,
        endDay: 45,
        optimalMoisture: { min: 55, max: 70 },
        targetNPK: { n: 60, p: 40, k: 50 },
        waterReqLitersPerAcreDay: 5000,
        advice: "High Nitrogen requirement for foliage expansion and root strengthening."
      },
      {
        stageId: "flowering",
        stageName: "Flowering & Fruit Setting",
        startDay: 46,
        endDay: 80,
        optimalMoisture: { min: 50, max: 65 },
        targetNPK: { n: 45, p: 60, k: 90 },
        waterReqLitersPerAcreDay: 7000,
        advice: "Critical Phosphorus and Potassium demand for heavy blossom & fruit development."
      },
      {
        stageId: "ripening",
        stageName: "Ripening & Harvesting",
        startDay: 81,
        endDay: 110,
        optimalMoisture: { min: 40, max: 55 },
        targetNPK: { n: 20, p: 25, k: 80 },
        waterReqLitersPerAcreDay: 4000,
        advice: "Taper off irrigation to increase fruit sugar concentration (Brix level) and prevent splitting."
      }
    ]
  },
  wheat: {
    key: "wheat",
    name: "Wheat (Triticum aestivum)",
    category: "Cereal / Grain",
    totalDurationDays: 130,
    optimalPh: { min: 6.0, max: 7.2 },
    stages: [
      {
        stageId: "germination",
        stageName: "Crown Root & Tillering",
        startDay: 0,
        endDay: 30,
        optimalMoisture: { min: 50, max: 65 },
        targetNPK: { n: 40, p: 40, k: 25 },
        waterReqLitersPerAcreDay: 3500,
        advice: "Crown root initiation stage (CRI) is most sensitive to moisture deficit."
      },
      {
        stageId: "vegetative",
        stageName: "Jointing & Booting",
        startDay: 31,
        endDay: 75,
        optimalMoisture: { min: 55, max: 70 },
        targetNPK: { n: 70, p: 30, k: 40 },
        waterReqLitersPerAcreDay: 5500,
        advice: "Apply top dressing Nitrogen split dose to encourage stem elongation."
      },
      {
        stageId: "flowering",
        stageName: "Heading & Flowering",
        startDay: 76,
        endDay: 100,
        optimalMoisture: { min: 50, max: 65 },
        targetNPK: { n: 30, p: 35, k: 60 },
        waterReqLitersPerAcreDay: 6000,
        advice: "Maintain adequate moisture to prevent flower abortion."
      },
      {
        stageId: "ripening",
        stageName: "Grain Filling & Maturity",
        startDay: 101,
        endDay: 130,
        optimalMoisture: { min: 35, max: 50 },
        targetNPK: { n: 10, p: 15, k: 40 },
        waterReqLitersPerAcreDay: 2500,
        advice: "Stop irrigation 10-15 days prior to harvest."
      }
    ]
  },
  rice: {
    key: "rice",
    name: "Paddy Rice (Oryza sativa)",
    category: "Cereal / Grain",
    totalDurationDays: 125,
    optimalPh: { min: 5.5, max: 6.8 },
    stages: [
      {
        stageId: "germination",
        stageName: "Nursery & Nursery Transplanting",
        startDay: 0,
        endDay: 20,
        optimalMoisture: { min: 70, max: 90 },
        targetNPK: { n: 30, p: 30, k: 30 },
        waterReqLitersPerAcreDay: 8000,
        advice: "Keep standing water level (2-3 cm) during seedling setup."
      },
      {
        stageId: "vegetative",
        stageName: "Active Tillering",
        startDay: 21,
        endDay: 55,
        optimalMoisture: { min: 65, max: 85 },
        targetNPK: { n: 80, p: 35, k: 50 },
        waterReqLitersPerAcreDay: 10000,
        advice: "Apply main Nitrogen dose (Urea) to maximize tiller count."
      },
      {
        stageId: "flowering",
        stageName: "Panicle Initiation & Flowering",
        startDay: 56,
        endDay: 90,
        optimalMoisture: { min: 65, max: 80 },
        targetNPK: { n: 40, p: 45, k: 70 },
        waterReqLitersPerAcreDay: 9000,
        advice: "Ensure saturated soil moisture to maximize panicle length."
      },
      {
        stageId: "ripening",
        stageName: "Dough & Maturity",
        startDay: 91,
        endDay: 125,
        optimalMoisture: { min: 40, max: 60 },
        targetNPK: { n: 10, p: 20, k: 50 },
        waterReqLitersPerAcreDay: 3000,
        advice: "Drain field 10 days before harvesting."
      }
    ]
  },
  corn: {
    key: "corn",
    name: "Maize / Corn (Zea mays)",
    category: "Cereal / Cash Crop",
    totalDurationDays: 100,
    optimalPh: { min: 5.8, max: 7.0 },
    stages: [
      {
        stageId: "germination",
        stageName: "Emergence & Seedling (VE-V4)",
        startDay: 0,
        endDay: 20,
        optimalMoisture: { min: 50, max: 65 },
        targetNPK: { n: 30, p: 40, k: 30 },
        waterReqLitersPerAcreDay: 3000,
        advice: "Basal application of DAP provides early Phosphorus for root radicle development."
      },
      {
        stageId: "vegetative",
        stageName: "Knee-High to Tasseling (V6-VT)",
        startDay: 21,
        endDay: 50,
        optimalMoisture: { min: 60, max: 75 },
        targetNPK: { n: 90, p: 40, k: 60 },
        waterReqLitersPerAcreDay: 7500,
        advice: "Heavy Nitrogen intake window. Apply top-dress Urea."
      },
      {
        stageId: "flowering",
        stageName: "Silking & Pollination (R1-R2)",
        startDay: 51,
        endDay: 75,
        optimalMoisture: { min: 60, max: 75 },
        targetNPK: { n: 40, p: 50, k: 80 },
        waterReqLitersPerAcreDay: 8500,
        advice: "Most sensitive stage for drought stress. Water stress during silking drops grain count sharply."
      },
      {
        stageId: "ripening",
        stageName: "Grain Dent & Harvest (R3-R6)",
        startDay: 76,
        endDay: 100,
        optimalMoisture: { min: 40, max: 55 },
        targetNPK: { n: 15, p: 20, k: 50 },
        waterReqLitersPerAcreDay: 3500,
        advice: "Allow cobs to dry on plant until kernel moisture falls below 20%."
      }
    ]
  },
  potato: {
    key: "potato",
    name: "Potato (Solanum tuberosum)",
    category: "Tuber Crop",
    totalDurationDays: 100,
    optimalPh: { min: 5.2, max: 6.4 },
    stages: [
      {
        stageId: "germination",
        stageName: "Sprouting & Vegetative",
        startDay: 0,
        endDay: 25,
        optimalMoisture: { min: 60, max: 75 },
        targetNPK: { n: 40, p: 50, k: 50 },
        waterReqLitersPerAcreDay: 4000,
        advice: "Slightly acidic soil (pH 5.5) minimizes scab disease."
      },
      {
        stageId: "vegetative",
        stageName: "Tuber Initiation",
        startDay: 26,
        endDay: 50,
        optimalMoisture: { min: 65, max: 80 },
        targetNPK: { n: 70, p: 60, k: 90 },
        waterReqLitersPerAcreDay: 6500,
        advice: "Critical Potassium & Phosphorus demand to form tubers."
      },
      {
        stageId: "flowering",
        stageName: "Tuber Bulking",
        startDay: 51,
        endDay: 80,
        optimalMoisture: { min: 60, max: 75 },
        targetNPK: { n: 40, p: 40, k: 120 },
        waterReqLitersPerAcreDay: 7500,
        advice: "High Potassium (MOP/SOP) increases starch & tuber size."
      },
      {
        stageId: "ripening",
        stageName: "Maturation & Vine Senescence",
        startDay: 81,
        endDay: 100,
        optimalMoisture: { min: 35, max: 50 },
        targetNPK: { n: 10, p: 15, k: 40 },
        waterReqLitersPerAcreDay: 2000,
        advice: "Stop watering to allow tuber skin hardening."
      }
    ]
  }
};

function getCropStage(cropKey, daysElapsed) {
  const crop = CROPS[cropKey];
  if (!crop) return null;

  let currentStage = crop.stages[crop.stages.length - 1];
  for (const st of crop.stages) {
    if (daysElapsed >= st.startDay && daysElapsed <= st.endDay) {
      currentStage = st;
      break;
    }
  }

  return {
    cropKey,
    cropName: crop.name,
    daysElapsed,
    totalDurationDays: crop.totalDurationDays,
    progressPercentage: Math.min(100, Math.round((daysElapsed / crop.totalDurationDays) * 100)),
    stage: currentStage
  };
}

module.exports = {
  CROPS,
  getCropStage
};
