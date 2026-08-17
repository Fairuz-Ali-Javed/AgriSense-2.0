/**
 * AgriSense — Sidebar Component
 *
 * Responsibilities:
 *  - Renders the sidebar logo and navigation list.
 *  - Works seamlessly with the SPA hash router and multilingual system.
 *  (Promo card removed permanently per user instruction).
 */

import { on } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export function render() {
  const primaryNav = [
    { id: 'dashboard',         label: t('navDashboard'), icon: 'layout-dashboard', active: true },
    { id: 'disease-detection', label: t('navDisease'),   icon: 'shield-alert' },
    { id: 'market-prices',     label: t('navMarket'),    icon: 'bar-chart-2' },
    { id: 'news-schemes',      label: t('navNews'),      icon: 'newspaper' },
    { id: 'ai-chatbot',        label: t('navChatbot'),   icon: 'bot' },
    { id: 'my-sensors',        label: t('navSensors'),   icon: 'radio' },
  ];

  const secondaryNav = [
    { id: 'profile',           label: t('navProfile'),   icon: 'user' },
    { id: 'settings',          label: t('navSettings'),  icon: 'settings' },
    { id: 'logout',            label: t('navLogout'),    icon: 'log-out' },
  ];

  const renderList = (items) => items.map((item) => {
    const isActive = item.active === true;
    return `
      <li>
        <a
          href="#${item.id}"
          class="sidebar-nav-item${isActive ? ' sidebar-nav-item--active' : ''}"
          data-nav-id="${item.id}"
          aria-current="${isActive ? 'page' : 'false'}"
        >
          <span class="sidebar-nav-icon" aria-hidden="true">
            <i data-lucide="${item.icon}"></i>
          </span>
          <span class="sidebar-nav-label">${item.label}</span>
        </a>
      </li>`;
  }).join('');

  return `
    <div class="sidebar-inner">

      <!-- Logo -->
      <a href="#dashboard" class="sidebar-logo" aria-label="AgriSense — go to dashboard">
        <span class="sidebar-logo-icon" aria-hidden="true">
          <i data-lucide="leaf"></i>
        </span>
        <span class="sidebar-logo-text">AGRISENSE</span>
      </a>

      <!-- Main Navigation -->
      <nav class="sidebar-nav" aria-label="Main navigation">
        <ul class="sidebar-nav-list" role="list">
          ${renderList(primaryNav)}
        </ul>

        <div class="sidebar-nav-divider" role="separator" aria-hidden="true"></div>

        <ul class="sidebar-nav-list sidebar-nav-list--bottom" role="list">
          ${renderList(secondaryNav)}
        </ul>
      </nav>

    </div>`;
}

export function init(container) {
  const navLinks = container.querySelectorAll('.sidebar-nav-item');
  const appShell = document.getElementById('app-shell');

  navLinks.forEach((link) => {
    on(link, 'click', () => {
      if (appShell && appShell.classList.contains('app-shell--sidebar-open')) {
        appShell.classList.remove('app-shell--sidebar-open');
      }
    });
  });
}
