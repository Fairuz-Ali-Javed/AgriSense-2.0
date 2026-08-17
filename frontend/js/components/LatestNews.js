/**
 * AgriSense — LatestNews Component
 *
 * Renders news articles with thumbnails in a compact list.
 * Data is passed in as an argument — no service imports.
 *
 * @module LatestNews
 */

/* ── Private Render Helpers ──────────────────────────────── */

/**
 * @param {import('../data/news.js').NewsItem} item
 * @returns {string}
 */
function renderNewsItem(item) {
  return `
    <a class="latest-news-item" href="${item.url || '#'}" target="_blank" rel="noopener">
      <img
        class="latest-news-thumb"
        src="${item.image}"
        alt="${item.title}"
        loading="lazy"
      />
      <div class="latest-news-body">
        <h3 class="latest-news-headline">${item.title}</h3>
        <p class="latest-news-excerpt">${item.excerpt}</p>
        <span class="latest-news-date">${item.date}</span>
      </div>
    </a>`;
}

/* ── Public: render ──────────────────────────────────────── */

/**
 * @param {import('../data/news.js').NewsItem[]} data
 * @returns {string}
 */
export function render(data) {
  return `
    <div class="card latest-news" id="latest-news">
      <div class="latest-news-header">
        <h2 class="latest-news-title">
          <i data-lucide="newspaper"></i>
          Latest News &amp; Schemes
        </h2>
        <a href="#news-schemes" class="latest-news-viewall">View All</a>
      </div>
      <div class="latest-news-list">
        ${data.map(renderNewsItem).join('')}
      </div>
    </div>`;
}

/* ── Public: init ────────────────────────────────────────── */

/**
 * No interactive events needed for this component.
 * @param {HTMLElement} _container
 */
export function init(_container) {
  // Static display — no event listeners required.
}
