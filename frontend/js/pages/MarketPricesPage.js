/**
 * AgriSense — Market Prices Full Page
 *
 * Live Mandi commodity rates, price fluctuations, category filters, and AI price forecasts.
 */

import { fetchCropPrices } from '../services/cropService.js';
import { on, qs, setHTML } from '../utils/dom.js';

export async function render() {
  const prices = await fetchCropPrices();

  const priceRows = prices.map((item) => {
    const isUp = item.trend === 'up';
    return `
      <tr data-crop="${item.crop.toLowerCase()}">
        <td class="mkt-crop-name-cell">
          <span class="mkt-crop-icon">
            <i data-lucide="wheat"></i>
          </span>
          <span class="mkt-crop-title">${item.crop}</span>
        </td>
        <td class="mkt-crop-price-cell">₹${item.price.toLocaleString('en-IN')}</td>
        <td class="mkt-crop-unit-cell">${item.unit}</td>
        <td class="mkt-crop-change-cell">
          <span class="badge ${isUp ? 'badge--success' : 'badge--danger'}">
            <i data-lucide="${isUp ? 'trending-up' : 'trending-down'}"></i>
            ${isUp ? '+' : '-'}${Math.abs(item.change)}%
          </span>
        </td>
        <td class="mkt-crop-status-cell">
          <span class="mkt-trend-text ${isUp ? 'mkt-trend-text--up' : 'mkt-trend-text--down'}">
            ${isUp ? 'Bullish / Rising' : 'Bearish / Cooling'}
          </span>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <div class="market-page" id="market-page">

      <!-- Header -->
      <div class="card market-header-card">
        <div class="market-header-left">
          <span class="market-badge">
            <i data-lucide="bar-chart-2"></i>
            APMC Mandi Live Feed
          </span>
          <h1 class="market-page-title">Market & Commodity Prices</h1>
          <p class="market-page-desc">Real-time daily market rates across major agricultural mandis in Uttar Pradesh and northern hubs.</p>
        </div>
        <div class="market-header-right">
          <div class="market-sync-pill">
            <span class="market-sync-dot"></span>
            <span>Live • Updated 10 mins ago</span>
          </div>
        </div>
      </div>

      <!-- Overview Metric Cards -->
      <div class="market-metrics-grid">
        <div class="card market-stat-card">
          <span class="market-stat-lbl">Top Gainer Today</span>
          <div class="market-stat-val text-success">Gram (Chickpea)</div>
          <span class="market-stat-sub">▲ +3.1% (₹5,240/Qtl)</span>
        </div>
        <div class="card market-stat-card">
          <span class="market-stat-lbl">Most Traded Crop</span>
          <div class="market-stat-val">Wheat (Kalyan)</div>
          <span class="market-stat-sub">₹2,125/Qtl • High Demand</span>
        </div>
        <div class="card market-stat-card">
          <span class="market-stat-lbl">Highest Value Crop</span>
          <div class="market-stat-val">Cotton (Medium)</div>
          <span class="market-stat-sub">₹6,800/Qtl</span>
        </div>
        <div class="card market-stat-card">
          <span class="market-stat-lbl">Mandi Market Sentiment</span>
          <div class="market-stat-val text-brand">Favorable</div>
          <span class="market-stat-sub">6 of 8 crops trading higher</span>
        </div>
      </div>

      <!-- Controls & Filter Toolbar -->
      <div class="card market-table-card">
        <div class="market-toolbar">
          <div class="market-search-box">
            <i data-lucide="search"></i>
            <input type="text" id="market-search-input" placeholder="Search crop (e.g. Wheat, Mustard)..." class="market-search-input">
          </div>

          <div class="market-filters">
            <select class="market-select" id="market-mandi-select">
              <option value="kanpur">Kanpur Mandi (UP)</option>
              <option value="agra">Agra APMC Hub</option>
              <option value="lucknow">Lucknow Central Market</option>
              <option value="indore">Indore Grain Terminal</option>
            </select>
          </div>
        </div>

        <!-- Table -->
        <table class="market-full-table">
          <thead>
            <tr>
              <th>Commodity</th>
              <th>Current Rate</th>
              <th>Unit</th>
              <th>24h Change</th>
              <th>Market Trend</th>
            </tr>
          </thead>
          <tbody id="market-table-body">
            ${priceRows}
          </tbody>
        </table>
      </div>

    </div>`;
}

export function init(container) {
  const searchInput = qs('#market-search-input', container);
  const rows = container.querySelectorAll('#market-table-body tr');

  if (searchInput) {
    on(searchInput, 'input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      rows.forEach((row) => {
        const crop = row.getAttribute('data-crop') || '';
        row.style.display = crop.includes(q) ? '' : 'none';
      });
    });
  }
}
