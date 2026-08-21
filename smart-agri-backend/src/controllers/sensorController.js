
const db = require('../config/database');

function createMetric(value, unit, label = 'Live Data') {
  return {
    value: value ?? null,
    unit,
    label,
  };
}

exports.getSensorData = (req, res) => {
  try {
    const sensorId =
      req.params.id ||
      req.query.id ||
      'SN-AX12B7';

    const soilData = db.getSoilData(sensorId);

    console.log('[SensorController] Sensor requested:', sensorId);
    console.log('[SensorController] Raw soil data:', soilData);

    if (!soilData) {
      return res.status(404).json({
        message: `No soil data found for sensor ${sensorId}`,
      });
    }

    const rawMetrics = soilData.metrics || soilData;

    const response = {
      sensorId:
        soilData.sensorId ||
        soilData.id ||
        sensorId,

      lastSync:
        soilData.lastSync ||
        soilData.updatedAt ||
        new Date().toISOString(),

      metrics: {
        N: createMetric(
          rawMetrics.N?.value ?? rawMetrics.N,
          rawMetrics.N?.unit ?? 'kg/ha',
          rawMetrics.N?.label ?? 'Live Data'
        ),

        P: createMetric(
          rawMetrics.P?.value ?? rawMetrics.P,
          rawMetrics.P?.unit ?? 'kg/ha',
          rawMetrics.P?.label ?? 'Live Data'
        ),

        K: createMetric(
          rawMetrics.K?.value ?? rawMetrics.K,
          rawMetrics.K?.unit ?? 'kg/ha',
          rawMetrics.K?.label ?? 'Live Data'
        ),

        ph: createMetric(
          rawMetrics.ph?.value ?? rawMetrics.ph,
          rawMetrics.ph?.unit ?? '',
          rawMetrics.ph?.label ?? 'Live Data'
        ),

        temperature: createMetric(
          rawMetrics.temperature?.value ?? rawMetrics.temperature,
          rawMetrics.temperature?.unit ?? '°C',
          rawMetrics.temperature?.label ?? 'Live Data'
        ),

        humidity: createMetric(
          rawMetrics.humidity?.value ?? rawMetrics.humidity,
          rawMetrics.humidity?.unit ?? '%',
          rawMetrics.humidity?.label ?? 'Live Data'
        ),

        rainfall: createMetric(
          rawMetrics.rainfall?.value ?? rawMetrics.rainfall,
          rawMetrics.rainfall?.unit ?? 'mm',
          rawMetrics.rainfall?.label ?? 'Live Data'
        ),
      },
    };

    console.log(
      '[SensorController] Normalized response:',
      JSON.stringify(response, null, 2)
    );

    return res.json(response);
  } catch (error) {
    console.error(
      '[SensorController] Error:',
      error
    );

    return res.status(500).json({
      message: 'Failed to fetch sensor data',
      error: error.message,
    });
  }
};

exports.getSensors = (req, res) => {
  try {
    const sensors = db.getSensors();

    return res.json(sensors);
  } catch (error) {
    console.error(
      '[SensorController] Error fetching sensors:',
      error
    );

    return res.status(500).json({
      message: 'Failed to fetch sensors',
      error: error.message,
    });
  }
};

exports.addSensor = (req, res) => {
  try {
    const { id, name, location } = req.body;
    if (!id || !name) {
      return res.status(400).json({ message: 'Sensor ID and Name are required' });
    }
    const newSensor = {
      id: id.toUpperCase().trim(),
      name: name.trim(),
      location: location ? location.trim() : 'Unknown',
      crop: 'Wheat / Mustard',
      status: 'online',
      battery: 100,
      lastSync: 'Just now',
      signalStrength: 'strong',
      moisture: 26,
      temp: 27,
      ph: 6.7
    };
    db.addSensor(newSensor);
    return res.status(201).json(newSensor);
  } catch (error) {
    console.error('[SensorController] Error adding sensor:', error);
    return res.status(500).json({ message: 'Failed to add sensor', error: error.message });
  }
};