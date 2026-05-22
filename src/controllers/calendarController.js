// Calendar Controller
const { sendSuccess, sendError } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const {
  getGroupAvailability,
  optimizeMeetingTime,
  detectConflicts,
} = require('../services/schedulingService');

/**
 * Get group availability
 */
const getGroupAvailabilitySlots = asyncHandler(async (req, res) => {
  const { groupId, dayOfWeek, slotDuration = 60 } = req.query;

  if (!groupId || !dayOfWeek) {
    return sendError(res, 'Please provide groupId and dayOfWeek', 400);
  }

  const Group = require('../models/Group');
  const group = await Group.findById(groupId);

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  const memberIds = group.members.map((m) => m.userId);

  const availability = await getGroupAvailability(
    memberIds,
    dayOfWeek,
    parseInt(slotDuration)
  );

  sendSuccess(res, 'Group availability retrieved', availability);
});

/**
 * Optimize meeting time
 */
const optimizeMeetingTimeHandler = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const Group = require('../models/Group');
  const group = await Group.findById(groupId);

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  const memberIds = group.members.map((m) => m.userId);

  const optimalSlots = await optimizeMeetingTime(memberIds);

  sendSuccess(res, 'Meeting optimization retrieved', optimalSlots);
});

/**
 * Detect scheduling conflicts
 */
const detectSchedulingConflicts = asyncHandler(async (req, res) => {
  const { groupId, proposedTime } = req.body;

  if (!groupId || !proposedTime) {
    return sendError(res, 'Please provide groupId and proposedTime', 400);
  }

  const Group = require('../models/Group');
  const group = await Group.findById(groupId);

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  const memberIds = group.members.map((m) => m.userId);

  const conflicts = await detectConflicts(memberIds, proposedTime);

  sendSuccess(res, 'Conflicts detected', {
    hasConflicts: conflicts.length > 0,
    conflicts,
  });
});

module.exports = {
  getGroupAvailabilitySlots,
  optimizeMeetingTimeHandler,
  detectSchedulingConflicts,
};
