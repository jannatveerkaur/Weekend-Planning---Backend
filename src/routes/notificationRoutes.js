// Notification Routes
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  getNotifications,
  markNotificationsAsRead,
  getUnreadNotificationsCount,
  deleteNotificationById,
  clearAllNotifications,
} = require('../controllers/notificationController');

// All routes are protected
router.use(authMiddleware);

// Notification management
router.get('/', getNotifications);
router.get('/unread/count', getUnreadNotificationsCount);
router.post('/mark-read', markNotificationsAsRead);
router.delete('/:notificationId', deleteNotificationById);
router.delete('/', clearAllNotifications);

module.exports = router;
