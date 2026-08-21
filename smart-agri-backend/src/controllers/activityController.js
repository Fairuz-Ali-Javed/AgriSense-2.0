
const db = require('../config/database');

exports.getActivity = (req, res) => {
  const activity = db.getActivity();
  return res.json(activity);
};
