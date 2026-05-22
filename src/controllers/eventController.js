// Event Controller
const Event = require('../models/Event');
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const { sendEventReminders } = require('../services/notificationService');

/**
 * Create event
 */
const createEvent = asyncHandler(async (req, res) => {
  const { title, description, groupId, startTime, endTime, location, activity, cost } = req.body;

  if (!title || !groupId || !startTime || !endTime || !location) {
    return sendError(res, 'Please provide required fields', 400);
  }

  const event = await Event.create({
    title,
    description,
    group: groupId,
    creator: req.userId,
    startTime,
    endTime,
    location,
    activity: activity || 'other',
    cost: cost || 0,
    attendees: [
      {
        userId: req.userId,
        status: 'going',
        respondedAt: new Date(),
      },
    ],
  });

  await event.populate('creator', 'name profileImage');

  sendSuccess(res, 'Event created successfully', event, 201);
});

/**
 * Get event by ID
 */
const getEventById = asyncHandler(async (req, res) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId)
    .populate('creator', 'name profileImage email')
    .populate('attendees.userId', 'name profileImage email');

  if (!event) {
    return sendError(res, 'Event not found', 404);
  }

  sendSuccess(res, 'Event retrieved successfully', event);
});

/**
 * Update event
 */
const updateEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const { title, description, startTime, endTime, location, activity, cost } = req.body;

  const event = await Event.findById(eventId);

  if (!event) {
    return sendError(res, 'Event not found', 404);
  }

  // Check if user is creator
  if (event.creator.toString() !== req.userId) {
    return sendError(res, 'Only creator can update event', 403);
  }

  if (title) event.title = title;
  if (description) event.description = description;
  if (startTime) event.startTime = startTime;
  if (endTime) event.endTime = endTime;
  if (location) event.location = location;
  if (activity) event.activity = activity;
  if (cost !== undefined) event.cost = cost;

  await event.save();

  sendSuccess(res, 'Event updated successfully', event);
});

/**
 * RSVP to event
 */
const rsvpEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const { status } = req.body;

  if (!['interested', 'going', 'maybe', 'not_going'].includes(status)) {
    return sendError(res, 'Invalid status', 400);
  }

  const event = await Event.findById(eventId);

  if (!event) {
    return sendError(res, 'Event not found', 404);
  }

  // Find or create attendance record
  let attendee = event.attendees.find((a) => a.userId.toString() === req.userId);

  if (!attendee) {
    attendee = {
      userId: req.userId,
      status,
      respondedAt: new Date(),
    };
    event.attendees.push(attendee);
  } else {
    attendee.status = status;
    attendee.respondedAt = new Date();
  }

  await event.save();

  sendSuccess(res, 'RSVP updated successfully', event);
});

/**
 * Get group events
 */
const getGroupEvents = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { page = 1, limit = 10, status } = req.query;

  const skip = (page - 1) * limit;

  const filter = { group: groupId };
  if (status) filter.status = status;

  const events = await Event.find(filter)
    .populate('creator', 'name profileImage')
    .sort({ startTime: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Event.countDocuments(filter);

  sendPaginatedSuccess(res, 'Events retrieved', events, page, limit, total);
});

/**
 * Get user events
 */
const getUserEvents = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  const events = await Event.find({
    'attendees.userId': req.userId,
  })
    .populate('creator', 'name profileImage')
    .sort({ startTime: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Event.countDocuments({
    'attendees.userId': req.userId,
  });

  sendPaginatedSuccess(res, 'User events retrieved', events, page, limit, total);
});

/**
 * Send event reminders
 */
const sendEventRemindersHandler = asyncHandler(async (req, res) => {
  const { eventId } = req.params;

  const reminders = await sendEventReminders(eventId);

  sendSuccess(res, 'Event reminders sent', { remindersCount: reminders.length });
});

/**
 * Delete event
 */
const deleteEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId);

  if (!event) {
    return sendError(res, 'Event not found', 404);
  }

  if (event.creator.toString() !== req.userId) {
    return sendError(res, 'Only creator can delete event', 403);
  }

  event.status = 'cancelled';
  await event.save();

  sendSuccess(res, 'Event cancelled successfully');
});

module.exports = {
  createEvent,
  getEventById,
  updateEvent,
  rsvpEvent,
  getGroupEvents,
  getUserEvents,
  sendEventRemindersHandler,
  deleteEvent,
};
