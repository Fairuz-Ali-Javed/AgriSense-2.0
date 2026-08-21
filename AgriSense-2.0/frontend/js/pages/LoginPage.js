import { on, qs } from '../utils/dom.js';
import { authService } from '../services/authService.js';

export const LoginPage = {
  render() {
    return `
      <div class="login-card-container">
        <div class="login-card">
          <div class="login-card-header">
            <div class="login-logo">
              <i data-lucide="leaf"></i>
              <span>AGRISENSE</span>
            </div>
            <h2 class="login-title" id="auth-title">Farmer Login</h2>
            <p class="login-desc" id="auth-desc">Sign in to manage your precision crops and soil sensors</p>
          </div>

          <!-- Auth Mode Toggle Tabs -->
          <div class="login-tabs">
            <button type="button" class="login-tab-btn login-tab-btn--active" id="tab-login-btn">Sign In</button>
            <button type="button" class="login-tab-btn" id="tab-register-btn">Register Farm</button>
          </div>

          <!-- Error / Success Alert -->
          <div class="login-error" id="auth-msg"></div>

          <!-- LOGIN FORM -->
          <form class="login-form" id="login-submit-form">
            <div class="login-field">
              <label for="login-username" class="login-label">Mobile Number / Email</label>
              <input
                type="text"
                id="login-username"
                class="login-input"
                placeholder="Enter mobile number or email"
                required
                autocomplete="username"
              />
            </div>

            <div class="login-field">
              <label for="login-password" class="login-label">Password</label>
              <input
                type="password"
                id="login-password"
                class="login-input"
                placeholder="Enter password"
                required
                autocomplete="current-password"
              />
            </div>

            <button type="submit" class="login-btn" id="login-btn-el">
              <i data-lucide="log-in"></i>
              Login &amp; Open Dashboard
            </button>
          </form>

          <!-- REGISTER FORM (CREATE ID) -->
          <form class="login-form" id="register-submit-form" style="display: none;">
            <div class="login-field">
              <label for="reg-fullname" class="login-label">Full Name</label>
              <input
                type="text"
                id="reg-fullname"
                class="login-input"
                placeholder="Enter full name"
                required
              />
            </div>

            <div class="login-field">
              <label for="reg-identifier" class="login-label">Mobile Number or Email</label>
              <input
                type="text"
                id="reg-identifier"
                class="login-input"
                placeholder="Enter mobile number or email"
                required
                autocomplete="username"
              />
            </div>

            <div class="login-field">
              <label for="reg-location" class="login-label">Farm Location / District</label>
              <input
                type="text"
                id="reg-location"
                class="login-input"
                placeholder="Enter district and state"
                required
              />
            </div>

            <div class="login-field">
              <label for="reg-farmsize" class="login-label">Total Farm Land Size (in Acres)</label>
              <input
                type="text"
                id="reg-farmsize"
                class="login-input"
                placeholder="Enter total land area (e.g. 5 Acres, 10 Acres)"
              />
            </div>

            <div class="login-field">
              <label for="reg-primarycrop" class="login-label">Primary Crop Grown</label>
              <select id="reg-primarycrop" class="login-input" style="cursor: pointer;">
                <option value="Wheat">Wheat (Gehun)</option>
                <option value="Rice (Paddy)">Rice / Paddy (Dhan)</option>
                <option value="Maize">Maize (Makka)</option>
                <option value="Mustard">Mustard (Sarson)</option>
                <option value="Sugarcane">Sugarcane (Ganna)</option>
                <option value="Cotton">Cotton (Kapas)</option>
                <option value="Vegetables">Vegetables &amp; Spices</option>
              </select>
            </div>

            <div class="login-field">
              <label for="reg-password" class="login-label">Create Password</label>
              <input
                type="password"
                id="reg-password"
                class="login-input"
                placeholder="Create password"
                required
                autocomplete="new-password"
              />
            </div>

            <button type="submit" class="login-btn" id="register-btn-el">
              <i data-lucide="user-plus"></i>
              Register &amp; Launch Dashboard
            </button>
          </form>

          <div class="login-switch-row" id="auth-switch-prompt">
            Don't have a Farmer Account?
            <button type="button" class="login-switch-btn" id="switch-to-register">Register Farm</button>
          </div>

        </div>
      </div>
    `;
  },

  init(container) {
    const loginForm = qs('#login-submit-form', container);
    const registerForm = qs('#register-submit-form', container);
    const titleEl = qs('#auth-title', container);
    const descEl = qs('#auth-desc', container);
    const authMsg = qs('#auth-msg', container);
    const tabLogin = qs('#tab-login-btn', container);
    const tabRegister = qs('#tab-register-btn', container);
    const switchPrompt = qs('#auth-switch-prompt', container);
    const switchToRegisterBtn = qs('#switch-to-register', container);

    function setTab(tab) {
      if (authMsg) {
        authMsg.style.display = 'none';
        authMsg.textContent = '';
      }

      if (tab === 'login') {
        tabLogin?.classList.add('login-tab-btn--active');
        tabRegister?.classList.remove('login-tab-btn--active');
        if (loginForm) loginForm.style.display = 'flex';
        if (registerForm) registerForm.style.display = 'none';
        if (titleEl) titleEl.textContent = 'Farmer Login';
        if (descEl) descEl.textContent = 'Sign in to manage your precision crops and soil sensors';
        if (switchPrompt) {
          switchPrompt.innerHTML = `Don't have a Farmer Account? <button type="button" class="login-switch-btn" id="switch-to-register">Register Farm</button>`;
          qs('#switch-to-register', switchPrompt)?.addEventListener('click', () => setTab('register'));
        }
      } else {
        tabRegister?.classList.add('login-tab-btn--active');
        tabLogin?.classList.remove('login-tab-btn--active');
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'flex';
        if (titleEl) titleEl.textContent = 'Register New Farm Account';
        if (descEl) descEl.textContent = 'Register your farm location to access live AI advisories';
        if (switchPrompt) {
          switchPrompt.innerHTML = `Already registered? <button type="button" class="login-switch-btn" id="switch-to-login">Sign In</button>`;
          qs('#switch-to-login', switchPrompt)?.addEventListener('click', () => setTab('login'));
        }
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    if (tabLogin) on(tabLogin, 'click', () => setTab('login'));
    if (tabRegister) on(tabRegister, 'click', () => setTab('register'));
    if (switchToRegisterBtn) on(switchToRegisterBtn, 'click', () => setTab('register'));

    if (loginForm) {
      on(loginForm, 'submit', (e) => {
        e.preventDefault();
        const username = qs('#login-username', container)?.value || '';
        const password = qs('#login-password', container)?.value || '';
        const submitBtn = qs('#login-btn-el', container);

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Signing in...';
          if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        setTimeout(() => {
          const success = authService.login(username, password);
          if (success) {
            document.body.classList.remove('login-mode');
            window.location.hash = '#dashboard';
            window.location.reload();
          } else {
            if (authMsg) {
              authMsg.textContent = 'Invalid mobile number/email or password';
              authMsg.style.display = 'block';
            }
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = '<i data-lucide="log-in"></i> Login &amp; Open Dashboard';
              if (typeof lucide !== 'undefined') lucide.createIcons();
            }
          }
        }, 500);
      });
    }

    if (registerForm) {
      on(registerForm, 'submit', (e) => {
        e.preventDefault();
        const name = qs('#reg-fullname', container)?.value || '';
        const identifier = qs('#reg-identifier', container)?.value || '';
        const location = qs('#reg-location', container)?.value || '';
        const farmSize = qs('#reg-farmsize', container)?.value || '10 Acres';
        const primaryCrop = qs('#reg-primarycrop', container)?.value || 'Wheat';
        const password = qs('#reg-password', container)?.value || '';
        const submitBtn = qs('#register-btn-el', container);

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Creating Account...';
          if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        setTimeout(() => {
          const result = authService.register({ name, location, identifier, farmSize, primaryCrop, password });
          if (result.success) {
            document.body.classList.remove('login-mode');
            window.location.hash = '#dashboard';
            window.location.reload();
          } else {
            if (authMsg) {
              authMsg.textContent = result.message || 'Registration failed';
              authMsg.style.display = 'block';
            }
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = '<i data-lucide="user-plus"></i> Register &amp; Launch Dashboard';
              if (typeof lucide !== 'undefined') lucide.createIcons();
            }
          }
        }, 500);
      });
    }
  }
};
