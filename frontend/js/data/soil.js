/**
 * Mock soil sensor data.
 * In production this is sourced from the sensorService → API.
 *
 * @typedef {Object} SoilMetric
 * @property {number} value
 * @property {string} unit
 * @property {string} label    - Human-readable status label
 * @property {'normal'|'good'|'high'|'low'|'critical'} status
 */

/** @type {{ sensorId: string, lastSync: string, metrics: Object.<string, SoilMetric> }} */
export const soilData = {
  sensorId: 'SN-AX12B7',
  lastSync: '14 Aug 2025, 10:30 AM',
  metrics: {
    ph:          { value: 6.8,  unit: '',      label: 'Slightly Acidic', status: 'normal' },
    moisture:    { value: 23,   unit: '%',     label: 'Optimal',         status: 'good'   },
    nitrogen:    { value: 56,   unit: 'kg/ha', label: 'Medium',          status: 'normal' },
    phosphorus:  { value: 32,   unit: 'kg/ha', label: 'Medium',          status: 'normal' },
    potassium:   { value: 245,  unit: 'kg/ha', label: 'High',            status: 'high'   },
    organicMatter: { value: 2.1, unit: '%',    label: 'Good',            status: 'good'   },
    ec:          { value: 0.78, unit: 'dS/m',  label: 'Normal',          status: 'normal' },
    soilTemp:    { value: 28,   unit: '°C',    label: 'Normal',          status: 'normal' },
  },
};
