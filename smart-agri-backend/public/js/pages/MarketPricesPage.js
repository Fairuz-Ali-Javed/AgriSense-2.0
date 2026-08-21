
import { fetchCropPrices } from '../services/cropService.js';
import { on, qs, setHTML } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

const MANDI_OPTIONS = [
  { value: 'kanpur', label: 'Kanpur Mandi (UP)' },
  { value: 'lucknow', label: 'Lucknow Central Market' },
  { value: 'agra', label: 'Agra APMC Hub' },
  { value: 'varanasi', label: 'Varanasi APMC (UP)' },
  { value: 'meerut', label: 'Meerut Mandi (UP)' },
  { value: 'indore', label: 'Indore Grain Terminal' },
  { value: 'ludhiana', label: 'Ludhiana Grain Hub (Punjab)' },
];

export async function render(selectedMandi = 'kanpur') {
  const prices = await fetchCropPrices(selectedMandi);

  const sortedByChange = [...prices].sort((a, b) => b.change - a.change);
  const topGainer = sortedByChange[0] || { crop: 'Gram (Chickpea)', change: 3.1, price: 5240 };

  const sortedByPrice = [...prices].sort((a, b) => b.price - a.price);
  const highestVal = sortedByPrice[0] || { crop: 'Cotton', price: 6800 };

  const mostTraded = prices.find(p => p.crop.toLowerCase().includes('wheat')) || prices[0] || { crop: 'Wheat', price: 2125 };

  const bullishCount = prices.filter(p => p.trend === 'up').length;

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

  const mandiSelectOptions = MANDI_OPTIONS.map(m => `
    <option value="${m.value}" ${m.value === selectedMandi ? 'selected' : ''}>${m.label}</option>
  `).join('');

  return `
    <div class="market-page" id="market-page">

      <!-- Header -->
      <div class="card market-header-card">
        <div class="market-header-left">
          <span class="market-badge">
            <i data-lucide="bar-chart-2"></i>
            APMC Mandi Live Feed
          </span>
          <h1 class="market-page-title">${t('marketTitle')}</h1>
          <p class="market-page-desc">${t('marketDesc')}</p>
        </div>
        <div class="market-header-right">
          <div class="market-sync-pill">
            <span class="market-sync-dot"></span>
            <span>Live Mandi Stream • Updated Just Now</span>
          </div>
        </div>
      </div>

      <!-- Overview Metric Cards -->
      <div class="market-metrics-grid">
        <div class="card market-stat-card">
          <span class="market-stat-lbl">Top Gainer Today</span>
          <div class="market-stat-val text-success">${topGainer.crop}</div>
          <span class="market-stat-sub">▲ +${topGainer.change}% (₹${topGainer.price.toLocaleString('en-IN')}/Qtl)</span>
        </div>
        <div class="card market-stat-card">
          <span class="market-stat-lbl">Most Traded Crop</span>
          <div class="market-stat-val">${mostTraded.crop}</div>
          <span class="market-stat-sub">₹${mostTraded.price.toLocaleString('en-IN')}/Qtl • High Demand</span>
        </div>
        <div class="card market-stat-card">
          <span class="market-stat-lbl">Highest Value Crop</span>
          <div class="market-stat-val">${highestVal.crop}</div>
          <span class="market-stat-sub">₹${highestVal.price.toLocaleString('en-IN')}/Qtl</span>
        </div>
        <div class="card market-stat-card">
          <span class="market-stat-lbl">Mandi Market Sentiment</span>
          <div class="market-stat-val text-brand">${bullishCount >= Math.ceil(prices.length / 2) ? 'Favorable' : 'Moderate'}</div>
          <span class="market-stat-sub">${bullishCount} of ${prices.length} crops trading higher</span>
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
              ${mandiSelectOptions}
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
  if (!container) return;
  const searchInput = qs('#market-search-input', container);
  const mandiSelect = qs('#market-mandi-select', container);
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

  if (mandiSelect) {
    on(mandiSelect, 'change', async (e) => {
      const selected = e.target.value;
      const newPageHtml = await render(selected);
      const parent = container.parentElement;
      if (parent) {
        setHTML(container, newPageHtml);
        const innerPage = container.querySelector('#market-page');
        if (innerPage) {
          container.innerHTML = innerPage.outerHTML;
        }
        init(container);
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
    });
  }
}
