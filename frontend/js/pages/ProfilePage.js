/**
 * AgriSense — Farmer Profile Page
 *
 * Displays farmer details, land acreage, crop registry, and notification preferences.
 * Connected to backend API with live save functionality.
 */

import { fetchUserProfile, updateUserProfile } from '../services/userService.js';
import { on, qs } from '../utils/dom.js';

export async function render() {
  const profile = await fetchUserProfile();
  const farm = profile.farmDetails || {};

  return `
    <div class="profile-page" id="profile-page">

      <!-- Header Hero Card -->
      <div class="card profile-hero-card">
        <div class="profile-avatar-wrap">
          <img src="${profile.avatar}" alt="${profile.name}" class="profile-avatar-img">
          <span class="profile-plan-pill">${profile.plan}</span>
        </div>
        <div class="profile-hero-info">
          <div class="profile-hero-top">
            <h1 class="profile-name" id="profile-display-name">${profile.name}</h1>
            <span class="badge badge--success">Verified Farmer</span>
          </div>
          <p class="profile-role">${profile.role} • Member since ${profile.memberSince}</p>
          <p class="profile-location">
            <i data-lucide="map-pin"></i>
            <span id="profile-display-loc">${profile.location}</span>
          </p>
        </div>
      </div>

      <!-- Main Profile Grid -->
      <div class="profile-grid">

        <!-- Left: Edit Personal & Contact Details -->
        <div class="card profile-form-card">
          <div class="profile-card-header">
            <h2 class="profile-card-title">
              <i data-lucide="user-check"></i>
              Personal Information
            </h2>
          </div>

          <form id="profile-edit-form" class="profile-form">
            <div class="profile-form-group">
              <label for="prof-name" class="profile-lbl">Full Name</label>
              <input type="text" id="prof-name" class="profile-input" value="${profile.name}">
            </div>

            <div class="profile-form-row">
              <div class="profile-form-group">
                <label for="prof-phone" class="profile-lbl">Mobile Number</label>
                <input type="text" id="prof-phone" class="profile-input" value="${profile.phone}">
              </div>
              <div class="profile-form-group">
                <label for="prof-email" class="profile-lbl">Email Address</label>
                <input type="email" id="prof-email" class="profile-input" value="${profile.email}">
              </div>
            </div>

            <div class="profile-form-group">
              <label for="prof-location" class="profile-lbl">Farm / Residential Address</label>
              <input type="text" id="prof-location" class="profile-input" value="${profile.location}">
            </div>

            <button type="submit" class="btn btn--primary profile-save-btn" id="profile-save-btn">
              <i data-lucide="save"></i>
              Save Profile Changes
            </button>
            <span class="profile-save-msg" id="profile-save-msg"></span>
          </form>
        </div>

        <!-- Right: Farm & Plot Registry -->
        <div class="card profile-farm-card">
          <div class="profile-card-header">
            <h2 class="profile-card-title">
              <i data-lucide="sprout"></i>
              Farm & Land Details
            </h2>
          </div>

          <div class="profile-farm-specs">
            <div class="profile-spec-item">
              <span class="profile-spec-lbl">Total Landholding</span>
              <span class="profile-spec-val">${farm.totalArea || '14.5 Acres'}</span>
            </div>
            <div class="profile-spec-item">
              <span class="profile-spec-lbl">Soil Classification</span>
              <span class="profile-spec-val">${farm.soilType || 'Alluvial / Loamy'}</span>
            </div>
            <div class="profile-spec-item">
              <span class="profile-spec-lbl">Primary Crops</span>
              <span class="profile-spec-val">${(farm.primaryCrops || []).join(', ') || 'Wheat, Rice, Mustard'}</span>
            </div>
            <div class="profile-spec-item">
              <span class="profile-spec-lbl">Irrigation System</span>
              <span class="profile-spec-val">${farm.irrigationType || 'Tube-well + Drip'}</span>
            </div>
            <div class="profile-spec-item">
              <span class="profile-spec-lbl">Connected IoT Sensors</span>
              <span class="profile-spec-val text-brand">${farm.activeSensors || 4} Active Units</span>
            </div>
          </div>
        </div>

      </div>

    </div>`;
}

export function init(container) {
  const form    = qs('#profile-edit-form', container);
  const saveBtn = qs('#profile-save-btn', container);
  const saveMsg = qs('#profile-save-msg', container);
  const nameDisp = qs('#profile-display-name', container);
  const locDisp  = qs('#profile-display-loc', container);

  if (form) {
    on(form, 'submit', async (e) => {
      e.preventDefault();
      const name = qs('#prof-name', container)?.value || 'Divyansh Saini';
      const phone = qs('#prof-phone', container)?.value || '';
      const email = qs('#prof-email', container)?.value || '';
      const location = qs('#prof-location', container)?.value || '';

      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Saving...';
      }

      await updateUserProfile({ name, phone, email, location });

      if (nameDisp) nameDisp.textContent = name;
      if (locDisp) locDisp.textContent = location;

      // Update TopNavbar profile label live
      const topnavName = document.querySelector('.topnav-user-name');
      const topnavInit = document.querySelector('.topnav-avatar-initials');
      if (topnavName) topnavName.textContent = name;
      if (topnavInit) {
        topnavInit.textContent = name.split(' ').slice(0, 2).map(n => n[0].toUpperCase()).join('');
      }

      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<i data-lucide="check"></i> Saved!';
      }

      if (saveMsg) {
        saveMsg.textContent = 'Profile successfully saved to backend database.';
        setTimeout(() => { saveMsg.textContent = ''; }, 3000);
      }

      if (typeof lucide !== 'undefined') lucide.createIcons();
    });
  }
}
