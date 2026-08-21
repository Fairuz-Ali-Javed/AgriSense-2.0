
import { on, toggleTheme, getTheme, setAriaBoolean, qs } from '../utils/dom.js';
import { getLang, setLang, t } from '../utils/i18n.js';

export function render(data = {}) {
  const defaultUser = { name: 'Divyansh Saini', role: t('farmerRole') };
  const user = (data && data.user && data.user.name) ? data.user : defaultUser;
  const notifCount = data.notifCount ?? 3;
  const userName = user.name || 'Divyansh Saini';
  const userRole = user.role || t('farmerRole');

  const initials = userName
    .trim()
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0] ? n[0].toUpperCase() : '')
    .join('') || 'DS';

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

        <!-- Notification bell wrapper -->
        <div class="topnav-notif-wrap" id="topnav-notif-wrap">
          <button
            class="topnav-icon-btn topnav-notif-btn"
            id="topnav-notif-btn"
            aria-label="${notifCount} unread notifications"
            title="Notifications"
          >
            <i data-lucide="bell" aria-hidden="true"></i>
            ${notifCount > 0
              ? `<span class="topnav-badge" id="topnav-notif-badge" aria-hidden="true">${notifCount}</span>`
              : ''}
          </button>

          <!-- Notification Dropdown -->
          <div class="topnav-notif-dropdown" id="topnav-notif-dropdown" style="display: none;">
            <div class="topnav-notif-header">
              <h4 class="topnav-notif-title">
                <i data-lucide="bell" style="width: 14px; height: 14px;"></i> Farm Alerts &amp; Advisories
              </h4>
              <button type="button" class="topnav-notif-clear" id="topnav-notif-clear-btn">Mark all read</button>
            </div>
            <div class="topnav-notif-list" id="topnav-notif-list">
              <div class="topnav-notif-item">
                <div class="topnav-notif-icon topnav-notif-icon--alert">
                  <i data-lucide="alert-triangle"></i>
                </div>
                <div class="topnav-notif-content">
                  <span class="topnav-notif-item-title">High Soil Moisture Warning</span>
                  <span class="topnav-notif-item-text">Sensor Probe SN-CZ56D1 detected 88% moisture in Greenhouse 1. Pause irrigation.</span>
                  <span class="topnav-notif-item-time">10 mins ago</span>
                </div>
              </div>

              <div class="topnav-notif-item">
                <div class="topnav-notif-icon topnav-notif-icon--weather">
                  <i data-lucide="cloud-rain"></i>
                </div>
                <div class="topnav-notif-content">
                  <span class="topnav-notif-item-title">IMD Weather Advisory</span>
                  <span class="topnav-notif-item-text">Light rain expected in Kanpur district around 5:00 PM. High pesticide spray suitability.</span>
                  <span class="topnav-notif-item-time">1 hour ago</span>
                </div>
              </div>

              <div class="topnav-notif-item">
                <div class="topnav-notif-icon topnav-notif-icon--market">
                  <i data-lucide="trending-up"></i>
                </div>
                <div class="topnav-notif-content">
                  <span class="topnav-notif-item-title">Wheat Mandi Price Spike</span>
                  <span class="topnav-notif-item-text">Wheat rates increased by +2.5% at Kanpur APMC (Current: ₹2,125 / Qtl).</span>
                  <span class="topnav-notif-item-time">3 hours ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>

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

  const langSelect = qs('#topnav-lang-select', container);
  if (langSelect) {
    on(langSelect, 'change', (e) => {
      const selected = e.target.value;
      setLang(selected);
    });
  }

  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    on(themeBtn, 'click', () => {
      const next = toggleTheme();
      const label = next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    });
  }

  const notifBtn = qs('#topnav-notif-btn', container) || document.getElementById('topnav-notif-btn');
  const notifDropdown = qs('#topnav-notif-dropdown', container) || document.getElementById('topnav-notif-dropdown');
  const notifClearBtn = qs('#topnav-notif-clear-btn', container) || document.getElementById('topnav-notif-clear-btn');
  const notifBadge = qs('#topnav-notif-badge', container) || document.getElementById('topnav-notif-badge');

  if (notifBtn && notifDropdown) {
    on(notifBtn, 'click', (e) => {
      e.stopPropagation();
      const isHidden = notifDropdown.style.display === 'none';
      notifDropdown.style.display = isHidden ? 'block' : 'none';
      if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
    });

    document.addEventListener('click', (e) => {
      const wrap = container.querySelector('#topnav-notif-wrap');
      if (wrap && !wrap.contains(e.target)) {
        notifDropdown.style.display = 'none';
      }
    });
  }

  if (notifClearBtn) {
    on(notifClearBtn, 'click', () => {
      if (notifBadge) notifBadge.style.display = 'none';
      if (notifClearBtn) notifClearBtn.textContent = 'All read ✓';
    });
  }

  const menuBtn = qs('#topnav-menu-btn', container) || document.getElementById('topnav-menu-btn');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const appShell = document.getElementById('app-shell');

  function toggleSidebar() {
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      const isOpen = sidebar?.classList.contains('sidebar--mobile-open');
      if (isOpen) {
        sidebar?.classList.remove('sidebar--mobile-open');
        backdrop?.classList.remove('sidebar-backdrop--visible');
        setAriaBoolean(menuBtn, 'aria-expanded', false);
      } else {
        sidebar?.classList.add('sidebar--mobile-open');
        backdrop?.classList.add('sidebar-backdrop--visible');
        setAriaBoolean(menuBtn, 'aria-expanded', true);
      }
    } else {
      const isCollapsed = sidebar?.classList.contains('sidebar--collapsed');
      if (isCollapsed) {
        sidebar?.classList.remove('sidebar--collapsed');
        appShell?.classList.remove('app-shell--sidebar-collapsed');
        setAriaBoolean(menuBtn, 'aria-expanded', true);
        localStorage.setItem('agrisense_sidebar_collapsed', 'false');
      } else {
        sidebar?.classList.add('sidebar--collapsed');
        appShell?.classList.add('app-shell--sidebar-collapsed');
        setAriaBoolean(menuBtn, 'aria-expanded', false);
        localStorage.setItem('agrisense_sidebar_collapsed', 'true');
      }
    }
  }

  if (menuBtn) {
    on(menuBtn, 'click', toggleSidebar);
  }

  if (backdrop) {
    on(backdrop, 'click', () => {
      sidebar?.classList.remove('sidebar--mobile-open');
      backdrop?.classList.remove('sidebar-backdrop--visible');
      setAriaBoolean(menuBtn, 'aria-expanded', false);
    });
  }

  const searchInput = qs('#topnav-search-input', container);
  const searchContainer = container.querySelector('.topnav-search');

  const SEARCH_INDEX = [
    { title: 'Wheat Recommendation', desc: 'NPK 90-42-200, pH 6.8 suitability', category: 'Crop AI', hash: '#crop-recommendation', icon: 'sprout' },
    { title: 'Rice (Paddy) Advisory', desc: 'Moisture 34%, standing water protocol', category: 'Crop AI', hash: '#crop-recommendation', icon: 'sprout' },
    { title: 'Maize Cultivation', desc: 'Ideal for medium nitrogen boost', category: 'Crop AI', hash: '#crop-recommendation', icon: 'sprout' },
    { title: 'Tomato / Vegetable Guide', desc: 'NPK 85-45-220, drip irrigation', category: 'Crop AI', hash: '#crop-recommendation', icon: 'sprout' },
    { title: 'Crop Compare Tool', desc: 'Side-by-side comparison of 2 crops', category: 'Crop AI', hash: '#crop-compare', icon: 'columns-3' },
    { title: 'Sensor SN-AX12B7', desc: 'North Field Sensor (Wheat) • Online', category: 'Sensors', hash: '#my-sensors', icon: 'radio' },
    { title: 'Sensor SN-BY34C9', desc: 'South Orchard Sensor (Rice) • Online', category: 'Sensors', hash: '#my-sensors', icon: 'radio' },
    { title: 'Sensor SN-CZ56D1', desc: 'Greenhouse Sensor #1 • Warning', category: 'Sensors', hash: '#my-sensors', icon: 'radio' },
    { title: 'AI Plant Disease Scan', desc: 'Upload leaf photo for vision diagnosis', category: 'Disease', hash: '#disease-detection', icon: 'shield-alert' },
    { title: 'Yellow Rust Diagnostic', desc: 'Wheat stripe rust treatment & spray', category: 'Disease', hash: '#disease-detection', icon: 'shield-alert' },
    { title: 'Late Blight Protection', desc: 'Potato Phytophthora spray guide', category: 'Disease', hash: '#disease-detection', icon: 'shield-alert' },
    { title: 'PM-KISAN Scheme', desc: '₹6,000/yr direct income transfer', category: 'Schemes', hash: '#news-schemes', icon: 'newspaper' },
    { title: 'PMFBY Crop Insurance', desc: 'Kharif & Rabi low premium safety', category: 'Schemes', hash: '#news-schemes', icon: 'newspaper' },
    { title: 'PM-KUSUM Solar Pump', desc: 'Up to 90% solar pump subsidy', category: 'Schemes', hash: '#news-schemes', icon: 'sun' },
    { title: 'e-NAM Mandi Portal', desc: 'Pan-India electronic APMC bidding', category: 'Market', hash: '#market-prices', icon: 'trending-up' },
    { title: 'Wheat Mandi Price', desc: '₹2,125 / Quintal (+2.5%)', category: 'Market', hash: '#market-prices', icon: 'trending-up' },
    { title: 'Gram (Chickpea) Price', desc: '₹5,240 / Quintal (+3.1%)', category: 'Market', hash: '#market-prices', icon: 'trending-up' },
    { title: 'Weather Advisory', desc: 'Doppler station 7-day forecast', category: 'Weather', hash: '#weather', icon: 'cloud-sun' },
    { title: 'Farmer Profile & Settings', desc: 'Divyansh Saini • Kanpur Nagar', category: 'Account', hash: '#profile', icon: 'user' }
  ];

  if (searchInput && searchContainer) {
    let resultsOverlay = searchContainer.querySelector('.topnav-search-results');
    if (!resultsOverlay) {
      resultsOverlay = document.createElement('div');
      resultsOverlay.className = 'topnav-search-results';
      resultsOverlay.style.display = 'none';
      searchContainer.appendChild(resultsOverlay);
    }

    function performSearch() {
      const q = searchInput.value.toLowerCase().trim();
      if (!q) {
        resultsOverlay.style.display = 'none';
        return;
      }

      const matches = SEARCH_INDEX.filter(item =>
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );

      if (matches.length === 0) {
        resultsOverlay.innerHTML = `
          <div style="padding: 12px; text-align: center; color: var(--color-text-muted); font-size: 13px;">
            No results found for "${q}"
          </div>`;
      } else {
        resultsOverlay.innerHTML = matches.map(m => `
          <a class="topnav-search-item" href="${m.hash}" data-hash="${m.hash}">
            <div class="topnav-search-item-icon">
              <i data-lucide="${m.icon || 'search'}"></i>
            </div>
            <div class="topnav-search-item-body">
              <span class="topnav-search-item-title">${m.title}</span>
              <span class="topnav-search-item-desc">${m.desc}</span>
            </div>
            <span class="topnav-search-item-badge">${m.category}</span>
          </a>
        `).join('');
      }

      resultsOverlay.style.display = 'block';
      if (typeof lucide !== 'undefined') lucide.createIcons();

      const items = resultsOverlay.querySelectorAll('.topnav-search-item');
      items.forEach(item => {
        item.addEventListener('click', (e) => {
          const hash = item.getAttribute('data-hash');
          if (hash) {
            window.location.hash = hash;
          }
          resultsOverlay.style.display = 'none';
          searchInput.value = '';
        });
      });
    }

    on(searchInput, 'input', performSearch);
    on(searchInput, 'focus', () => {
      if (searchInput.value.trim()) performSearch();
    });

    document.addEventListener('click', (e) => {
      if (!searchContainer.contains(e.target)) {
        resultsOverlay.style.display = 'none';
      }
    });

    on(searchInput, 'keydown', (e) => {
      if (e.key === 'Enter') {
        const firstItem = resultsOverlay.querySelector('.topnav-search-item');
        if (firstItem) {
          firstItem.click();
        }
      } else if (e.key === 'Escape') {
        resultsOverlay.style.display = 'none';
        searchInput.blur();
      }
    });
  }
}
