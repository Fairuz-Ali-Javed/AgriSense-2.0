/**
 * AgriSense — MarketPrices Component (Right Rail)
 *
 * Displays a compact list of crop market prices and daily percentage trends.
 *
 * API:
 *   render(data)    → HTML string
 *   init(container) → No events (static display in Phase 2A)
 *
 * Data contract:
 *   data: Array<{ crop: string, price: number, change: number, trend: 'up'|'down' }>
 */

const DEFAULT_MARKET_DATA = [
  { crop: 'Wheat',        price: 2125, change: 2.5, trend: 'up'   },
  { crop: 'Rice (Paddy)', price: 1890, change: 1.2, trend: 'down' },
  { crop: 'Maize',        price: 1780, change: 1.8, trend: 'up'   },
  { crop: 'Gram',         price: 5240, change: 3.1, trend: 'up'   },
];

/* ── Private: render helpers ─────────────────────────────── */

/**
 * @param {{ crop: string, price: number, change: number, trend: 'up'|'down' }} item
 * @returns {string}
 */
function renderPriceItem(item) {
  const isUp = item.trend === 'up' || (!item.trend && item.change >= 0);
  const trendClass = isUp ? 'market-prices-change--up' : 'market-prices-change--down';
  const iconName   = isUp ? 'trending-up' : 'trending-down';
  const formattedPrice = Number(item.price).toLocaleString('en-IN');
  const formattedChange = Math.abs(item.change);

  return `
    <div class="market-prices-item">
      <span class="market-prices-crop">${item.crop}</span>
      <div class="market-prices-right">
        <span class="market-prices-price">₹${formattedPrice}</span>
        <span class="market-prices-change ${trendClass}">
          <i data-lucide="${iconName}"></i> ${formattedChange}%
        </span>
      </div>
    </div>`;
}

/* ── Public: render ───────────────────────────────────────── */

/**
 * @param {Array<{ crop: string, price: number, change: number, trend: 'up'|'down' }>} [data]
 * @returns {string}
 */
export function render(data = DEFAULT_MARKET_DATA) {
  const items = Array.isArray(data) ? data : (data?.items ?? DEFAULT_MARKET_DATA);

  return `
    <div class="card market-prices" id="market-prices-mount">
      <div class="market-prices-header">
        <div>
          <h2 class="market-prices-title">Market Prices</h2>
          <span class="market-prices-subtitle">(₹/Quintal)</span>
        </div>
        <a href="#market-prices" class="market-prices-viewall">View All</a>
      </div>
      <div class="market-prices-list">
        ${items.map(renderPriceItem).join('')}
      </div>
    </div>`;
}

/* ── Public: init ─────────────────────────────────────────── */

/**
 * @param {HTMLElement} _container
 */
export function init(_container) {
  // No interactive events in Phase 2A
}
