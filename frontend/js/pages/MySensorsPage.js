/**
 * AgriSense — My Sensors Page
 *
 * IoT telemetry dashboard: battery levels, signal health, live plot readings, and device pairing.
 */

import { fetchUserSensors } from '../services/sensorService.js';
import { on, qs, setHTML } from '../utils/dom.js';

let _sensorsList = [];

function renderSensorCard(s) {
  const isOnline = s.status === 'online';
  const isWarn   = s.status === 'warning';
  const statusClass = isOnline ? 'success' : isWarn ? 'warning' : 'danger';
  const statusText  = isOnline ? 'Connected' : isWarn ? 'Low Battery' : 'Offline';

  return `
    <div class="card sensor-device-card" data-sensor-id="${s.id}">
      <div class="sensor-device-header">
        <div class="sensor-device-avatar">
          <i data-lucide="radio"></i>
        </div>
        <div class="sensor-device-titles">
          <h3 class="sensor-device-name">${s.name}</h3>
          <span class="sensor-device-id">${s.id} • ${s.location}</span>
        </div>
        <span class="badge badge--${statusClass}">
          <span class="sensor-status-dot sensor-status-dot--${statusClass}"></span>
          ${statusText}
        </span>
      </div>

      <!-- Live Telemetry Row -->
      <div class="sensor-metrics-mini-grid">
        <div class="sensor-mini-metric">
          <span class="sensor-mini-lbl">Moisture</span>
          <span class="sensor-mini-val">${s.moisture || '--'}%</span>
        </div>
        <div class="sensor-mini-metric">
          <span class="sensor-mini-lbl">Soil Temp</span>
          <span class="sensor-mini-val">${s.temp || '--'}°C</span>
        </div>
        <div class="sensor-mini-metric">
          <span class="sensor-mini-lbl">pH Level</span>
          <span class="sensor-mini-val">${s.ph || '--'}</span>
        </div>
        <div class="sensor-mini-metric">
          <span class="sensor-mini-lbl">Battery</span>
          <span class="sensor-mini-val">${s.battery}%</span>
        </div>
      </div>

      <!-- Card Footer -->
      <div class="sensor-device-footer">
        <span class="sensor-sync-time">Last Synced: ${s.lastSync || 'Just now'}</span>
        <button type="button" class="sensor-sync-btn" title="Sync now">
          <i data-lucide="refresh-cw"></i>
          Sync
        </button>
      </div>
    </div>
  `;
}

