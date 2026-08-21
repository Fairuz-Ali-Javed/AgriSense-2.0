
import { on, qs } from '../utils/dom.js';
import { authService } from '../services/authService.js';

let _backdrop = null;
let _previousHash = '#dashboard';

export function render() {
  return `
    <div class="logout-modal-backdrop" id="logout-confirm-backdrop" role="dialog" aria-modal="true" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 1200; align-items: center; justify-content: center; padding: 20px;">
      <div class="logout-modal-card" style="background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); max-width: 440px; width: 100%; padding: var(--space-5); position: relative; box-shadow: 0 20px 40px -10px rgba(0,0,0,0.3); text-align: center;">

        <div style="width: 56px; height: 56px; border-radius: 50%; background: rgba(239, 68, 68, 0.12); color: #EF4444; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px auto;">
          <i data-lucide="log-out" style="width: 28px; height: 28px;"></i>
        </div>

        <h3 style="font-size: 18px; font-weight: 700; color: var(--color-text-primary); margin: 0 0 8px 0;">Log Out of AgriSense?</h3>

        <p style="font-size: 13px; color: var(--color-text-secondary); margin: 0 0 24px 0; line-height: 1.5;">
          Are you sure you want to end your current session? You will need to sign in again to access live sensor data and AI crop advisories.
        </p>

        <div style="display: flex; gap: 12px; justify-content: center;">
          <button type="button" class="btn btn--outline" id="logout-cancel-btn" style="flex: 1; padding: 10px 16px; font-weight: 600;">
            Cancel
          </button>
          <button type="button" class="btn" id="logout-confirm-btn" style="flex: 1; padding: 10px 16px; font-weight: 600; background-color: #EF4444; color: #ffffff; border: none; border-radius: var(--radius-md); cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
            <i data-lucide="log-out" style="width: 16px; height: 16px;"></i>
            Yes, Log Out
          </button>
        </div>

      </div>
    </div>`;
}

export function init(container) {
  _backdrop = container;

  const cancelBtn = qs('#logout-cancel-btn', container);
  const confirmBtn = qs('#logout-confirm-btn', container);

  if (cancelBtn) {
    on(cancelBtn, 'click', close);
  }

  if (confirmBtn) {
    on(confirmBtn, 'click', () => {
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Logging out...';
      if (typeof lucide !== 'undefined') lucide.createIcons();

      setTimeout(() => {
        authService.logout();
        close();
        window.location.hash = '#login';
        window.location.reload();
      }, 400);
    });
  }

  on(container, 'click', (e) => {
    if (e.target === container) close();
  });

  on(document, 'keydown', (e) => {
    if (e.key === 'Escape' && container.style.display === 'flex') {
      close();
    }
  });
}

export function open(previousHash = '#dashboard') {
  _previousHash = previousHash || '#dashboard';
  if (!_backdrop) {
    _backdrop = document.getElementById('logout-confirm-backdrop');
  }
  if (!_backdrop) return;

  _backdrop.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }
}

export function close() {
  if (!_backdrop) {
    _backdrop = document.getElementById('logout-confirm-backdrop');
  }
  if (!_backdrop) return;

  _backdrop.style.display = 'none';
  document.body.style.overflow = '';

  if (window.location.hash === '#logout') {
    window.location.hash = _previousHash || '#dashboard';
  }
}
