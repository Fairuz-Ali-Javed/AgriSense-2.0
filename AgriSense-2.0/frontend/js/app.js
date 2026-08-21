
import * as Sidebar            from './components/Sidebar.js';
import * as TopNavbar          from './components/TopNavbar.js';
import * as WeatherCard        from './components/WeatherCard.js';
import * as MarketPrices       from './components/MarketPrices.js';
import * as AIChatbot          from './components/AIChatbot.js';
import * as RecentActivity     from './components/RecentActivity.js';
import * as CropDetailModal    from './components/CropDetailModal.js';
import * as WeatherModal       from './components/WeatherModal.js';
import * as FeedbackWidget     from './components/FeedbackWidget.js';
import * as LogoutConfirmModal from './components/LogoutConfirmModal.js';

import * as DashboardPage        from './pages/DashboardPage.js';
import * as DiseaseDetectionPage from './pages/DiseaseDetectionPage.js';
import * as MarketPricesPage     from './pages/MarketPricesPage.js';
import * as NewsPage             from './pages/NewsPage.js';
import * as MySensorsPage        from './pages/MySensorsPage.js';
import * as ProfilePage          from './pages/ProfilePage.js';
import * as SettingsPage         from './pages/SettingsPage.js';
import * as AIChatbotPage        from './pages/AIChatbotPage.js';
import { LoginPage }             from './pages/LoginPage.js';
import { authService }           from './services/authService.js';

import { router }                from './router.js';
import { setHTML }               from './utils/dom.js';

import { fetchWeather }          from './services/weatherService.js';
import { fetchCropPrices, fetchRankedCropRecommendations } from './services/cropService.js';
import { fetchActivity }         from './services/activityService.js';
import { fetchUserProfile }      from './services/userService.js';

function mountSidebar() {
  const container = document.getElementById('sidebar');
  if (!container) return;
  setHTML(container, Sidebar.render());
  Sidebar.init(container);
}

function mountTopNavbar(user = null) {
  const container = document.getElementById('topnav');
  if (!container) return;
  const userData = (user && user.name) ? user : null;
  setHTML(container, TopNavbar.render({ user: userData }));
  TopNavbar.init(container);
}

async function mountRightRail() {
  const weatherMount  = document.getElementById('weather-card-mount');
  const pricesMount   = document.getElementById('market-prices-mount');
  const chatbotMount  = document.getElementById('ai-chatbot-mount');
  const activityMount = document.getElementById('recent-activity-mount');

  if (chatbotMount)  setHTML(chatbotMount,  AIChatbot.render());
  if (chatbotMount)  AIChatbot.init(chatbotMount);

  const [weather, prices, activity] = await Promise.all([
    fetchWeather().catch(() => null),
    fetchCropPrices().catch(() => null),
    fetchActivity().catch(() => null),
  ]);

  if (weatherMount && weather) {
    setHTML(weatherMount, WeatherCard.render(weather));
    WeatherCard.init(weatherMount);
  }
  if (pricesMount && prices) {
    setHTML(pricesMount, MarketPrices.render(prices));
    MarketPrices.init(pricesMount);
  }
  if (activityMount && activity) {
    setHTML(activityMount, RecentActivity.render(activity));
    RecentActivity.init(activityMount);
  }
}

async function mountCropDetailModal() {
  const container = document.getElementById('crop-detail-modal-mount');
  if (!container) return;
  const recommendations = await fetchRankedCropRecommendations().catch(() => []);
  setHTML(container, CropDetailModal.render(recommendations));
  const backdrop = container.firstElementChild;
  if (backdrop) {
    CropDetailModal.init(backdrop);
  }
}

async function mountWeatherModal() {
  const container = document.getElementById('weather-modal-mount');
  if (!container) return;
  const weather = await fetchWeather().catch(() => null);
  setHTML(container, WeatherModal.render(weather || {}));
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

function mountLogoutConfirmModal() {
  const container = document.getElementById('logout-confirm-modal-mount');
  if (!container) return;
  setHTML(container, LogoutConfirmModal.render());
  const modalEl = container.firstElementChild;
  if (modalEl) {
    LogoutConfirmModal.init(modalEl);
  }
}

let _lastActiveHash = '#dashboard';
window.addEventListener('hashchange', () => {
  const current = window.location.hash.replace('#', '');
  if (current && current !== 'logout' && current !== 'login') {
    _lastActiveHash = '#' + current;
  }
});

function setupRoutes() {
  router.register('login', LoginPage);
  router.register('dashboard', DashboardPage);
  router.register('disease-detection', DiseaseDetectionPage);
  router.register('market-prices', MarketPricesPage);
  router.register('news-schemes', NewsPage);
  router.register('ai-chatbot', AIChatbotPage);
  router.register('my-sensors', MySensorsPage);
  router.register('profile', ProfilePage);
  router.register('settings', SettingsPage);
  router.register('logout', {
    render: () => '',
    init: () => {
      LogoutConfirmModal.open(_lastActiveHash);
    },
  });
}

async function bootstrap() {

  document.documentElement.setAttribute('data-theme', 'light');
  localStorage.setItem('agrisense_theme', 'light');

  if (!authService.isLoggedIn()) {
    document.body.classList.add('login-mode');
  } else {
    document.body.classList.remove('login-mode');
  }

  const isSidebarCollapsed = localStorage.getItem('agrisense_sidebar_collapsed') === 'true';

  if (isSidebarCollapsed) {
    document.getElementById('sidebar')?.classList.add('sidebar--collapsed');
    document.getElementById('app-shell')?.classList.add('app-shell--sidebar-collapsed');
  }

  mountSidebar();
  mountTopNavbar();
  mountLogoutConfirmModal();
  mountFeedbackWidget();
  setupRoutes();

  const mainContent = document.getElementById('main-content');
  if (mainContent) {
    router.init(mainContent);
  }

  fetchUserProfile().then(user => {
    mountTopNavbar(user);
  }).catch(() => {});

  setTimeout(() => {
    mountRightRail();
    mountCropDetailModal();
    mountWeatherModal();
  }, 20);

  window.addEventListener('agrisense:langchange', async () => {
    mountSidebar();
    mountTopNavbar();
    mountFeedbackWidget();
    mountLogoutConfirmModal();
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
