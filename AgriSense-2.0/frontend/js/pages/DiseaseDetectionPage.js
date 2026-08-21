
import { detectDisease, fetchDiseaseHistory, fetchCommonDiseases } from '../services/diseaseService.js';
import { on, qs, setHTML } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export async function render() {
  const [history, common] = await Promise.all([
    fetchDiseaseHistory(),
    fetchCommonDiseases(),
  ]);

  const historyRows = history.map((item) => `
    <div class="disease-history-item">
      <div class="disease-history-icon">
        <i data-lucide="shield-alert"></i>
      </div>
      <div class="disease-history-info">
        <div class="disease-history-header">
          <span class="disease-history-crop">${item.crop}</span>
          <span class="disease-history-date">${item.detectedAt}</span>
        </div>
        <h4 class="disease-history-title">${item.disease}</h4>
        <div class="disease-history-meta">
          <span class="badge badge--${item.severity === 'Severe' ? 'danger' : 'warning'}">${item.severity} Risk</span>
          <span class="disease-history-conf">${item.confidence}% Match</span>
        </div>
      </div>
    </div>
  `).join('');

  const commonCards = common.map((d) => `
    <div class="disease-common-card">
      <div class="disease-common-header">
        <span class="disease-common-crop">${d.crop}</span>
        <span class="disease-common-risk">${d.risk}</span>
      </div>
      <h4 class="disease-common-name">${d.name}</h4>
      <p class="disease-common-treatment"><strong>Recommended:</strong> ${d.treatment}</p>
    </div>
  `).join('');

  return `
    <div class="disease-page" id="disease-page">

      <!-- Header -->
      <div class="card disease-header-card">
        <div class="disease-header-content">
          <div class="disease-header-badge">
            <i data-lucide="shield-alert"></i>
            <span>AI Diagnostic Engine</span>
          </div>
          <h1 class="disease-page-title">${t('diseaseTitle')}</h1>
          <p class="disease-page-desc">
            ${t('diseaseDesc')}
          </p>
        </div>
      </div>

      <!-- Main Detection Grid -->
      <div class="disease-grid">

        <!-- Left: Upload & Scanner Box -->
        <div class="card disease-scanner-card">
          <h2 class="disease-section-title">
            <i data-lucide="camera"></i>
            Upload Plant Leaf Photo
          </h2>

          <div class="disease-crop-select-row">
            <label for="disease-crop-select" class="disease-field-label">Select Crop Type</label>
            <select id="disease-crop-select" class="disease-select">
              <option value="Wheat">Wheat (Gehun)</option>
              <option value="Rice (Paddy)">Rice (Dhan)</option>
              <option value="Maize">Maize (Makka)</option>
              <option value="Tomato">Tomato (Tamatar)</option>
              <option value="Potato">Potato (Aloo)</option>
              <option value="Mustard">Mustard (Sarson)</option>
              <option value="Cotton">Cotton (Kapas)</option>
              <option value="Chickpea">Chickpea (Gram / Chana)</option>
              <option value="Kidney Beans">Kidney Beans (Rajma)</option>
              <option value="Pigeon Peas">Pigeon Peas (Arhar / Tur)</option>
              <option value="Moth Beans">Moth Beans (Moth)</option>
              <option value="Mungbean">Mungbean (Moong)</option>
              <option value="Black Gram">Black Gram (Urad)</option>
              <option value="Lentil">Lentil (Masoor)</option>
              <option value="Watermelon">Watermelon (Tarbooz)</option>
              <option value="Muskmelon">Muskmelon (Kharbooza)</option>
              <option value="Jute">Jute (Patson)</option>
              <option value="Coffee">Coffee (Kafi)</option>
            </select>
          </div>

          <!-- Dropzone -->
          <div class="disease-dropzone" id="disease-dropzone" role="button" tabindex="0">
            <div class="disease-dropzone-inner">
              <div class="disease-dropzone-icon">
                <i data-lucide="upload-cloud"></i>
              </div>
              <p class="disease-dropzone-title">Click to upload or drag leaf image</p>
              <p class="disease-dropzone-hint">Supports JPG, PNG, WEBP up to 10MB</p>
              <input type="file" id="disease-file-input" accept="image/*" class="disease-file-input" style="display:none;">
            </div>
            <div class="disease-preview-container" id="disease-preview-container" style="display:none;">
              <img id="disease-preview-img" src="" alt="Uploaded Leaf Preview" class="disease-preview-img">
              <button type="button" class="disease-remove-btn" id="disease-remove-btn" aria-label="Remove image">
                <i data-lucide="x"></i>
              </button>
            </div>
          </div>

          <button type="button" class="btn btn--primary disease-analyze-btn" id="disease-analyze-btn">
            <i data-lucide="scan"></i>
            Run AI Disease Analysis
          </button>
        </div>

        <!-- Right: Diagnostic Output -->
        <div class="card disease-result-card" id="disease-result-card">
          <div class="disease-result-header">
            <h2 class="disease-section-title">
              <i data-lucide="clipboard-check"></i>
              Diagnostic Report
            </h2>
            <span class="badge badge--success" id="disease-status-badge">Ready for Scan</span>
          </div>

          <div id="disease-result-content" class="disease-result-content">
            <div class="disease-placeholder-state">
              <div class="disease-placeholder-icon">
                <i data-lucide="microscope"></i>
              </div>
              <p class="disease-placeholder-text">No active scan selected.</p>
              <p class="disease-placeholder-sub">Upload an image and click "Run AI Disease Analysis" to inspect for early blight, rust, leaf spots, and nutrient deficiencies.</p>
            </div>
          </div>
        </div>

      </div>

      <!-- Bottom Row: Recent Scans & Regional Alerts -->
      <div class="disease-bottom-grid">

        <!-- Recent Diagnostic History -->
        <div class="card disease-history-card">
          <div class="disease-card-header">
            <h3 class="disease-card-title">
              <i data-lucide="history"></i>
              Recent Field Scans
            </h3>
          </div>
          <div class="disease-history-list">
            ${historyRows}
          </div>
        </div>

        <!-- Common Disease Prevention -->
        <div class="card disease-prevention-card">
          <div class="disease-card-header">
            <h3 class="disease-card-title">
              <i data-lucide="shield-check"></i>
              Active Seasonal Disease Alerts (Kanpur Region)
            </h3>
          </div>
          <div class="disease-common-list">
            ${commonCards}
          </div>
        </div>

      </div>

    </div>`;
}

