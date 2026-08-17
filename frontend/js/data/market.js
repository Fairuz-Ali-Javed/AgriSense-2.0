/**
 * Mock market price data (₹/Quintal).
 * Source: cropService.fetchCropPrices() → replace with real API.
 *
 * @typedef {Object} CropPrice
 * @property {string}        crop     - Crop name
 * @property {number}        price    - Price in ₹/Quintal
 * @property {number}        change   - % change (positive = up)
 * @property {'up'|'down'}   trend
 */

/** @type {CropPrice[]} */
export const marketData = [
  { crop: 'Wheat',       price: 2125, change: 2.5, trend: 'up'   },
  { crop: 'Rice (Paddy)',price: 1890, change: 1.2, trend: 'down' },
  { crop: 'Maize',       price: 1780, change: 1.8, trend: 'up'   },
  { crop: 'Gram',        price: 5240, change: 3.1, trend: 'up'   },
];
