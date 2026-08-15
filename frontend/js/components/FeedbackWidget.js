/**
 * AgriSense — Floating Farmer Feedback Component
 *
 * Placed in the bottom-right corner.
 * Allows farmers to rate experience, choose category, and submit feedback.
 */

import { on, qs, setHTML } from '../utils/dom.js';
import { t } from '../utils/i18n.js';

export function render() {
  return `
    <div class="feedback-widget" id="farmer-feedback-widget">

      <!-- Floating Trigger Button in bottom right corner -->
      <button
        type="button"
        class="feedback-trigger-btn"
        id="feedback-trigger-btn"
        aria-label="Open farmer feedback form"
      >
        <span class="feedback-trigger-icon">
          <i data-lucide="message-square-heart"></i>
        </span>
        <span class="feedback-trigger-text">${t('feedbackBtn')}</span>
      </button>

      <!-- Feedback Dialog Popup -->
      <div class="feedback-dialog" id="feedback-dialog" role="dialog" aria-modal="true" aria-hidden="true">
        <div class="feedback-dialog-header">
          <div class="feedback-dialog-title-wrap">
            <span class="feedback-badge">
              <i data-lucide="heart-handshake"></i>
            </span>
            <h3 class="feedback-dialog-title">${t('feedbackTitle')}</h3>
          </div>
          <button type="button" class="feedback-close-btn" id="feedback-close-btn" aria-label="Close feedback">
            <i data-lucide="x"></i>
          </button>
        </div>

        <div class="feedback-dialog-body" id="feedback-body-wrap">
          <p class="feedback-desc">${t('feedbackDesc')}</p>

          <form id="farmer-feedback-form" class="farmer-feedback-form">
            <!-- Star Rating -->
            <div class="feedback-rating-group">
              <span class="feedback-label">${t('feedbackRating')}</span>
              <div class="feedback-stars" id="feedback-star-row">
                <button type="button" class="star-btn star-btn--active" data-val="1">★</button>
                <button type="button" class="star-btn star-btn--active" data-val="2">★</button>
                <button type="button" class="star-btn star-btn--active" data-val="3">★</button>
                <button type="button" class="star-btn star-btn--active" data-val="4">★</button>
                <button type="button" class="star-btn star-btn--active" data-val="5">★</button>
              </div>
            </div>

            <!-- Category -->
            <div class="feedback-form-group">
              <label for="feedback-cat-select" class="feedback-label">${t('feedbackCategory')}</label>
              <select id="feedback-cat-select" class="feedback-select">
                <option value="crop-rec">Crop Recommendation</option>
                <option value="soil-telemetry">Soil Sensor Readings</option>
                <option value="market-rates">Mandi Market Prices</option>
                <option value="disease-scan">Disease Detection</option>
                <option value="general">General Agronomy Advice</option>
              </select>
            </div>

            <!-- Comment Box -->
            <div class="feedback-form-group">
              <label for="feedback-comment-input" class="feedback-label">${t('feedbackComments')}</label>
              <textarea
                id="feedback-comment-input"
                class="feedback-textarea"
                rows="3"
                placeholder="Share your thoughts or issues..."
              ></textarea>
            </div>

            <!-- Quick Chips -->
            <div class="feedback-chips">
              <span class="feedback-chip" data-text="Accurate soil report!">👍 Accurate soil data</span>
              <span class="feedback-chip" data-text="Great crop recommendation!">🌾 Great crop advice</span>
              <span class="feedback-chip" data-text="Easy to use in Hindi">🇮🇳 Easy to use</span>
            </div>

            <!-- Submit -->
            <button type="submit" class="btn btn--primary feedback-submit-btn" id="feedback-submit-btn">
              <i data-lucide="send"></i>
              ${t('feedbackSubmit')}
            </button>
          </form>
        </div>

        <!-- Success view -->
        <div class="feedback-success-view" id="feedback-success-view" style="display:none;">
          <div class="feedback-success-icon">
            <i data-lucide="check-circle-2"></i>
          </div>
          <h4 class="feedback-success-title">Dhanyawad! / Thank You!</h4>
          <p class="feedback-success-desc">${t('feedbackSuccess')}</p>
        </div>

      </div>

    </div>`;
}

export function init(container) {
  const triggerBtn  = qs('#feedback-trigger-btn', container);
  const dialog      = qs('#feedback-dialog', container);
  const closeBtn    = qs('#feedback-close-btn', container);
  const form        = qs('#farmer-feedback-form', container);
  const bodyWrap    = qs('#feedback-body-wrap', container);
  const successWrap = qs('#feedback-success-view', container);
  const starBtns    = container.querySelectorAll('.star-btn');
  const chips       = container.querySelectorAll('.feedback-chip');
  const commentIn   = qs('#feedback-comment-input', container);

  let currentStars = 5;

  function toggleDialog() {
    const isOpen = dialog.classList.contains('feedback-dialog--open');
    if (isOpen) {
      dialog.classList.remove('feedback-dialog--open');
      dialog.setAttribute('aria-hidden', 'true');
    } else {
      dialog.classList.add('feedback-dialog--open');
      dialog.setAttribute('aria-hidden', 'false');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
  }

  if (triggerBtn) on(triggerBtn, 'click', toggleDialog);
  if (closeBtn)   on(closeBtn, 'click', toggleDialog);

  // Star rating handling
  starBtns.forEach((btn) => {
    on(btn, 'click', () => {
      currentStars = parseInt(btn.getAttribute('data-val'), 10) || 5;
      starBtns.forEach((s) => {
        const val = parseInt(s.getAttribute('data-val'), 10);
        s.classList.toggle('star-btn--active', val <= currentStars);
      });
    });
  });

  // Quick Chips
  chips.forEach((chip) => {
    on(chip, 'click', () => {
      if (commentIn) {
        commentIn.value = chip.getAttribute('data-text') || '';
        commentIn.focus();
      }
    });
  });

  // Form submit
  if (form) {
    on(form, 'submit', (e) => {
      e.preventDefault();
      const cat = qs('#feedback-cat-select', container)?.value;
      const comment = commentIn?.value.trim();

      // Store in localStorage
      const feedbackEntry = {
        rating: currentStars,
        category: cat,
        comment,
        timestamp: new Date().toISOString(),
      };
      const existing = JSON.parse(localStorage.getItem('agrisense_farmer_feedback') || '[]');
      existing.push(feedbackEntry);
      localStorage.setItem('agrisense_farmer_feedback', JSON.stringify(existing));

      if (bodyWrap) bodyWrap.style.display = 'none';
      if (successWrap) successWrap.style.display = 'flex';
      if (typeof lucide !== 'undefined') lucide.createIcons();

      setTimeout(() => {
        toggleDialog();
        // Reset after 1s
        setTimeout(() => {
          if (bodyWrap) bodyWrap.style.display = 'block';
          if (successWrap) successWrap.style.display = 'none';
          form.reset();
        }, 800);
      }, 2500);
    });
  }
}
