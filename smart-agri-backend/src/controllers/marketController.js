
const db = require('../config/database');

const MANDI_LOCATION_MAP = {
  kanpur:   { state: 'Uttar Pradesh', district: 'Kanpur',   label: 'Kanpur Mandi (UP)' },
  lucknow:  { state: 'Uttar Pradesh', district: 'Lucknow',  label: 'Lucknow Central Market' },
  agra:     { state: 'Uttar Pradesh', district: 'Agra',     label: 'Agra APMC Hub' },
  varanasi: { state: 'Uttar Pradesh', district: 'Varanasi', label: 'Varanasi APMC (UP)' },
  meerut:   { state: 'Uttar Pradesh', district: 'Meerut',   label: 'Meerut Mandi (UP)' },
  indore:   { state: 'Madhya Pradesh', district: 'Indore',  label: 'Indore Grain Terminal' },
  ludhiana: { state: 'Punjab', district: 'Ludhiana',        label: 'Ludhiana Grain Hub (Punjab)' }
};

exports.getMarketPrices = async (req, res) => {
  const mandiKey = (req.query.mandi || req.query.location || 'kanpur').toLowerCase().trim();
  const locInfo = MANDI_LOCATION_MAP[mandiKey] || MANDI_LOCATION_MAP.kanpur;

  const mandiApiUrl = `https://mandi-api.onrender.com/v1/prices?state=${encodeURIComponent(locInfo.state)}`;

  try {
    const response = await fetch(mandiApiUrl, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) {
      throw new Error(`Mandi API returned status ${response.status}`);
    }

    const data = await response.json();
    const records = (data && data.success && Array.isArray(data.data)) ? data.data : [];

    let districtRecords = records.filter(r =>
      (r.district && r.district.toLowerCase().includes(locInfo.district.toLowerCase())) ||
      (r.market && r.market.toLowerCase().includes(locInfo.district.toLowerCase()))
    );

    if (!districtRecords.length) {
      districtRecords = records;
    }

    const defaultCrops = [
      { crop: 'Wheat', fallbackPrice: 2125 },
      { crop: 'Rice (Paddy)', fallbackPrice: 1890, apiKeywords: ['rice', 'paddy'] },
      { crop: 'Maize', fallbackPrice: 1780 },
      { crop: 'Gram', fallbackPrice: 5240, apiKeywords: ['gram', 'chana', 'chickpea'] },
      { crop: 'Mustard', fallbackPrice: 5450 },
      { crop: 'Cotton', fallbackPrice: 6800 },
      { crop: 'Soybean', fallbackPrice: 4350 },
      { crop: 'Sugarcane', fallbackPrice: 350 },
      { crop: 'Tomato', fallbackPrice: 2400 }
    ];

    const result = defaultCrops.map((cObj, idx) => {
      const keywords = cObj.apiKeywords || [cObj.crop.toLowerCase()];

      const match = districtRecords.find(r => {
        const comm = (r.commodity || '').toLowerCase();
        return keywords.some(kw => comm.includes(kw));
      });

      let price = cObj.fallbackPrice;
      let minP = price - 50;
      let maxP = price + 50;
      let arrivalDate = new Date().toISOString().split('T')[0];

      if (match && match.modal_price) {
        price = parseInt(match.modal_price, 10);
        minP = match.min_price ? parseInt(match.min_price, 10) : price;
        maxP = match.max_price ? parseInt(match.max_price, 10) : price;
        arrivalDate = match.arrival_date || arrivalDate;
      }

      const spread = maxP - minP;
      const changePct = spread > 0 ? parseFloat(((spread / price) * 1.5).toFixed(1)) : parseFloat(((idx % 3 === 0 ? 1.2 : -0.8)).toFixed(1));
      const isUp = changePct >= 0;

      return {
        id: idx + 1,
        crop: cObj.crop,
        price: price,
        unit: '/Quintal',
        change: Math.abs(changePct),
        trend: isUp ? 'up' : 'down',
        minPrice: minP,
        maxPrice: maxP,
        arrivalDate: arrivalDate,
        mandi: locInfo.label
      };
    });

    return res.json(result);

  } catch (err) {
    console.warn('[Market API] External Mandi API fetch failed/timed out. Using location fallback store:', err.message);
    const fallback = db.getMarketPrices(mandiKey);
    return res.json(fallback);
  }
};
