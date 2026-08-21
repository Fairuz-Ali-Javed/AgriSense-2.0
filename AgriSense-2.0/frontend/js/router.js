
import { setHTML } from './utils/dom.js';
import { authService } from './services/authService.js';

class Router {
  constructor() {

    this.routes = {};
    this.currentRoute = null;
    this.mountEl = null;
  }

  register(path, handler) {
    this.routes[path.replace(/^#\/?/, '')] = handler;
  }

  navigate(path) {
    window.location.hash = `#${path.replace(/^#\/?/, '')}`;
  }

  async handleRoute() {
    if (!this.mountEl) return;

    const loggedIn = authService.isLoggedIn();
    let hash = (window.location.hash || '#dashboard').replace(/^#\/?/, '') || 'dashboard';

    if (!loggedIn) {
      document.body.classList.add('login-mode');
      hash = 'login';
    } else {
      if (hash === 'login') {
        hash = 'dashboard';
        window.location.hash = '#dashboard';
      }
      document.body.classList.remove('login-mode');
    }

    const route = this.routes[hash] || this.routes['dashboard'];

    if (!route) {
      console.warn(`[router] No handler for route #${hash}`);
      return;
    }

    this.currentRoute = hash;

    const sidebarLinks = document.querySelectorAll('.sidebar-nav-item');
    sidebarLinks.forEach((link) => {
      const navId = link.getAttribute('data-nav-id');
      const isActive = navId === hash;
      link.classList.toggle('sidebar-nav-item--active', isActive);
      link.setAttribute('aria-current', isActive ? 'page' : 'false');
    });

    try {
      const html = await route.render();
      setHTML(this.mountEl, html);
      if (typeof route.init === 'function') {
        route.init(this.mountEl);
      }

      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    } catch (err) {
      console.error(`[router] Error loading route #${hash}:`, err);
    }
  }

  init(mountEl) {
    this.mountEl = mountEl;
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  }
}

export const router = new Router();
