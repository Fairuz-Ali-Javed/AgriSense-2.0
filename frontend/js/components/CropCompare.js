/**
 * AgriSense — CropCompare Component
 *
 * "Want to Grow a Different Crop?" section.
 * Interactive dropdown / accordion section comparing current soil vs required values.
 *
 * API:
 *   render(data)    → HTML string
 *   init(container) → Attaches accordion toggle, dropdown change & analyze handlers
 */

import { on, qs, setHTML } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

/* ── Comparison Logic ────────────────────────────────────── */

function compareMetric(currentValue, requirement) {
  const val = parseFloat(currentValue);
  if (isNaN(val)) return { status: 'N/A', statusClass: 'optimal', action: '—', icon: 'check' };

  if (val < requirement.min) {
    const param = requirement.label.split(' ')[0];
    let action = `Add ${param.toLowerCase()} fertilizer`;
    if (param === 'pH') action = 'Add gypsum or organic matter';
    else if (param === 'Moisture') action = 'Increase irrigation slightly';
    else if (param === 'Nitrogen') action = 'Add Urea or Nitrogen fertilizer';
    else if (param === 'Phosphorus') action = 'Add DAP / SSP fertilizer';
    else if (param === 'Organic') action = 'Add compost / FYM';

    return {
      status: 'Low',
      statusClass: 'low',
      action,
      icon: 'arrow-up-circle',
    };
  }
  if (val > requirement.max && requirement.max < 900) {
    const param = requirement.label.split(' ')[0];
    let action = `Reduce ${param.toLowerCase()} level`;
    if (param === 'pH') action = 'Add gypsum or organic matter';
    else if (param === 'EC') action = 'Improve drainage';
    else if (param === 'Soil') action = 'Provide shade / cooling';

    return {
      status: 'Slightly High',
      statusClass: 'high',
      action,
      icon: 'alert-circle',
    };
  }
  return {
    status: 'Optimal',
    statusClass: 'optimal',
    action: 'Good! Maintain current level',
    icon: 'check-circle-2',
  };
}

function runComparison(soilMetrics, cropProfile) {
  const PARAM_ORDER = ['ph', 'moisture', 'nitrogen', 'phosphorus', 'potassium', 'organicMatter', 'ec', 'soilTemp'];
  const rows = [];
  let optimalCount = 0;

  for (const key of PARAM_ORDER) {
    const req = cropProfile.requirements[key];
    const soil = soilMetrics[key];
    if (!req || !soil) continue;

    const { status, statusClass, action, icon } = compareMetric(soil.value, req);
    if (statusClass === 'optimal') optimalCount++;

    rows.push({
      label: req.label,
      current: `${soil.value}${soil.unit ? ' ' + soil.unit : ''}`,
      required: req.range,
      status,
      statusClass,
      action,
      icon,
    });
  }

  const total = rows.length;
  const suitability = optimalCount === total ? 'optimal' :
                      optimalCount >= total * 0.35 ? 'partial' : 'poor';
  const suitLabel = suitability === 'optimal' ? t('fullySuitable') :
                    suitability === 'partial' ? t('notFullySuitable') : t('poorSuitability');
  const note = suitability === 'optimal'
    ? `${t('soilMeetsReq')} ${cropProfile.name}.`
    : `${t('soilDoesNotMeetReq')} ${cropProfile.name}.`;

  return { rows, suitability, suitLabel, note, cropName: cropProfile.name };
}

/* ── Render Helpers ──────────────────────────────────────── */

function renderTableRow(row) {
  return `
    <tr>
      <td class="crop-compare-td-label">${row.label}</td>
      <td class="crop-compare-td-val">${row.current}</td>
      <td class="crop-compare-td-req">${row.required}</td>
      <td>
        <span class="crop-compare-status crop-compare-status--${row.statusClass}">
          <span class="crop-compare-status-dot crop-compare-status-dot--${row.statusClass}"></span>
          ${row.status}
        </span>
      </td>
      <td class="crop-compare-action">
        <span class="crop-compare-action-icon crop-compare-action-icon--${row.statusClass}">
          <i data-lucide="${row.icon}"></i>
        </span>
        ${row.action}
      </td>
    </tr>`;
}

function renderResults(comparison) {
  return `
    <table class="crop-compare-table">
      <thead>
        <tr>
          <th>${t('soilContentTh')}</th>
          <th>${t('yourSoilTh')}</th>
          <th>${t('requiredForTh')} (${comparison.cropName})</th>
          <th>${t('statusTh')}</th>
          <th>${t('actionTh')}</th>
        </tr>
      </thead>
      <tbody>
        ${comparison.rows.map(renderTableRow).join('')}
      </tbody>
    </table>`;
}

