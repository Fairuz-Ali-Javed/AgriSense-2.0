/**
 * AgriSense — RecentActivity Component
 *
 * Renders a compact vertical activity feed.
 * Data is passed in as an argument — no service imports.
 *
 * @module RecentActivity
 */

/* ── Icon Variant Mapping ────────────────────────────────── */

const TYPE_VARIANT = {
  'sensor-sync':          'sensor',
  'crop-recommendation':  'crop',
  'soil-report':          'report',
};

/* ── Private Render Helpers ──────────────────────────────── */

/**
 * @param {import('../data/activity.js').ActivityItem} item
 * @returns {string}
 */
function renderItem(item) {
  const variant = TYPE_VARIANT[item.type] || 'crop';
  return `
    <div class="recent-activity-item">
      <div class="recent-activity-icon recent-activity-icon--${variant}">
        <i data-lucide="${item.icon}"></i>
      </div>
      <div class="recent-activity-text">
        <span class="recent-activity-label">${item.title}</span>
        <span class="recent-activity-time">${item.timestamp}</span>
      </div>
    </div>`;
}

/* ── Public: render ──────────────────────────────────────── */

/**
 * @param {import('../data/activity.js').ActivityItem[]} data
 * @returns {string}
 */
export function render(data) {
  return `
    <div class="card recent-activity" id="recent-activity">
      <div class="recent-activity-header">
        <h2 class="recent-activity-title">
          <i data-lucide="clock"></i>
          Recent Activity
        </h2>
      </div>
      <div class="recent-activity-list">
        ${data.map(renderItem).join('')}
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
