// Activity Routes
const express = require('express');
const router = express.Router();
const { authMiddleware, optionalAuth } = require('../middleware/authMiddleware');
const {
  createActivity,
  getActivityById,
  getRecommended,
  getTrending,
  getNearby,
  searchActivities,
  addReview,
  updateActivity,
} = require('../controllers/activityController');

// Public routes (optional auth for recommendations)
router.get('/search', searchActivities);
router.get('/trending', getTrending);
router.get('/nearby', getNearby);

// Optional auth routes
router.get('/recommended', optionalAuth, getRecommended);
router.get('/:activityId', getActivityById);

// Protected routes
router.use(authMiddleware);

router.post('/', createActivity);
router.patch('/:activityId', updateActivity);
router.post('/:activityId/review', addReview);

module.exports = router;
