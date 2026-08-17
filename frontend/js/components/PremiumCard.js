/**
 * AgriSense — PremiumCard Component
 *
 * Right-rail premium upsell card with crown icon and CTA.
 * Static content — no data dependency.
 *
 * @module PremiumCard
 */

/* ── Public: render ──────────────────────────────────────── */

/**
 * @returns {string}
 */
export function render() {
  return `
    <div class="card premium-card" id="premium-card">
      <div class="premium-card-icon">
        <i data-lucide="crown"></i>
      </div>
      <h2 class="premium-card-title">Go Premium</h2>
      <p class="premium-card-desc">
        Unlock advanced insights, detailed reports and priority support.
      </p>
      <button class="premium-card-btn" type="button">
        Upgrade Now
      </button>
    </div>`;
}

/* ── Public: init ────────────────────────────────────────── */

/**
 * @param {HTMLElement} _container
 */
export function init(_container) {
  // Future: wire upgrade flow / payment modal.
}
