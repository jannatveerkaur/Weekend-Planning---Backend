// Admin Controller
const User = require('../models/User');
const Group = require('../models/Group');
const Event = require('../models/Event');
const Report = require('../models/Report');
const Feedback = require('../models/Feedback');
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const {
  getPlatformAnalytics,
  getUserEngagement,
  getGroupAnalytics,
  getEventAnalytics,
} = require('../services/analyticsService');

/**
 * Get platform analytics
 */
const getPlatformStats = asyncHandler(async (req, res) => {
  const stats = await getPlatformAnalytics();

  sendSuccess(res, 'Platform statistics retrieved', stats);
});

/**
 * Get all users
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, status } = req.query;
  const skip = (page - 1) * limit;

  const filter = {};
  if (role) filter.role = role;
  if (status) filter.accountStatus = status;

  const users = await User.find(filter)
    .skip(skip)
    .limit(parseInt(limit))
    .select('-password -otpCode -resetPasswordToken');

  const total = await User.countDocuments(filter);

  sendPaginatedSuccess(res, 'Users retrieved', users, page, limit, total);
});

/**
 * Get user engagement
 */
const getUserEngagementStats = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const engagement = await getUserEngagement(userId);

  sendSuccess(res, 'User engagement retrieved', engagement);
});

/**
 * Ban user
 */
const banUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { reason } = req.body;

  const user = await User.findById(userId);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  user.accountStatus = 'banned';
  await user.save();

  sendSuccess(res, 'User banned successfully', {
    userId,
    reason,
  });
});

/**
 * Unban user
 */
const unbanUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  user.accountStatus = 'active';
  await user.save();

  sendSuccess(res, 'User unbanned successfully');
});

/**
 * Get all reports
 */
const getAllReports = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const skip = (page - 1) * limit;

  const filter = {};
  if (status) filter.status = status;

  const reports = await Report.find(filter)
    .populate('reporter', 'name email')
    .populate('reportedUser', 'name email')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  const total = await Report.countDocuments(filter);

  sendPaginatedSuccess(res, 'Reports retrieved', reports, page, limit, total);
});

/**
 * Resolve report
 */
const resolveReport = asyncHandler(async (req, res) => {
  const { reportId } = req.params;
  const { action, resolution } = req.body;

  const report = await Report.findById(reportId);

  if (!report) {
    return sendError(res, 'Report not found', 404);
  }

  report.status = 'resolved';
  report.action = action;
  report.resolution = {
    message: resolution,
    decidedBy: req.userId,
    decidedAt: new Date(),
  };

  await report.save();

  sendSuccess(res, 'Report resolved successfully');
});

/**
 * Get all feedback
 */
const getAllFeedback = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const skip = (page - 1) * limit;

  const filter = {};
  if (status) filter.status = status;

  const feedback = await Feedback.find(filter)
    .populate('user', 'name email')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  const total = await Feedback.countDocuments(filter);

  sendPaginatedSuccess(res, 'Feedback retrieved', feedback, page, limit, total);
});

/**
 * Respond to feedback
 */
const respondToFeedback = asyncHandler(async (req, res) => {
  const { feedbackId } = req.params;
  const { message } = req.body;

  const feedback = await Feedback.findById(feedbackId);

  if (!feedback) {
    return sendError(res, 'Feedback not found', 404);
  }

  feedback.response = {
    message,
    respondedBy: req.userId,
    respondedAt: new Date(),
  };

  feedback.status = 'reviewed';
  await feedback.save();

  sendSuccess(res, 'Response sent successfully');
});

/**
 * Get group analytics
 */
const getGroupStats = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const stats = await getGroupAnalytics(groupId);

  sendSuccess(res, 'Group statistics retrieved', stats);
});

module.exports = {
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
};
