/**
 * Mock crop soil requirements — used by "Want to Grow a Different Crop?" section.
 * Source: cropService (Phase 3) → replace with backend/ML API.
 *
 * Each crop defines required ranges for soil parameters.
 * The frontend compares these against soilData.metrics to produce a status.
 *
 * @typedef {Object} CropRequirement
 * @property {string}  label      - Display name
 * @property {string}  range      - Human-readable required range
 * @property {number}  min        - Numeric lower bound
 * @property {number}  max        - Numeric upper bound
 */

/**
 * @typedef {Object} CropProfile
 * @property {string} name
 * @property {string} icon   - Lucide icon name
 * @property {Object.<string, CropRequirement>} requirements
 */

/** @type {Object.<string, CropProfile>} */
export const cropRequirements = {
  'rice': {
    name: 'Rice (Paddy)',
    icon: 'wheat',
    requirements: {
      ph:            { label: 'pH Level',         range: '5.5 – 6.5',        min: 5.5,  max: 6.5  },
      moisture:      { label: 'Moisture',         range: '25% – 35%',        min: 25,   max: 35   },
      nitrogen:      { label: 'Nitrogen (N)',     range: '80 – 120 kg/ha',   min: 80,   max: 120  },
      phosphorus:    { label: 'Phosphorus (P)',   range: '40 – 60 kg/ha',    min: 40,   max: 60   },
      potassium:     { label: 'Potassium (K)',    range: '200 – 300 kg/ha',  min: 200,  max: 300  },
      organicMatter: { label: 'Organic Matter',   range: '> 2.5%',           min: 2.5,  max: 999  },
      ec:            { label: 'EC',               range: '< 1.0 dS/m',      min: 0,    max: 1.0  },
      soilTemp:      { label: 'Soil Temperature', range: '25°C – 30°C',     min: 25,   max: 30   },
    },
  },
  'wheat': {
    name: 'Wheat',
    icon: 'wheat',
    requirements: {
      ph:            { label: 'pH Level',         range: '6.0 – 7.5',        min: 6.0,  max: 7.5  },
      moisture:      { label: 'Moisture',         range: '20% – 30%',        min: 20,   max: 30   },
      nitrogen:      { label: 'Nitrogen (N)',     range: '100 – 120 kg/ha',  min: 100,  max: 120  },
      phosphorus:    { label: 'Phosphorus (P)',   range: '40 – 60 kg/ha',    min: 40,   max: 60   },
      potassium:     { label: 'Potassium (K)',    range: '150 – 250 kg/ha',  min: 150,  max: 250  },
      organicMatter: { label: 'Organic Matter',   range: '> 2.0%',           min: 2.0,  max: 999  },
      ec:            { label: 'EC',               range: '< 1.5 dS/m',      min: 0,    max: 1.5  },
      soilTemp:      { label: 'Soil Temperature', range: '15°C – 25°C',     min: 15,   max: 25   },
    },
  },
  'maize': {
    name: 'Maize',
    icon: 'wheat',
    requirements: {
      ph:            { label: 'pH Level',         range: '5.8 – 7.0',        min: 5.8,  max: 7.0  },
      moisture:      { label: 'Moisture',         range: '20% – 30%',        min: 20,   max: 30   },
      nitrogen:      { label: 'Nitrogen (N)',     range: '120 – 150 kg/ha',  min: 120,  max: 150  },
      phosphorus:    { label: 'Phosphorus (P)',   range: '50 – 80 kg/ha',    min: 50,   max: 80   },
      potassium:     { label: 'Potassium (K)',    range: '150 – 250 kg/ha',  min: 150,  max: 250  },
      organicMatter: { label: 'Organic Matter',   range: '> 2.0%',           min: 2.0,  max: 999  },
      ec:            { label: 'EC',               range: '< 1.0 dS/m',      min: 0,    max: 1.0  },
      soilTemp:      { label: 'Soil Temperature', range: '20°C – 30°C',     min: 20,   max: 30   },
    },
  },
  'gram': {
    name: 'Gram (Chickpea)',
    icon: 'wheat',
    requirements: {
      ph:            { label: 'pH Level',         range: '6.0 – 8.0',        min: 6.0,  max: 8.0  },
      moisture:      { label: 'Moisture',         range: '15% – 25%',        min: 15,   max: 25   },
      nitrogen:      { label: 'Nitrogen (N)',     range: '20 – 40 kg/ha',    min: 20,   max: 40   },
      phosphorus:    { label: 'Phosphorus (P)',   range: '40 – 60 kg/ha',    min: 40,   max: 60   },
      potassium:     { label: 'Potassium (K)',    range: '100 – 200 kg/ha',  min: 100,  max: 200  },
      organicMatter: { label: 'Organic Matter',   range: '> 1.5%',           min: 1.5,  max: 999  },
      ec:            { label: 'EC',               range: '< 1.0 dS/m',      min: 0,    max: 1.0  },
      soilTemp:      { label: 'Soil Temperature', range: '20°C – 30°C',     min: 20,   max: 30   },
    },
  },
};

/** @type {string[]} — for populating the crop dropdown */
export const cropList = Object.keys(cropRequirements);
