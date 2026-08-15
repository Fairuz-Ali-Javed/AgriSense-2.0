/**
 * AgriSense — Top Navigation Bar Component
 *
 * Responsibilities:
 *  - Renders search bar, vernacular language selector, theme toggle, notification bell, user profile.
 *  - Manages theme toggle (light ↔ dark).
 *  - Manages mobile sidebar open/close.
 *  - Manages multilingual language switching.
 */

import { on, toggleTheme, getTheme, setAriaBoolean, qs } from '../utils/dom.js';
import { getLang, setLang, t } from '../utils/i18n.js';

export function render(data = {}) {
  const {
    user = { name: 'Divyansh Saini', role: t('farmerRole') },
    notifCount = 3,
  } = data;

  const initials = user.name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

  const isDark = getTheme() === 'dark';
  const themeLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  const currentLang = getLang();

  return `
    <div class="topnav-inner">

      <!-- Hamburger — mobile sidebar trigger -->
      <button
        class="topnav-icon-btn topnav-menu-btn"
        id="topnav-menu-btn"
        aria-label="Open navigation menu"
        aria-expanded="false"
        aria-controls="sidebar"
        aria-haspopup="dialog"
      >
        <i data-lucide="menu" aria-hidden="true"></i>
      </button>

      <!-- Search -->
      <div class="topnav-search" role="search">
        <label for="topnav-search-input" class="sr-only">Search</label>
        <div class="topnav-search-inner">
          <span class="topnav-search-icon" aria-hidden="true">
            <i data-lucide="search"></i>
          </span>
          <input
            type="search"
            id="topnav-search-input"
            class="topnav-search-input"
            placeholder="${t('searchPlaceholder')}"
            autocomplete="off"
            spellcheck="false"
          >
        </div>
      </div>

      <!-- Action buttons -->
      <div class="topnav-actions" role="toolbar" aria-label="Top actions">

        <!-- Vernacular Language Selector -->
        <div class="topnav-lang-wrap">
          <select class="topnav-lang-select" id="topnav-lang-select" aria-label="Select Language">
            <option value="en" ${currentLang === 'en' ? 'selected' : ''}>🇬🇧 EN</option>
            <option value="hi" ${currentLang === 'hi' ? 'selected' : ''}>🇮🇳 हिन्दी (HI)</option>
            <option value="pa" ${currentLang === 'pa' ? 'selected' : ''}>🌾 ਪੰਜਾਬੀ (PA)</option>
            <option value="mr" ${currentLang === 'mr' ? 'selected' : ''}>🚩 मराठी (MR)</option>
          </select>
        </div>

        <!-- Theme toggle -->
        <button
          class="topnav-icon-btn topnav-theme-btn"
          id="theme-toggle-btn"
          aria-label="${themeLabel}"
          title="${themeLabel}"
        >
          <span class="theme-icon theme-icon--moon" aria-hidden="true">
            <i data-lucide="moon"></i>
          </span>
          <span class="theme-icon theme-icon--sun" aria-hidden="true">
            <i data-lucide="sun"></i>
          </span>
        </button>

        <!-- Notification bell -->
        <button
          class="topnav-icon-btn topnav-notif-btn"
          aria-label="${notifCount} unread notifications"
          title="Notifications"
        >
          <i data-lucide="bell" aria-hidden="true"></i>
          ${notifCount > 0
            ? `<span class="topnav-badge" aria-hidden="true">${notifCount}</span>`
            : ''}
        </button>

        <!-- User profile -->
        <a
          href="#profile"
          class="topnav-user-btn"
          id="topnav-user-btn"
          aria-label="User profile for ${user.name}"
        >
          <div class="topnav-avatar" aria-hidden="true">
            <span class="topnav-avatar-initials">${initials}</span>
          </div>
          <div class="topnav-user-info" aria-hidden="true">
            <span class="topnav-user-name">${user.name}</span>
            <span class="topnav-user-role">
              ${user.role}
              <i data-lucide="chevron-down"></i>
            </span>
          </div>
        </a>

      </div>
    </div>`;
}

export function init(container) {
  // ── Language selector ─────────────────────────────────────
  const langSelect = qs('#topnav-lang-select', container);
  if (langSelect) {
    on(langSelect, 'change', (e) => {
      const selected = e.target.value;
      setLang(selected);
    });
  }

  // ── Theme toggle ──────────────────────────────────────────
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    on(themeBtn, 'click', () => {
      const next = toggleTheme();
      const label = next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    });
  }

  // ── Mobile sidebar toggle ─────────────────────────────────
  const menuBtn = document.getElementById('topnav-menu-btn');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');

  function openSidebar() {
    sidebar?.classList.add('sidebar--mobile-open');
    backdrop?.classList.add('sidebar-backdrop--visible');
    setAriaBoolean(menuBtn, 'aria-expanded', true);
  }

  function closeSidebar() {
    sidebar?.classList.remove('sidebar--mobile-open');
    backdrop?.classList.remove('sidebar-backdrop--visible');
    setAriaBoolean(menuBtn, 'aria-expanded', false);
  }

  if (menuBtn) {
    on(menuBtn, 'click', () => {
      const isOpen = sidebar?.classList.contains('sidebar--mobile-open');
      isOpen ? closeSidebar() : openSidebar();
    });
  }

  if (backdrop) {
    on(backdrop, 'click', closeSidebar);
  }
}
