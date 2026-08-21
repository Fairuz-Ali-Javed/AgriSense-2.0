
const db = require('../config/database');

exports.ingestTelemetry = (req, res) => {
  try {
    const {
      fieldId,
      moisture,
      ph,
      nitrogen,
      phosphorus,
      potassium,
      soilTemperature,
      ambientHumidity,
      rainfall
    } = req.body;

    if (!fieldId) {
      return res.status(400).json({ error: "fieldId is required" });
    }

    const field = db.getFieldById(fieldId);
    if (!field) {
      return res.status(404).json({ error: `Field not found with ID ${fieldId}` });
    }

    const newReading = {
      id: `tel_${Date.now()}`,
      fieldId,
      moisture: parseFloat(moisture ?? 50.0),
      ph: parseFloat(ph ?? 6.5),
      nitrogen: parseFloat(nitrogen ?? 40.0),
      phosphorus: parseFloat(phosphorus ?? 30.0),
      potassium: parseFloat(potassium ?? 80.0),
      soilTemperature: parseFloat(soilTemperature ?? 25.0),
      ambientHumidity: parseFloat(ambientHumidity ?? 60.0),
      rainfall: parseFloat(rainfall ?? 75.0),
      timestamp: new Date().toISOString()
    };

    db.addTelemetry(newReading);

    if (newReading.moisture < 25) {
      db.addAlert({
        id: `alert_${Date.now()}`,
        fieldId,
        type: "CRITICAL_MOISTURE_LOW",
        severity: "HIGH",
        message: `Field '${field.name}': Soil moisture critically low (${newReading.moisture}%). Immediate irrigation required.`,
        timestamp: new Date().toISOString()
      });
    }

    return res.status(201).json({
      status: "SUCCESS",
      message: "Telemetry ingested successfully.",
      data: newReading
    });

  } catch (err) {
    return res.status(500).json({
      error: err.message
    });
  }
};

exports.getTelemetryHistory = (req, res) => {
  const { fieldId } = req.params;
  const limit = parseInt(req.query.limit || '20', 10);

  const history = db.getTelemetryHistory(fieldId, limit);

  return res.json({
    fieldId,
    count: history.length,
    history
  });
};

exports.simulateReading = (req, res) => {
  const {
    fieldId = "field_101",
    scenario = "DRY_SOIL"
  } = req.body;

  let mockData = {
    fieldId,
    moisture: 52.0,
    ph: 6.5,
    nitrogen: 45.0,
    phosphorus: 35.0,
    potassium: 90.0,
    soilTemperature: 24.0,
    ambientHumidity: 60.0,
    rainfall: 80.0
  };

  switch (scenario) {

    case "DRY_SOIL":
      mockData.moisture = 22.0;
      mockData.rainfall = 20.0;
      break;

    case "NUTRIENT_DEFICIENT":
      mockData.nitrogen = 12.0;
      mockData.phosphorus = 10.0;
      mockData.potassium = 30.0;
      break;

    case "ACIDIC_SOIL":
      mockData.ph = 4.8;
      break;

    case "ALKALINE_SOIL":
      mockData.ph = 8.2;
      break;

    case "OPTIMAL":
      mockData.moisture = 60.0;
      mockData.ph = 6.4;
      mockData.nitrogen = 60.0;
      mockData.phosphorus = 50.0;
      mockData.potassium = 110.0;
      mockData.rainfall = 90.0;
      break;
  }

  req.body = mockData;

  return exports.ingestTelemetry(req, res);
};