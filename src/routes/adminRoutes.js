// Admin Routes
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/roleMiddleware');
const {
  getPlatformStats,
  getAllUsers,
  getUserEngagementStats,
  banUser,
  unbanUser,
  getAllReports,
  resolveReport,
  getAllFeedback,
  respondToFeedback,
  getGroupStats,
} = require('../controllers/adminController');

// All routes are protected and require admin role
router.use(authMiddleware);
router.use(requireAdmin);

// Analytics
router.get('/stats/platform', getPlatformStats);
router.get('/stats/user/:userId', getUserEngagementStats);
router.get('/stats/group/:groupId', getGroupStats);

// User management
router.get('/users', getAllUsers);
router.post('/users/:userId/ban', banUser);
router.post('/users/:userId/unban', unbanUser);

// Reports
router.get('/reports', getAllReports);
router.patch('/reports/:reportId', resolveReport);

// Feedback
router.get('/feedback', getAllFeedback);
router.post('/feedback/:feedbackId/respond', respondToFeedback);

module.exports = router;
