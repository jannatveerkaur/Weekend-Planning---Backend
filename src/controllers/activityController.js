// Activity Controller
const Activity = require('../models/Activity');
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const { getNearbyActivities, getActivityRecommendations, getTrendingActivities } = require('../services/recommendationService');

/**
 * Create activity
 */
const createActivity = asyncHandler(async (req, res) => {
  const { name, description, category, location, address, cost, costLevel, tags, coordinates } = req.body;

  if (!name || !category || !location) {
    return sendError(res, 'Please provide required fields', 400);
  }

  const activity = await Activity.create({
    name,
    description,
    category,
    location,
    address,
    cost: cost || 0,
    costLevel: costLevel || 'moderate',
    tags: tags || [],
    location: {
      type: 'Point',
      coordinates: coordinates || [0, 0],
    },
    source: 'manual_entry',
  });

  sendSuccess(res, 'Activity created successfully', activity, 201);
});

/**
 * Get activity by ID
 */
const getActivityById = asyncHandler(async (req, res) => {
  const { activityId } = req.params;

  const activity = await Activity.findById(activityId);

  if (!activity) {
    return sendError(res, 'Activity not found', 404);
  }

  sendSuccess(res, 'Activity retrieved successfully', activity);
});

/**
 * Get recommended activities
 */
const getRecommended = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const activities = await getActivityRecommendations(req.userId, parseInt(limit));

  sendSuccess(res, 'Recommended activities retrieved', activities);
});

/**
 * Get trending activities
 */
const getTrending = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const activities = await getTrendingActivities(parseInt(limit));

  sendSuccess(res, 'Trending activities retrieved', activities);
});

/**
 * Get nearby activities
 */
const getNearby = asyncHandler(async (req, res) => {
  const { longitude, latitude, radius = 5, limit = 10 } = req.query;

  if (!longitude || !latitude) {
    return sendError(res, 'Please provide coordinates', 400);
  }

  const coordinates = [parseFloat(longitude), parseFloat(latitude)];

  const activities = await getNearbyActivities(coordinates, parseInt(radius), parseInt(limit));

  sendSuccess(res, 'Nearby activities retrieved', activities);
});

/**
 * Search activities
 */
const searchActivities = asyncHandler(async (req, res) => {
  const { query, category, page = 1, limit = 10 } = req.query;

  const filter = { status: 'active' };

  if (query) {
    filter.$or = [
      { name: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } },
    ];
  }

  if (category) {
    filter.category = category;
  }

  const skip = (page - 1) * limit;

  const activities = await Activity.find(filter)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Activity.countDocuments(filter);

  sendPaginatedSuccess(res, 'Activities found', activities, page, limit, total);
});

/**
 * Add review to activity
 */
const addReview = asyncHandler(async (req, res) => {
  const { activityId } = req.params;
  const { rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return sendError(res, 'Please provide rating between 1 and 5', 400);
  }

  const activity = await Activity.findById(activityId);

  if (!activity) {
    return sendError(res, 'Activity not found', 404);
  }

  const review = {
    userId: req.userId,
    rating,
    comment,
    date: new Date(),
  };

  activity.reviews.push(review);

  // Update average rating
  const totalRating = activity.reviews.reduce((sum, r) => sum + r.rating, 0);
  activity.rating = totalRating / activity.reviews.length;
  activity.reviewCount = activity.reviews.length;

  await activity.save();

  sendSuccess(res, 'Review added successfully', activity);
});

/**
 * Update activity
 */
const updateActivity = asyncHandler(async (req, res) => {
  const { activityId } = req.params;
  const { name, description, category, cost, costLevel, tags } = req.body;

  const activity = await Activity.findById(activityId);

  if (!activity) {
    return sendError(res, 'Activity not found', 404);
  }

  if (name) activity.name = name;
  if (description) activity.description = description;
  if (category) activity.category = category;
  if (cost !== undefined) activity.cost = cost;
  if (costLevel) activity.costLevel = costLevel;
  if (tags) activity.tags = tags;

  await activity.save();

  sendSuccess(res, 'Activity updated successfully', activity);
});

module.exports = {
  createActivity,
  getActivityById,
  getRecommended,
  getTrending,
  getNearby,
  searchActivities,
  addReview,
  updateActivity,
};
