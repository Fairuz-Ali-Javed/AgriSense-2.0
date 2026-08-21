
import * as CropRecommendation from '../components/CropRecommendation.js';
import * as CropCompare        from '../components/CropCompare.js';
import * as SoilContent        from '../components/SoilContent.js';
import * as LatestNews         from '../components/LatestNews.js';
import * as CropDetailModal    from '../components/CropDetailModal.js';

import { fetchSensorData, fetchUserSensors } from '../services/sensorService.js';
import { fetchCropRecommendation, fetchCropRequirements, fetchRankedCropRecommendations } from '../services/cropService.js';
import { fetchNews }           from '../services/newsService.js';
import { qs, on, setHTML }     from '../utils/dom.js';

let _activeSensorId = null;
let _latestRankedRecs = null;

export async function render() {
  const userSensors = await fetchUserSensors().catch(() => []);
  const news = await fetchNews().catch(() => []);
  const cropReqs = (await fetchCropRequirements().catch(() => null)) || {};

  if (!_activeSensorId && userSensors && userSensors.length > 0) {
    _activeSensorId = userSensors[0].id || 'SN-AX12B7';
  } else if (!_activeSensorId) {
    _activeSensorId = 'SN-AX12B7';
  }

  const [sensorData, cropRec, rankedRecs] = await Promise.all([
    fetchSensorData(_activeSensorId).catch(() => null),
    fetchCropRecommendation(_activeSensorId).catch(() => null),
    fetchRankedCropRecommendations(_activeSensorId).catch(() => []),
  ]);

  _latestRankedRecs = rankedRecs;
  if (rankedRecs) {
    CropDetailModal.update(rankedRecs, _activeSensorId || '');
  }

  CropCompare.setData({
    soilMetrics: sensorData ? sensorData.metrics : {},
    cropRequirements: cropReqs,
    cropList: Object.keys(cropReqs),
    defaultCrop: 'rice',
  });

  const cropRecHtml = CropRecommendation.render({
    sensor: sensorData ? {
      id:        sensorData.sensorId,
      connected: true,
      lastSync:  sensorData.lastSync,
    } : null,
    recommendation: cropRec ? {
      crop:        cropRec.crop || 'Wheat',
      suitability: cropRec.suitability || 'Highly Suitable',
      confidence:  cropRec.confidence || 92,
      icon:        cropRec.icon || 'wheat',
    } : null,
    sensorsList: userSensors,
  });

  const cropCompareHtml = CropCompare.render({
    soilMetrics: sensorData ? sensorData.metrics : {},
    cropRequirements: cropReqs,
    cropList: Object.keys(cropReqs),
    defaultCrop: 'rice',
  });

  const soilHtml = SoilContent.render({ metrics: sensorData ? sensorData.metrics : {} });
  const newsHtml = LatestNews.render(news);

  return `
    <div class="dashboard-page" id="dashboard-page">
      ${cropRecHtml}
      ${cropCompareHtml}
      ${soilHtml}
      ${newsHtml}
    </div>`;
}

function setupCropRecHandlers(cropRecEl, container) {
  CropRecommendation.init(cropRecEl);

  const fullRecBtn = qs('#crop-rec-full-link', cropRecEl);
  if (fullRecBtn) {
    on(fullRecBtn, 'click', async () => {
      if (!_activeSensorId) return;
      try {
        const recs = await fetchRankedCropRecommendations(_activeSensorId);
        _latestRankedRecs = recs;
        CropDetailModal.update(recs, _activeSensorId);
      } catch (e) {
        console.warn('[DashboardPage] Error refreshing modal recommendations:', e);
      }
      CropDetailModal.open(_latestRankedRecs, _activeSensorId);
    });
  }

  const fetchBtn = qs('#crop-fetch-btn', cropRecEl);
  const input    = qs('#crop-sensor-input', cropRecEl);

  if (fetchBtn && input) {
    on(fetchBtn, 'click', async () => {
      const newSensorId = input.value.trim().toUpperCase();
      if (!newSensorId) return;
      _activeSensorId = newSensorId;

      fetchBtn.disabled = true;
      fetchBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Fetching...';
      if (typeof lucide !== 'undefined') lucide.createIcons();

      try {
        const [updatedSensor, updatedCropRec, cropReqs, updatedRankedRecs, userSensors] = await Promise.all([
          fetchSensorData(newSensorId),
          fetchCropRecommendation(newSensorId),
          fetchCropRequirements(),
          fetchRankedCropRecommendations(newSensorId),
          fetchUserSensors(),
        ]);

        _latestRankedRecs = updatedRankedRecs;

        CropCompare.setData({
          soilMetrics: updatedSensor.metrics,
          cropRequirements: cropReqs,
          cropList: Object.keys(cropReqs),
          defaultCrop: 'rice',
        });

        const cropCompareEl = qs('#crop-compare', container);
        if (cropCompareEl) {
          CropCompare.init(cropCompareEl);
        }

        const soilEl = qs('#soil-content-mount', container);
        if (soilEl) {
          setHTML(soilEl, SoilContent.render({ metrics: updatedSensor.metrics }));
          SoilContent.init(soilEl);
        }

        const newCardHtml = CropRecommendation.render({
          sensor: {
            id:        updatedSensor.sensorId,
            connected: true,
            lastSync:  updatedSensor.lastSync,
          },
          recommendation: {
            crop:        updatedCropRec.crop || 'Wheat',
            suitability: updatedCropRec.suitability || 'Highly Suitable',
            confidence:  updatedCropRec.confidence || 92,
            icon:        updatedCropRec.icon || 'wheat',
          },
          sensorsList: userSensors,
        });

        const currentCard = qs('#crop-recommendation-mount', container);
        if (currentCard) {
          const range = document.createRange();
          const frag = range.createContextualFragment(newCardHtml);
          currentCard.replaceWith(frag);

          const newCard = qs('#crop-recommendation-mount', container);
          if (newCard) {
            setupCropRecHandlers(newCard, container);
          }
        }

        CropDetailModal.update(updatedRankedRecs, newSensorId);
        if (typeof lucide !== 'undefined') lucide.createIcons();
      } catch (err) {
        console.error('[DashboardPage] Error fetching sensor:', err);
      } finally {

      }
    });
  }
}

export function init(container) {
  const cropRecEl     = qs('#crop-recommendation-mount', container);
  const cropCompareEl = qs('#crop-compare', container);
  const soilEl        = qs('#soil-content-mount', container);
  const newsEl        = qs('#latest-news-mount', container);

  if (cropRecEl) {
    setupCropRecHandlers(cropRecEl, container);
  }

  if (cropCompareEl) CropCompare.init(cropCompareEl);

  if (soilEl) {
    SoilContent.init(soilEl);
    const syncBtn = qs('#soil-sync-btn', soilEl);
    if (syncBtn) {
      on(syncBtn, 'click', async () => {
        if (!_activeSensorId) return;
        syncBtn.disabled = true;
        syncBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Syncing...';
        if (typeof lucide !== 'undefined') lucide.createIcons();

        try {
          const updatedSensor = await fetchSensorData(_activeSensorId);
          setHTML(soilEl, SoilContent.render({ metrics: updatedSensor.metrics }));
          init(container);
          if (typeof lucide !== 'undefined') lucide.createIcons();
        } catch (e) {
          console.error('[DashboardPage] Error syncing soil metrics:', e);
        }
      });
    }
  }

  if (newsEl) LatestNews.init(newsEl);
}