/* ── Public: render ──────────────────────────────────────── */

/**
 * @param {{
 *   soilMetrics: Object,
 *   cropRequirements: Object,
 *   cropList: string[],
 *   defaultCrop: string,
 * }} data
 * @returns {string}
 */
export function render(data) {
  const options = data.cropList.map(key => {
    const profile = data.cropRequirements[key];
    const selected = key === data.defaultCrop ? ' selected' : '';
    return `<option value="${key}"${selected}>${profile.name}</option>`;
  }).join('');

  return `
    <div class="card crop-compare crop-compare--open" id="crop-compare">
      <!-- Accordion Header Button -->
      <div class="crop-compare-accordion-header" id="crop-compare-toggle" role="button" tabindex="0" aria-expanded="true" aria-controls="crop-compare-body">
        <div class="crop-compare-header-left">
          <h2 class="crop-compare-title">
            <span>${t('wantDifferentCrop')}</span>
            <span class="crop-compare-chevron" aria-hidden="true">
              <i data-lucide="chevron-down"></i>
            </span>
          </h2>
          <p class="crop-compare-desc">
            ${t('wantDifferentDesc')}
          </p>
        </div>

        <div class="crop-compare-header-right">
          <div class="crop-compare-top-actions">
            <span class="crop-compare-badge" id="crop-compare-badge">${t('notFullySuitable')}</span>
            <a href="#crop-compare" class="crop-compare-view-btn" onclick="event.stopPropagation()">
              ${t('viewFullComp')}
              <i data-lucide="arrow-right"></i>
            </a>
          </div>
          <p class="crop-compare-note" id="crop-compare-note">
            ${t('soilDoesNotMeetReq')}
          </p>
        </div>
      </div>

      <!-- Collapsible Body -->
      <div class="crop-compare-body" id="crop-compare-body">
        <!-- Control row -->
        <div class="crop-compare-controls">
          <span class="crop-compare-label">${t('selectCropToGrow')}</span>
          <div class="crop-compare-select-wrap">
            <select class="crop-compare-select" id="crop-compare-select" aria-label="${t('selectCropToGrow')}">
              ${options}
            </select>
          </div>
          <button class="crop-compare-analyze-btn" id="crop-compare-analyze" type="button">
            ${t('analyze')}
          </button>
        </div>

        <!-- Table area -->
        <div class="crop-compare-results" id="crop-compare-results">
          <!-- Injected during init -->
        </div>
      </div>
    </div>`;
}

/* ── Public: init ────────────────────────────────────────── */

let _data = null;

export function init(container) {
  if (!_data) return;

  const card       = qs('#crop-compare', container) || container;
  const toggleBtn  = qs('#crop-compare-toggle', container);
  const select     = qs('#crop-compare-select', container);
  const analyzeBtn = qs('#crop-compare-analyze', container);
  const resultsDiv = qs('#crop-compare-results', container);
  const badgeEl    = qs('#crop-compare-badge', container);
  const noteEl     = qs('#crop-compare-note', container);

  // Accordion Toggle
  if (toggleBtn) {
    const handleToggle = (e) => {
      // Don't toggle if clicking inside a button or link
      if (e.target.closest('a') || e.target.closest('button') || e.target.closest('select')) return;
      const isOpen = card.classList.contains('crop-compare--open');
      card.classList.toggle('crop-compare--open', !isOpen);
      toggleBtn.setAttribute('aria-expanded', String(!isOpen));
      if (typeof lucide !== 'undefined') lucide.createIcons();
    };

    on(toggleBtn, 'click', handleToggle);
    on(toggleBtn, 'keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleToggle(e);
      }
    });
  }

  function analyze() {
    if (!select || !resultsDiv) return;
    const cropKey = select.value;
    const profile = _data.cropRequirements[cropKey];
    if (!profile) return;

    const comparison = runComparison(_data.soilMetrics, profile);
    setHTML(resultsDiv, renderResults(comparison));

    if (badgeEl) {
      badgeEl.textContent = comparison.suitLabel;
      badgeEl.className = `crop-compare-badge crop-compare-badge--${comparison.suitability}`;
    }

    if (noteEl) {
      noteEl.textContent = comparison.note;
    }

    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  // Initial render
  analyze();

  if (analyzeBtn) on(analyzeBtn, 'click', analyze);
  if (select)     on(select, 'change', analyze);
}

export function setData(data) {
  _data = data;
}
