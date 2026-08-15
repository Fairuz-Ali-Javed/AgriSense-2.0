/**
 * AgriSense — WelcomeHero Component
 *
 * Full-width hero banner with clean agricultural gradient, user greeting,
 * and two stat pills (Active Sensor + Last Updated).
 * Image removed per design specification.
 */

import { t } from '../utils/i18n.js';

export function render(data = {}) {
  const {
    user        = { name: 'Divyansh' },
    sensor      = { id: 'SN-AX12B7' },
    lastUpdated = '14 Aug 2025, 10:30 AM',
  } = data;

  return `
    <section
      class="welcome-hero"
      id="welcome-hero-mount"
      aria-label="Dashboard welcome banner for ${user.name}"
    >
      <!-- Content -->
      <div class="welcome-hero-content">
        <h1 class="welcome-hero-title">${t('welcomeBack')}, ${user.name}! 👋</h1>
        <p class="welcome-hero-desc">
          ${t('heroDesc')}
        </p>

        <!-- Stat pills -->
        <div class="welcome-hero-stats" role="list" aria-label="Dashboard stats">

          <!-- Active Sensor -->
          <div class="welcome-hero-stat" role="listitem">
            <div class="welcome-hero-stat-icon" aria-hidden="true">
              <i data-lucide="wifi"></i>
            </div>
            <div class="welcome-hero-stat-info">
              <span class="welcome-hero-stat-label">${t('activeSensor')}</span>
              <span class="welcome-hero-stat-value" id="hero-active-sensor">${sensor.id}</span>
            </div>
          </div>

          <!-- Last Updated -->
          <div class="welcome-hero-stat" role="listitem">
            <div class="welcome-hero-stat-icon" aria-hidden="true">
              <i data-lucide="clock"></i>
            </div>
            <div class="welcome-hero-stat-info">
              <span class="welcome-hero-stat-label">${t('lastUpdated')}</span>
              <span class="welcome-hero-stat-value">${lastUpdated}</span>
            </div>
          </div>

        </div>
      </div>
    </section>`;
}

export function init(_container) {
  // Static display
}
