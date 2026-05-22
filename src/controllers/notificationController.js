// Notification Controller
const Notification = require('../models/Notification');
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const { markAsRead, deleteNotification, getUnreadCount } = require('../services/notificationService');

/**
 * Get user notifications
 */
const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  const notifications = await Notification.find({ recipient: req.userId })
    .populate('sender', 'name profileImage')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Notification.countDocuments({ recipient: req.userId });

  sendPaginatedSuccess(res, 'Notifications retrieved', notifications, page, limit, total);
});

/**
 * Mark notifications as read
 */
const markNotificationsAsRead = asyncHandler(async (req, res) => {
  const { notificationIds } = req.body;

  if (!notificationIds || !Array.isArray(notificationIds)) {
    return sendError(res, 'Please provide notification IDs', 400);
  }

  const result = await markAsRead(notificationIds);

  sendSuccess(res, 'Notifications marked as read', result);
});

/**
 * Get unread count
 */
const getUnreadNotificationsCount = asyncHandler(async (req, res) => {
  const count = await getUnreadCount(req.userId);

  sendSuccess(res, 'Unread count retrieved', { unreadCount: count });
});

/**
 * Delete notification
 */
const deleteNotificationById = asyncHandler(async (req, res) => {
  const { notificationId } = req.params;

  const notification = await Notification.findById(notificationId);

  if (!notification) {
    return sendError(res, 'Notification not found', 404);
  }

  if (notification.recipient.toString() !== req.userId) {
    return sendError(res, 'Can only delete your own notifications', 403);
  }

  await deleteNotification(notificationId);

  sendSuccess(res, 'Notification deleted');
});

/**
 * Clear all notifications
 */
const clearAllNotifications = asyncHandler(async (req, res) => {
  await Notification.deleteMany({ recipient: req.userId });

  sendSuccess(res, 'All notifications cleared');
});

module.exports = {
  getNotifications,
  markNotificationsAsRead,
  getUnreadNotificationsCount,
  deleteNotificationById,
  clearAllNotifications,
};
