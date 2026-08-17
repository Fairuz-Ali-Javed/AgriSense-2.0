/**
 * AgriSense — Dashboard Page
 *
 * Compositor for the main dashboard view:
 *   - Crop Recommendation (Sensor Based with live sensor switcher)
 *   - Want to Grow a Different Crop? (Accordion Dropdown)
 *   - Your Soil Content (Live Data)
 *   - Latest News & Schemes
 *
 * (Welcome banner removed permanently per user instruction).
 */

import * as CropRecommendation from '../components/CropRecommendation.js';
import * as CropCompare        from '../components/CropCompare.js';
import * as SoilContent        from '../components/SoilContent.js';
import * as LatestNews         from '../components/LatestNews.js';
import * as CropDetailModal    from '../components/CropDetailModal.js';

import { fetchSensorData }     from '../services/sensorService.js';
import { fetchCropRecommendation, fetchCropRequirements } from '../services/cropService.js';
import { fetchNews }           from '../services/newsService.js';
import { qs, on, setHTML }     from '../utils/dom.js';

let _activeSensorId = 'SN-AX12B7';

export async function render() {
  const [sensorData, cropRec, cropReqs, news] = await Promise.all([
    fetchSensorData(_activeSensorId),
    fetchCropRecommendation(_activeSensorId),
    fetchCropRequirements(),
    fetchNews(),
  ]);

  CropCompare.setData({
    soilMetrics: sensorData.metrics,
    cropRequirements: cropReqs,
    cropList: Object.keys(cropReqs),
    defaultCrop: 'rice',
  });

  const cropRecHtml = CropRecommendation.render({
    sensor: {
      id:        sensorData.sensorId,
      connected: true,
      lastSync:  sensorData.lastSync,
    },
    recommendation: {
      crop:        cropRec.crop || 'Wheat',
      suitability: cropRec.suitability || 'Highly Suitable',
      confidence:  cropRec.confidence || 92,
      icon:        cropRec.icon || 'wheat',
    },
  });

  const cropCompareHtml = CropCompare.render({
    soilMetrics: sensorData.metrics,
    cropRequirements: cropReqs,
    cropList: Object.keys(cropReqs),
    defaultCrop: 'rice',
  });

  const soilHtml = SoilContent.render({ metrics: sensorData.metrics });
  const newsHtml = LatestNews.render(news);

  return `
    <div class="dashboard-page" id="dashboard-page">
      ${cropRecHtml}
      ${cropCompareHtml}
      ${soilHtml}
      ${newsHtml}
    </div>`;
}

export function init(container) {
  const cropRecEl     = qs('#crop-recommendation-mount', container);
  const cropCompareEl = qs('#crop-compare', container);
  const soilEl        = qs('#soil-content-mount', container);
  const newsEl        = qs('#latest-news-mount', container);

  if (cropRecEl) {
    CropRecommendation.init(cropRecEl);

    // Wire "View Full Recommendation" to open modal
    const fullRecBtn = qs('#crop-rec-full-link', cropRecEl);
    if (fullRecBtn) {
      on(fullRecBtn, 'click', () => CropDetailModal.open());
    }

    // Wire live sensor fetch handler
    const fetchBtn = qs('#crop-fetch-btn', cropRecEl);
    const input    = qs('#crop-sensor-input', cropRecEl);

    if (fetchBtn && input) {
      on(fetchBtn, 'click', async () => {
        const newSensorId = input.value.trim().toUpperCase() || 'SN-AX12B7';
        _activeSensorId = newSensorId;

        fetchBtn.disabled = true;
        fetchBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Fetching...';
        if (typeof lucide !== 'undefined') lucide.createIcons();

        try {
          const [updatedSensor, updatedCropRec, cropReqs] = await Promise.all([
            fetchSensorData(newSensorId),
            fetchCropRecommendation(newSensorId),
            fetchCropRequirements(),
          ]);

          // Re-render dashboard components with new telemetry
          CropCompare.setData({
            soilMetrics: updatedSensor.metrics,
            cropRequirements: cropReqs,
            cropList: Object.keys(cropReqs),
            defaultCrop: 'rice',
          });

          // Update Crop Compare table
          if (cropCompareEl) {
            CropCompare.init(cropCompareEl);
          }

          // Update Soil Content metrics
          if (soilEl) {
            setHTML(soilEl, SoilContent.render({ metrics: updatedSensor.metrics }));
            SoilContent.init(soilEl);
          }

          // Update status badge on sensor card
          const sensorIdEl = qs('.crop-rec-sensor-id', cropRecEl);
          const sensorSyncEl = qs('.crop-rec-sensor-sync', cropRecEl);
          if (sensorIdEl) sensorIdEl.textContent = updatedSensor.sensorId;
          if (sensorSyncEl) sensorSyncEl.textContent = `Last Sync: ${updatedSensor.lastSync}`;

          // Update recommended crop result
          const cropNameEl = qs('.crop-rec-crop-name', cropRecEl);
          const cropBadgeEl = qs('.crop-rec-badge', cropRecEl);
          const confValEl = qs('.crop-rec-confidence-value', cropRecEl);
          const confFillEl = qs('.crop-rec-progress-fill', cropRecEl);

          const confidence = updatedCropRec.confidence ?? updatedCropRec.probability ?? 92;
          if (cropNameEl) cropNameEl.textContent = updatedCropRec.crop || 'Wheat';
          if (cropBadgeEl) cropBadgeEl.textContent = updatedCropRec.suitability || 'Highly Suitable';
          if (confValEl) confValEl.textContent = `${confidence}%`;
          if (confFillEl) confFillEl.style.width = `${confidence}%`;

          if (typeof lucide !== 'undefined') lucide.createIcons();
        } catch (err) {
          console.error('[DashboardPage] Error fetching sensor:', err);
        } finally {
          fetchBtn.disabled = false;
          fetchBtn.textContent = 'Fetch Data';
        }
      });
    }
  }

  if (cropCompareEl) CropCompare.init(cropCompareEl);
  if (soilEl)        SoilContent.init(soilEl);
  if (newsEl)        LatestNews.init(newsEl);
}
