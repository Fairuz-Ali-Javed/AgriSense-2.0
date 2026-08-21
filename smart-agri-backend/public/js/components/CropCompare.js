
import { on, qs, setHTML } from '../utils/dom.js';
import { t } from '../utils/i18n.js';
import * as CropAdvisoryModal from './CropAdvisoryModal.js';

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
  const criticalCorrections = [];

  for (const key of PARAM_ORDER) {
    const req = cropProfile.requirements ? cropProfile.requirements[key] : null;
    const soil = soilMetrics ? soilMetrics[key] : null;
    if (!req || !soil) continue;

    const { status, statusClass, action, icon } = compareMetric(soil.value, req);
    if (statusClass === 'optimal') {
      optimalCount++;
    } else {
      criticalCorrections.push(`${req.label} (${soil.value}${soil.unit || ''} vs ideal ${req.range}): ${action}`);
    }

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

  const total = rows.length || 8;
  const matchScore = Math.round((optimalCount / total) * 100);
  const suitability = optimalCount >= 6 ? 'optimal' :
                      optimalCount >= 3 ? 'partial' : 'poor';
  const suitLabel = suitability === 'optimal' ? (t('fullySuitable') || 'Fully Suitable') :
                    suitability === 'partial' ? (t('notFullySuitable') || 'Partially Suitable') : (t('poorSuitability') || 'Low Suitability');
  const note = suitability === 'optimal'
    ? `${t('soilMeetsReq') || 'Soil meets requirements for'} ${cropProfile.name}.`
    : `${t('soilDoesNotMeetReq') || 'Soil requires adjustments for'} ${cropProfile.name}.`;

  const detailedAdvice = criticalCorrections.length === 0
    ? `✅ Excellent soil condition! All parameters are optimal for high-yield ${cropProfile.name} cultivation.`
    : `💡 Agronomic Action Plan: ${criticalCorrections.slice(0, 2).join(' • ')}`;

  return { rows, suitability, suitLabel, note, cropName: cropProfile.name, matchScore, optimalCount, totalCount: total, detailedAdvice };
}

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
  const isOptimal = comparison.suitability === 'optimal';
  const isPartial = comparison.suitability === 'partial';
  const icon = isOptimal ? 'check-circle-2' : isPartial ? 'alert-triangle' : 'alert-circle';
  const statusColorClass = isOptimal ? 'optimal' : isPartial ? 'high' : 'low';

  return `
    <div class="crop-compare-analysis-summary crop-compare-analysis-summary--${comparison.suitability}">
      <div class="crop-compare-summary-header">
        <div class="crop-compare-summary-title">
          <i data-lucide="${icon}"></i>
          <span>${comparison.cropName} Feasibility Analysis: <strong>${comparison.matchScore}% Match</strong> (${comparison.optimalCount}/${comparison.totalCount} Parameters Optimal)</span>
        </div>
        <span class="crop-compare-status crop-compare-status--${statusColorClass}">
          <span class="crop-compare-status-dot crop-compare-status-dot--${statusColorClass}"></span>
          ${comparison.suitLabel}
        </span>
      </div>
      <p class="crop-compare-summary-advice">${comparison.detailedAdvice}</p>
    </div>

    <table class="crop-compare-table">
      <thead>
        <tr>
          <th>${t('soilContentTh') || 'Soil Parameter'}</th>
          <th>${t('yourSoilTh') || 'Your Soil'}</th>
          <th>${t('requiredForTh') || 'Required For'} (${comparison.cropName})</th>
          <th>${t('statusTh') || 'Status'}</th>
          <th>${t('actionTh') || 'Action Required'}</th>
        </tr>
      </thead>
      <tbody>
        ${comparison.rows.map(renderTableRow).join('')}
      </tbody>
    </table>`;
}

