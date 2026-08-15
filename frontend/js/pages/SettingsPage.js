/**
 * AgriSense — Settings Page
 *
 * Theme customization, UI language selection, and IoT telemetry refresh intervals.
 */

import { on, qs } from '../utils/dom.js';

export function render() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';

  return `
    <div class="settings-page" id="settings-page">

      <div class="card settings-header-card">
        <span class="settings-badge">
          <i data-lucide="settings"></i>
          App Preferences
        </span>
        <h1 class="settings-page-title">Application Settings</h1>
        <p class="settings-page-desc">Customize your dashboard display mode, vernacular language, and sensor polling intervals.</p>
      </div>

      <div class="settings-grid">

        <!-- Theme Setting -->
        <div class="card settings-box">
          <div class="settings-box-header">
            <div class="settings-box-icon">
              <i data-lucide="moon"></i>
            </div>
            <div>
              <h3 class="settings-box-title">Display Theme</h3>
              <p class="settings-box-desc">Choose between high-contrast light mode and eye-friendly dark mode.</p>
            </div>
          </div>
          <div class="settings-theme-options">
            <button type="button" class="settings-theme-btn ${currentTheme === 'light' ? 'settings-theme-btn--active' : ''}" id="theme-set-light">
              <i data-lucide="sun"></i>
              Light Theme
            </button>
            <button type="button" class="settings-theme-btn ${currentTheme === 'dark' ? 'settings-theme-btn--active' : ''}" id="theme-set-dark">
              <i data-lucide="moon"></i>
              Dark Theme
            </button>
          </div>
        </div>

        <!-- Language Setting -->
        <div class="card settings-box">
          <div class="settings-box-header">
            <div class="settings-box-icon">
              <i data-lucide="globe"></i>
            </div>
            <div>
              <h3 class="settings-box-title">Vernacular Language</h3>
              <p class="settings-box-desc">Select preferred interface language for recommendations and mandi alerts.</p>
            </div>
          </div>
          <div class="settings-field">
            <select class="settings-select" id="settings-lang-select">
              <option value="en" selected>English (Default)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
              <option value="mr">मराठी (Marathi)</option>
            </select>
          </div>
        </div>

        <!-- Sync Frequency -->
        <div class="card settings-box">
          <div class="settings-box-header">
            <div class="settings-box-icon">
              <i data-lucide="refresh-cw"></i>
            </div>
            <div>
              <h3 class="settings-box-title">IoT Telemetry Interval</h3>
              <p class="settings-box-desc">Set wireless sensor background poll frequency.</p>
            </div>
          </div>
          <div class="settings-field">
            <select class="settings-select" id="settings-poll-select">
              <option value="5">Every 5 Minutes (Real-time)</option>
              <option value="15" selected>Every 15 Minutes (Recommended)</option>
              <option value="60">Every 1 Hour (Battery Saver)</option>
            </select>
          </div>
        </div>

        <!-- Data Export -->
        <div class="card settings-box">
          <div class="settings-box-header">
            <div class="settings-box-icon">
              <i data-lucide="download"></i>
            </div>
            <div>
              <h3 class="settings-box-title">Export Farm Records</h3>
              <p class="settings-box-desc">Download your historical NPK, moisture readings, and crop yields as CSV.</p>
            </div>
          </div>
          <button type="button" class="btn btn--outline settings-export-btn" id="settings-export-btn">
            <i data-lucide="file-spreadsheet"></i>
            Export Soil Telemetry (.CSV)
          </button>
        </div>

      </div>

    </div>`;
}

export function init(container) {
  const lightBtn = qs('#theme-set-light', container);
  const darkBtn  = qs('#theme-set-dark', container);
  const exportBtn = qs('#settings-export-btn', container);

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('agrisense_theme', theme);
    if (lightBtn) lightBtn.classList.toggle('settings-theme-btn--active', theme === 'light');
    if (darkBtn)  darkBtn.classList.toggle('settings-theme-btn--active', theme === 'dark');
  }

  if (lightBtn) on(lightBtn, 'click', () => setTheme('light'));
  if (darkBtn)  on(darkBtn, 'click', () => setTheme('dark'));

  if (exportBtn) {
    on(exportBtn, 'click', () => {
      const csvData = [
        ['Timestamp', 'Sensor_ID', 'pH', 'Moisture_%', 'Nitrogen_kg_ha', 'Phosphorus_kg_ha', 'Potassium_kg_ha', 'Organic_Matter_%', 'EC_dS_m', 'Soil_Temp_C'],
        ['2025-08-14 10:30:00', 'SN-AX12B7', '6.8', '23', '56', '32', '245', '2.1', '0.78', '28'],
        ['2025-08-14 10:15:00', 'SN-BY34C9', '6.2', '31', '64', '38', '210', '2.4', '0.65', '29'],
        ['2025-08-14 08:45:00', 'SN-CZ56D1', '7.1', '18', '42', '28', '190', '1.8', '0.92', '32'],
      ].map(e => e.join(',')).join('\n');

      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'agrisense_soil_telemetry.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      exportBtn.innerHTML = '<i data-lucide="check"></i> Downloaded (.CSV)';
      if (typeof lucide !== 'undefined') lucide.createIcons();
      setTimeout(() => {
        exportBtn.innerHTML = '<i data-lucide="file-spreadsheet"></i> Export Soil Telemetry (.CSV)';
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }, 2500);
    });
  }
}
