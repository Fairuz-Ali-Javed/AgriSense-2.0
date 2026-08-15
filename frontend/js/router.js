/**
 * AgriSense — Client-Side Hash Router
 *
 * Listens to hashchange events and renders the active page view.
 * Supports smooth transitions between SPA views.
 */

import { setHTML } from './utils/dom.js';

class Router {
  constructor() {
    /** @type {Record<string, { render: Function, init: Function }>} */
    this.routes = {};
    this.currentRoute = null;
    this.mountEl = null;
  }

  /**
   * Register a route handler
   * @param {string} path - e.g. 'dashboard', 'disease-detection'
   * @param {{ render: Function, init: Function }} handler
   */
  register(path, handler) {
    this.routes[path.replace(/^#\/?/, '')] = handler;
  }

  /**
   * Navigate to a route
   * @param {string} path
   */
  navigate(path) {
    window.location.hash = `#${path.replace(/^#\/?/, '')}`;
  }

  /**
   * Handle route rendering
   */
  async handleRoute() {
    if (!this.mountEl) return;
    const hash = (window.location.hash || '#dashboard').replace(/^#\/?/, '') || 'dashboard';
    const route = this.routes[hash] || this.routes['dashboard'];

    if (!route) {
      console.warn(`[router] No handler for route #${hash}`);
      return;
    }

    this.currentRoute = hash;

    // Update sidebar active link state
    const sidebarLinks = document.querySelectorAll('.sidebar-nav-item');
    sidebarLinks.forEach((link) => {
      const navId = link.getAttribute('data-nav-id');
      const isActive = navId === hash;
      link.classList.toggle('sidebar-nav-item--active', isActive);
      link.setAttribute('aria-current', isActive ? 'page' : 'false');
    });

    // Render page content
    try {
      const html = await route.render();
      setHTML(this.mountEl, html);
      if (typeof route.init === 'function') {
        route.init(this.mountEl);
      }

      // Refresh icons
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    } catch (err) {
      console.error(`[router] Error loading route #${hash}:`, err);
    }
  }

  /**
   * Initialize router and handle initial URL
   * @param {HTMLElement} mountEl
   */
  init(mountEl) {
    this.mountEl = mountEl;
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  }
}

export const router = new Router();
