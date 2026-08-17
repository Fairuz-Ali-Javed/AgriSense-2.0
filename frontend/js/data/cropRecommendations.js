/**
 * Mock crop recommendation data — ranked list for the full recommendation view.
 * Source: cropService (Phase 3) → replace with ML API response.
 *
 * @typedef {Object} CropRecommendationItem
 * @property {number}   rank
 * @property {string}   crop
 * @property {string}   icon         - Lucide icon name
 * @property {number}   probability  - 0–100
 * @property {string}   suitability  - Display label
 * @property {string}   suitClass    - CSS modifier: 'high', 'very', 'moderate', 'less'
 * @property {string[]} reasons      - Why this crop is suitable
 */

/** @type {CropRecommendationItem[]} */
export const cropRecommendations = [
  {
    rank: 1,
    crop: 'Wheat',
    icon: 'wheat',
    probability: 90,
    suitability: 'Highly Suitable',
    suitClass: 'high',
    reasons: [
      'Ideal for current soil nutrients',
      'Good match for pH and organic matter',
      'High yield potential in your region',
    ],
  },
  {
    rank: 2,
    crop: 'Rice (Paddy)',
    icon: 'wheat',
    probability: 80,
    suitability: 'Very Suitable',
    suitClass: 'very',
    reasons: [
      'Nutrient levels support good growth',
      'Suitable for current moisture conditions',
      'Market demand is high',
    ],
  },
  {
    rank: 3,
    crop: 'Maize',
    icon: 'wheat',
    probability: 70,
    suitability: 'Moderately Suitable',
    suitClass: 'moderate',
    reasons: [
      'Requires medium nutrient adjustment',
      'Good adaptability to climate',
      'Average yield expected',
    ],
  },
  {
    rank: 4,
    crop: 'Gram (Chickpea)',
    icon: 'wheat',
    probability: 50,
    suitability: 'Less Suitable',
    suitClass: 'less',
    reasons: [
      'Low organic matter for optimal growth',
      'Needs nutrient improvement',
      'Irrigation availability may be a constraint',
    ],
  },
];
