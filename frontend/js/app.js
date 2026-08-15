/**
 * AgriSense — Application Bootstrap (app.js)
 *
 * Responsibilities:
 *  1. Mount persistent shell components (Sidebar, TopNavbar, Right Rail widgets, Feedback widget).
 *  2. Register and initialize client-side SPA router for #main-content.
 *  3. Initialize modals (CropDetailModal, WeatherModal) and Lucide icons.
 *  4. Manage dynamic multilingual live-reloads.
 */

import * as Sidebar            from './components/Sidebar.js';
import * as TopNavbar          from './components/TopNavbar.js';
import * as WeatherCard        from './components/WeatherCard.js';
import * as MarketPrices       from './components/MarketPrices.js';
import * as AIChatbot          from './components/AIChatbot.js';
import * as RecentActivity     from './components/RecentActivity.js';
import * as CropDetailModal    from './components/CropDetailModal.js';
import * as WeatherModal       from './components/WeatherModal.js';
import * as FeedbackWidget     from './components/FeedbackWidget.js';

import * as DashboardPage        from './pages/DashboardPage.js';
import * as DiseaseDetectionPage from './pages/DiseaseDetectionPage.js';
import * as MarketPricesPage     from './pages/MarketPricesPage.js';
import * as NewsPage             from './pages/NewsPage.js';
import * as MySensorsPage        from './pages/MySensorsPage.js';
import * as ProfilePage          from './pages/ProfilePage.js';
import * as SettingsPage         from './pages/SettingsPage.js';
import * as AIChatbotPage        from './pages/AIChatbotPage.js';

import { router }                from './router.js';
import { setHTML }               from './utils/dom.js';

import { fetchWeather }          from './services/weatherService.js';
import { fetchCropPrices, fetchRankedCropRecommendations } from './services/cropService.js';
import { fetchActivity }         from './services/activityService.js';
import { fetchUserProfile }      from './services/userService.js';

/* ── Shell Mounting ───────────────────────────────────────── */

async function mountSidebar() {
  const el = document.getElementById('sidebar');
  if (!el) return;
  setHTML(el, Sidebar.render());
  Sidebar.init(el);
}

async function mountTopNavbar() {
  const el = document.getElementById('topnav');
  if (!el) return;
  const user = await fetchUserProfile();
  setHTML(el, TopNavbar.render({ user, notifCount: 3 }));
  TopNavbar.init(el);
}

async function mountRightRail() {
  const [weather, market, activity] = await Promise.all([
    fetchWeather(),
    fetchCropPrices(),
    fetchActivity(),
  ]);

  const weatherEl = document.getElementById('weather-card-mount');
  if (weatherEl) {
    setHTML(weatherEl, WeatherCard.render(weather));
    WeatherCard.init(weatherEl);
  }

  const marketEl = document.getElementById('market-prices-mount');
  if (marketEl) {
    setHTML(marketEl, MarketPrices.render(market));
    MarketPrices.init(marketEl);
  }

  const chatbotEl = document.getElementById('ai-chatbot-mount');
  if (chatbotEl) {
    setHTML(chatbotEl, AIChatbot.render());
    AIChatbot.init(chatbotEl);
  }

  const activityEl = document.getElementById('recent-activity-mount');
  if (activityEl) {
    setHTML(activityEl, RecentActivity.render(activity));
    RecentActivity.init(activityEl);
  }
}

async function mountCropDetailModal() {
  const container = document.getElementById('crop-detail-modal-mount');
  if (!container) return;
  const recommendations = await fetchRankedCropRecommendations();
  setHTML(container, CropDetailModal.render(recommendations));
  const modalBackdrop = container.firstElementChild;
  if (modalBackdrop) {
    CropDetailModal.init(modalBackdrop);
  }
}

async function mountWeatherModal() {
  const container = document.getElementById('weather-modal-mount');
  if (!container) return;
  const weather = await fetchWeather();
  setHTML(container, WeatherModal.render(weather));
  const modalBackdrop = container.firstElementChild;
  if (modalBackdrop) {
    WeatherModal.init(modalBackdrop);
  }
}

function mountFeedbackWidget() {
  const container = document.getElementById('feedback-widget-mount');
  if (!container) return;
  setHTML(container, FeedbackWidget.render());
  const widgetEl = container.firstElementChild;
  if (widgetEl) {
    FeedbackWidget.init(widgetEl);
  }
}

/* ── Router Registration ──────────────────────────────────── */

function setupRoutes() {
  router.register('dashboard', DashboardPage);
  router.register('disease-detection', DiseaseDetectionPage);
  router.register('market-prices', MarketPricesPage);
  router.register('news-schemes', NewsPage);
  router.register('ai-chatbot', AIChatbotPage);
  router.register('my-sensors', MySensorsPage);
  router.register('profile', ProfilePage);
  router.register('settings', SettingsPage);
  router.register('logout', {
    render: () => `
      <div class="card" style="text-align:center;padding:var(--space-8);">
        <h2 style="font-size:var(--font-size-xl);margin-bottom:var(--space-2);">Logged Out</h2>
        <p style="color:var(--color-text-secondary);margin-bottom:var(--space-4);">You have safely logged out of AgriSense session.</p>
        <a href="#dashboard" class="btn btn--primary" style="display:inline-block;">Return to Dashboard</a>
      </div>
    `,
    init: () => {},
  });
}

/* ── Bootstrap ────────────────────────────────────────────── */

async function bootstrap() {
  // Load saved theme if any
  const savedTheme = localStorage.getItem('agrisense_theme');
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  // Mount persistent shell widgets & modals
  await Promise.all([
    mountSidebar(),
    mountTopNavbar(),
    mountRightRail(),
    mountCropDetailModal(),
    mountWeatherModal(),
  ]);

  mountFeedbackWidget();

  // Setup router and mount active page in main content area
  setupRoutes();
  const mainContent = document.getElementById('main-content');
  if (mainContent) {
    router.init(mainContent);
  }

  // Listen for language changes and refresh all active UI components
  window.addEventListener('agrisense:langchange', async () => {
    await Promise.all([
      mountSidebar(),
      mountTopNavbar(),
      mountRightRail(),
      mountWeatherModal(),
    ]);
    mountFeedbackWidget();
    await router.handleRoute();
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  });

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