export async function render() {
  if (_sensorsList.length === 0) {
    _sensorsList = await fetchUserSensors();
  }

  const sensorCards = _sensorsList.map(renderSensorCard).join('');
  const activeCount = _sensorsList.filter(s => s.status === 'online').length;

  return `
    <div class="sensors-page" id="sensors-page">

      <!-- Header -->
      <div class="card sensors-header-card">
        <div class="sensors-header-left">
          <span class="sensors-badge">
            <i data-lucide="radio"></i>
            IoT Telemetry Hub
          </span>
          <h1 class="sensors-page-title">My Farm Sensors</h1>
          <p class="sensors-page-desc">Monitor hardware health, wireless soil probes, transmission signal strength, and telemetry sync across your farm plots.</p>
        </div>
        <div class="sensors-header-right">
          <button type="button" class="btn btn--primary sensors-add-btn" id="sensors-add-btn">
            <i data-lucide="plus"></i>
            Pair New Sensor
          </button>
        </div>
      </div>

      <!-- Overview Stats -->
      <div class="sensors-summary-grid">
        <div class="card sensor-stat-box">
          <span class="sensor-stat-lbl">Active Probes</span>
          <div class="sensor-stat-num text-success" id="sensors-active-count">${activeCount} / ${_sensorsList.length}</div>
          <span class="sensor-stat-sub">Telemetry sync operational</span>
        </div>
        <div class="card sensor-stat-box">
          <span class="sensor-stat-lbl">Average Farm Moisture</span>
          <div class="sensor-stat-num">24.3%</div>
          <span class="sensor-stat-sub">Optimal for Wheat</span>
        </div>
        <div class="card sensor-stat-box">
          <span class="sensor-stat-lbl">Telemetry Gateway</span>
          <div class="sensor-stat-num text-brand">LoRaWAN 4G</div>
          <span class="sensor-stat-sub">Signal: 98% Strong</span>
        </div>
        <div class="card sensor-stat-box">
          <span class="sensor-stat-lbl">Hardware Alerts</span>
          <div class="sensor-stat-num text-warning">1 Warning</div>
          <span class="sensor-stat-sub">Greenhouse Probe battery low</span>
        </div>
      </div>

      <!-- Device Grid -->
      <div class="sensors-grid" id="sensors-grid-mount">
        ${sensorCards}
      </div>

      <!-- Modal: Pair New Sensor -->
      <div class="sensor-modal-backdrop" id="sensor-pair-modal" style="display:none;">
        <div class="sensor-modal-card">
          <div class="sensor-modal-header">
            <h3 class="sensor-modal-title">
              <i data-lucide="radio"></i>
              Pair New Soil Telemetry Sensor
            </h3>
            <button type="button" class="sensor-modal-close" id="sensor-modal-close-btn" aria-label="Close">
              <i data-lucide="x"></i>
            </button>
          </div>

          <form id="sensor-pair-form" class="sensor-pair-form">
            <div class="sensor-form-group">
              <label for="sensor-id-in">Sensor Serial Number (Probe ID)</label>
              <input type="text" id="sensor-id-in" placeholder="e.g. SN-EF99G5" required class="sensor-form-input">
            </div>
            <div class="sensor-form-group">
              <label for="sensor-name-in">Sensor Name</label>
              <input type="text" id="sensor-name-in" placeholder="e.g. South Polyhouse Probe" required class="sensor-form-input">
            </div>
            <div class="sensor-form-group">
              <label for="sensor-loc-in">Plot Location</label>
              <input type="text" id="sensor-loc-in" placeholder="e.g. Plot 4, South Farm" required class="sensor-form-input">
            </div>

            <div class="sensor-modal-actions">
              <button type="button" class="btn btn--outline" id="sensor-modal-cancel">Cancel</button>
              <button type="submit" class="btn btn--primary" id="sensor-modal-submit">Register &amp; Connect Probe</button>
            </div>
          </form>
        </div>
      </div>

    </div>`;
}

export function init(container) {
  const addBtn     = qs('#sensors-add-btn', container);
  const modal      = qs('#sensor-pair-modal', container);
  const closeBtn   = qs('#sensor-modal-close-btn', container);
  const cancelBtn  = qs('#sensor-modal-cancel', container);
  const pairForm   = qs('#sensor-pair-form', container);
  const gridMount  = qs('#sensors-grid-mount', container);
  const countEl    = qs('#sensors-active-count', container);

  function openModal() {
    if (modal) modal.style.display = 'flex';
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function closeModal() {
    if (modal) modal.style.display = 'none';
  }

  if (addBtn) on(addBtn, 'click', openModal);
  if (closeBtn) on(closeBtn, 'click', closeModal);
  if (cancelBtn) on(cancelBtn, 'click', closeModal);

  if (modal) {
    on(modal, 'click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  if (pairForm && gridMount) {
    on(pairForm, 'submit', (e) => {
      e.preventDefault();
      const id = qs('#sensor-id-in', container)?.value.toUpperCase().trim();
      const name = qs('#sensor-name-in', container)?.value.trim();
      const location = qs('#sensor-loc-in', container)?.value.trim();

      const newSensor = {
        id,
        name,
        location,
        crop: 'Wheat / Mustard',
        status: 'online',
        battery: 100,
        lastSync: 'Just now',
        moisture: 26,
        temp: 27,
        ph: 6.7,
      };

      _sensorsList.unshift(newSensor);
      setHTML(gridMount, _sensorsList.map(renderSensorCard).join(''));

      const activeCount = _sensorsList.filter(s => s.status === 'online').length;
      if (countEl) countEl.textContent = `${activeCount} / ${_sensorsList.length}`;

      closeModal();
      pairForm.reset();
      initSyncButtons(container);
      if (typeof lucide !== 'undefined') lucide.createIcons();
    });
  }

  initSyncButtons(container);
}

function initSyncButtons(container) {
  const syncBtns = container.querySelectorAll('.sensor-sync-btn');
  syncBtns.forEach((btn) => {
    on(btn, 'click', (e) => {
      e.stopPropagation();
      btn.innerHTML = '<i data-lucide="loader" class="spin"></i> Syncing...';
      if (typeof lucide !== 'undefined') lucide.createIcons();

      setTimeout(() => {
        btn.innerHTML = '<i data-lucide="check"></i> Synced';
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }, 600);
    });
  });
}
