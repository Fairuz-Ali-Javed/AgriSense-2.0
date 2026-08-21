const db = require('../config/database');

exports.submitFeedback = (req, res) => {
  try {
    const { rating, category, comment } = req.body;
    if (rating === undefined) {
      return res.status(400).json({ message: 'Rating is required' });
    }
    const feedback = db.addFeedback({ rating, category, comment });
    return res.status(201).json({ message: 'Feedback stored successfully', feedback });
  } catch (error) {
    console.error('[FeedbackController] Error storing feedback:', error);
    return res.status(500).json({ message: 'Failed to store feedback', error: error.message });
  }
};

exports.getFeedbacks = (req, res) => {
  try {
    const feedbacks = db.getFeedbacks();
    return res.json(feedbacks);
  } catch (error) {
    console.error('[FeedbackController] Error fetching feedback:', error);
    return res.status(500).json({ message: 'Failed to fetch feedback', error: error.message });
  }
};
