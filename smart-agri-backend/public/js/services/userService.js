
import { api } from './api.js';

export async function fetchUserProfile() {
  const localProfile = localStorage.getItem('agrisense_profile');
  if (localProfile) {
    try {
      return JSON.parse(localProfile);
    } catch (e) {}
  }

  try {
    return await api.get('/user/profile');
  } catch (err) {
    return {
      name: 'Divyansh Saini',
      role: 'Farmer & Landowner',
      phone: '+91 98765 43210',
      email: 'divyansh.saini@agrisense.in',
      location: 'Kanpur Nagar, Uttar Pradesh, India',
      avatar: 'assets/farmer-premium.jpg',
      memberSince: 'March 2024',
      plan: 'AgriSense Pro',
      farmDetails: {
        totalArea: '14.5 Acres',
        soilType: 'Alluvial / Loamy Soil',
        primaryCrops: ['Wheat', 'Rice (Paddy)', 'Mustard'],
        irrigationType: 'Tube-well with Drip System',
        activeSensors: 4,
      },
    };
  }
}

export async function updateUserProfile(profileData) {
  try {
    return await api.put('/user/profile', profileData);
  } catch (err) {
    console.warn('[userService] Local fallback for profile update');
    return profileData;
  }
}