export function init(container) {
  const dropzone    = qs('#disease-dropzone', container);
  const fileInput   = qs('#disease-file-input', container);
  const previewCont = qs('#disease-preview-container', container);
  const previewImg  = qs('#disease-preview-img', container);
  const removeBtn   = qs('#disease-remove-btn', container);
  const analyzeBtn  = qs('#disease-analyze-btn', container);
  const cropSelect  = qs('#disease-crop-select', container);
  const resultDiv   = qs('#disease-result-content', container);
  const statusBadge = qs('#disease-status-badge', container);

  if (dropzone && fileInput) {
    on(dropzone, 'click', (e) => {
      if (e.target.closest('#disease-remove-btn')) return;
      fileInput.click();
    });

    on(fileInput, 'change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (re) => {
          if (previewImg && previewCont) {
            previewImg.src = re.target.result;
            previewCont.style.display = 'block';
            dropzone.querySelector('.disease-dropzone-inner').style.display = 'none';
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (removeBtn && previewCont && dropzone && fileInput) {
    on(removeBtn, 'click', (e) => {
      e.stopPropagation();
      fileInput.value = '';
      previewCont.style.display = 'none';
      dropzone.querySelector('.disease-dropzone-inner').style.display = 'flex';
    });
  }

  if (analyzeBtn && resultDiv) {
    on(analyzeBtn, 'click', async () => {
      const crop = cropSelect ? cropSelect.value : 'Wheat';
      const hasUploadedImage = previewCont && previewCont.style.display !== 'none' && previewImg && previewImg.src && previewImg.src.startsWith('data:image');
      const imageData = hasUploadedImage ? previewImg.src : null;

      if (!imageData) {
        if (statusBadge) {
          statusBadge.textContent = 'Upload Required';
          statusBadge.className = 'badge badge--warning';
        }
        setHTML(resultDiv, `
          <div class="disease-placeholder-state" style="padding: var(--space-4); text-align: center;">
            <div class="disease-placeholder-icon" style="color: var(--color-warning, #f59e0b);">
              <i data-lucide="image-plus"></i>
            </div>
            <h3 style="margin-top: 10px; color: var(--color-text-primary);">Leaf Image Required</h3>
            <p class="disease-placeholder-sub" style="margin-top: 6px; color: var(--color-text-secondary);">
              Please select or drag a plant leaf photo in the upload box above, then click <strong>"Run AI Disease Analysis"</strong> for a real-time AI diagnosis.
            </p>
          </div>
        `);
        if (typeof lucide !== 'undefined') lucide.createIcons();
        return;
      }

      analyzeBtn.disabled = true;
      analyzeBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Running Vision AI Analysis...';
      if (typeof lucide !== 'undefined') lucide.createIcons();

      try {
        const res = await detectDisease(crop, imageData);

        if (res.error || !res.disease) {
          if (statusBadge) {
            statusBadge.textContent = 'Scan Error';
            statusBadge.className = 'badge badge--danger';
          }
          setHTML(resultDiv, `
            <div class="disease-placeholder-state" style="padding: var(--space-4); text-align: center;">
              <div class="disease-placeholder-icon" style="color: var(--color-danger, #ef4444);">
                <i data-lucide="alert-octagon"></i>
              </div>
              <h3 style="margin-top: 10px; color: var(--color-danger);">AI Analysis Failed</h3>
              <p class="disease-placeholder-sub" style="margin-top: 6px;">
                ${res.error || 'The AI model could not process this image. Please ensure the backend is running and try again.'}
              </p>
            </div>
          `);
          if (typeof lucide !== 'undefined') lucide.createIcons();
          return;
        }

        if (statusBadge) {
          const isHealthy = res.disease && res.disease.toLowerCase().includes('healthy');
          statusBadge.textContent = isHealthy ? 'Healthy Verified' : 'Detected & Verified';
          statusBadge.className = `badge badge--${isHealthy ? 'success' : (res.severity === 'Severe' ? 'danger' : 'warning')}`;
        }

        const symptomsList = Array.isArray(res.symptoms)
          ? res.symptoms.map(s => `<li>${s}</li>`).join('')
          : `<li>${res.symptoms}</li>`;

        const whatToDoList = Array.isArray(res.what_to_do)
          ? res.what_to_do.map(item => `<li>${item}</li>`).join('')
          : `<li>${res.treatment || 'Apply recommended fungicide'}</li>`;

        const whatNotToDoList = Array.isArray(res.what_not_to_do)
          ? res.what_not_to_do.map(item => `<li>${item}</li>`).join('')
          : '<li>Avoid over-watering and excessive nitrogen application.</li>';

        const preventionList = Array.isArray(res.prevention)
          ? res.prevention.map(p => `<li>${p}</li>`).join('')
          : `<li>${res.prevention || 'Use disease-resistant certified seeds.'}</li>`;

        setHTML(resultDiv, `
          <div class="disease-diagnosis-box">
            <div class="disease-diagnosis-top">
              <div>
                <span class="disease-crop-pill">${res.crop}</span>
                <h3 class="disease-name">${res.disease}</h3>
              </div>
              <div class="disease-match-badge">
                <span class="disease-match-pct">${res.confidence}%</span>
                <span class="disease-match-lbl">AI Confidence</span>
              </div>
            </div>

            <!-- Confidence Bar -->
            <div class="disease-bar-track">
              <div class="disease-bar-fill" style="width: ${res.confidence}%"></div>
            </div>

            ${res.explanation ? `
              <p style="font-size: var(--font-size-xs); color: var(--color-text-secondary); font-style: italic; margin-bottom: var(--space-3); padding: 6px 10px; background: var(--color-bg-input); border-radius: var(--radius-sm); border-left: 3px solid var(--color-brand);">
                <i data-lucide="cpu" style="width:14px; height:14px; display:inline; margin-right:4px;"></i>
                "${res.explanation}"
              </p>
            ` : ''}

            <!-- Symptoms -->
            <div class="disease-info-group">
              <h4 class="disease-info-heading">
                <i data-lucide="alert-triangle"></i> Identified Symptoms (AI Visual Assessment)
              </h4>
              <ul class="disease-info-ul" style="margin-left: 18px; line-height: 1.6; font-size: var(--font-size-sm); color: var(--color-text-primary);">
                ${symptomsList}
              </ul>
            </div>

            <!-- What To Do -->
            <div class="disease-info-group disease-info-group--treatment">
              <h4 class="disease-info-heading" style="color: var(--color-brand);">
                <i data-lucide="check-circle-2"></i> Recommended Action (What To Do)
              </h4>
              <ul class="disease-info-ul" style="margin-left: 18px; line-height: 1.6; font-size: var(--font-size-sm); color: var(--color-text-primary);">
                ${whatToDoList}
              </ul>
            </div>

            <!-- What NOT To Do -->
            <div class="disease-info-group" style="border-left: 3px solid var(--color-danger); padding-left: var(--space-3); background: rgba(220, 38, 38, 0.05); border-radius: var(--radius-sm); padding: var(--space-2) var(--space-3); margin-top: var(--space-2);">
              <h4 class="disease-info-heading" style="color: var(--color-danger);">
                <i data-lucide="x-circle"></i> Warnings (What NOT To Do)
              </h4>
              <ul class="disease-info-ul" style="margin-left: 18px; line-height: 1.6; font-size: var(--font-size-sm); color: var(--color-text-primary);">
                ${whatNotToDoList}
              </ul>
            </div>

            <!-- Prevention -->
            <div class="disease-info-group disease-info-group--prevention" style="margin-top: var(--space-3);">
              <h4 class="disease-info-heading">
                <i data-lucide="shield"></i> Cultural &amp; Preventive Measures
              </h4>
              <ul class="disease-info-ul" style="margin-left: 18px; line-height: 1.6; font-size: var(--font-size-sm); color: var(--color-text-primary);">
                ${preventionList}
              </ul>
            </div>
          </div>
        `);
      } catch (err) {
        console.error(err);
        if (statusBadge) {
          statusBadge.textContent = 'System Error';
          statusBadge.className = 'badge badge--danger';
        }
      } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i data-lucide="scan"></i> Run AI Disease Analysis';
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
    });
  }
}
