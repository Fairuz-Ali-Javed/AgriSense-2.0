
const db = require('../config/database');

exports.getProfile = (req, res) => {
  const profile = db.getProfile();
  return res.json(profile);
};

exports.updateProfile = (req, res) => {
  const profileData = req.body || {};
  const updatedProfile = db.updateProfile(profileData);
  return res.json(updatedProfile);
};