export function render(data) {
  const options = (data.cropList || Object.keys(data.cropRequirements || {})).map(key => {
    const profile = data.cropRequirements[key];
    if (!profile) return '';
    const selected = key === (data.defaultCrop || 'rice') ? ' selected' : '';
    return `<option value="${key}"${selected}>${profile.name}</option>`;
  }).join('');

  return `
    <div class="card crop-compare crop-compare--open" id="crop-compare">
      <!-- Accordion Header Button -->
      <div class="crop-compare-accordion-header" id="crop-compare-toggle" role="button" tabindex="0" aria-expanded="true" aria-controls="crop-compare-body">
        <div class="crop-compare-header-left">
          <h2 class="crop-compare-title">
            <span>${t('wantDifferentCrop') || 'Want to Grow a Different Crop?'}</span>
            <span class="crop-compare-chevron" aria-hidden="true">
              <i data-lucide="chevron-down"></i>
            </span>
          </h2>
          <p class="crop-compare-desc">
            ${t('wantDifferentDesc') || 'Compare your soil telemetry against specific crop nutrient requirements.'}
          </p>
        </div>

        <div class="crop-compare-header-right">
          <div class="crop-compare-top-actions">
            <span class="crop-compare-badge" id="crop-compare-badge">${t('notFullySuitable') || 'Partially Suitable'}</span>
            <button type="button" class="crop-compare-view-btn" onclick="event.stopPropagation()">
              ${t('viewFullComp') || 'View Analysis'}
              <i data-lucide="arrow-right"></i>
            </button>

          </div>
          <p class="crop-compare-note" id="crop-compare-note">
            ${t('soilDoesNotMeetReq') || 'Soil parameters evaluated.'}
          </p>
        </div>
      </div>

      <!-- Collapsible Body -->
      <div class="crop-compare-body" id="crop-compare-body">
        <!-- Control row -->
        <div class="crop-compare-controls">
          <span class="crop-compare-label">${t('selectCropToGrow') || 'Select Crop to Analyze:'}</span>
          <div class="crop-compare-select-wrap">
            <select class="crop-compare-select" id="crop-compare-select" aria-label="Select Crop to Analyze">
              ${options}
            </select>
          </div>
          <button class="crop-compare-analyze-btn" id="crop-compare-analyze" type="button">
            ${t('analyze') || 'Analyse'}
          </button>
        </div>

        <!-- Table area -->
        <div class="crop-compare-results" id="crop-compare-results">
          <!-- Injected during init -->
        </div>
      </div>
    </div>`;
}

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
  const viewBtn    = qs('.crop-compare-view-btn', container);

  if (viewBtn) {
    on(viewBtn, 'click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const cropKey = select ? select.value : 'wheat';
      CropAdvisoryModal.open(cropKey, 'Kanpur');
    });
  }

  if (toggleBtn) {
    const handleToggle = (e) => {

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
    if (!select || !resultsDiv || !_data) return;
    const cropKey = select.value;
    const profile = _data.cropRequirements ? _data.cropRequirements[cropKey] : null;
    if (!profile) return;

    const comparison = runComparison(_data.soilMetrics, profile);
    setHTML(resultsDiv, renderResults(comparison));

    if (badgeEl) {
      badgeEl.removeAttribute('style');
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

  if (resultsDiv) {
    setHTML(resultsDiv, `
      <div class="crop-compare-placeholder" style="text-align: center; padding: 2.5rem 1.5rem; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: var(--radius-md); background: rgba(0,0,0,0.015);">
        <i data-lucide="help-circle" style="width: 32px; height: 32px; margin-bottom: 0.5rem; opacity: 0.7; display: inline-block;"></i>
        <p style="margin: 0; font-size: var(--font-size-sm);">Select a crop and click <strong>${t('analyze') || 'Analyse'}</strong> to run feasibility analysis.</p>
      </div>
    `);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
  if (badgeEl) {
    badgeEl.textContent = 'Analysis Pending';
    badgeEl.style.backgroundColor = 'rgba(0,0,0,0.04)';
    badgeEl.style.color = 'var(--text-secondary)';
    badgeEl.style.border = '1px solid var(--border-color)';
  }
  if (noteEl) {
    noteEl.textContent = 'Select crop to start check.';
  }

  if (analyzeBtn) {
    on(analyzeBtn, 'click', () => {
      analyzeBtn.disabled = true;
      analyzeBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Analyzing...';
      if (typeof lucide !== 'undefined') lucide.createIcons();

      setTimeout(() => {
        analyze();
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i data-lucide="check"></i> Analyzed';
        if (typeof lucide !== 'undefined') lucide.createIcons();

        const cropKey = select ? select.value : 'wheat';
        CropAdvisoryModal.open(cropKey, 'Kanpur');

        setTimeout(() => {
          analyzeBtn.textContent = t('analyze') || 'Analyse';
        }, 1200);
      }, 300);
    });
  }

  if (select) {
    on(select, 'change', () => {
      if (resultsDiv) {
        setHTML(resultsDiv, `
          <div class="crop-compare-placeholder" style="text-align: center; padding: 2.5rem 1.5rem; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: var(--radius-md); background: rgba(0,0,0,0.015);">
            <i data-lucide="help-circle" style="width: 32px; height: 32px; margin-bottom: 0.5rem; opacity: 0.7; display: inline-block;"></i>
            <p style="margin: 0; font-size: var(--font-size-sm);">Click <strong>${t('analyze') || 'Analyse'}</strong> to analyze feasibility for the selected crop.</p>
          </div>
        `);
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
      if (badgeEl) {
        badgeEl.textContent = 'Analysis Pending';
        badgeEl.style.backgroundColor = 'rgba(0,0,0,0.04)';
        badgeEl.style.color = 'var(--text-secondary)';
        badgeEl.style.border = '1px solid var(--border-color)';
      }
      if (noteEl) {
        noteEl.textContent = 'Feasibility check ready.';
      }
    });
  }
}

export function setData(data) {
  _data = data;
}
