// Group Controller
const Group = require('../models/Group');
const User = require('../models/User');
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const { cloudinary } = require('../config/cloudinary');
const { v4: uuidv4 } = require('uuid');

/**
 * Create group
 */
const createGroup = asyncHandler(async (req, res) => {
  const { name, description, theme, category, isPrivate, maxMembers } = req.body;

  if (!name) {
    return sendError(res, 'Group name is required', 400);
  }

  const invitationCode = uuidv4().slice(0, 8).toUpperCase();

  const group = await Group.create({
    name,
    description,
    theme,
    category,
    isPrivate: isPrivate || false,
    maxMembers: maxMembers || 50,
    creator: req.userId,
    invitationCode,
    members: [
      {
        userId: req.userId,
        role: 'admin',
      },
    ],
  });

  await group.populate('members.userId', 'name profileImage email');

  sendSuccess(res, 'Group created successfully', group, 201);
});

/**
 * Get group by ID
 */
const getGroupById = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const group = await Group.findById(groupId)
    .populate('creator', 'name profileImage email')
    .populate('members.userId', 'name profileImage interests');

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  sendSuccess(res, 'Group retrieved successfully', group);
});

/**
 * Update group
 */
const updateGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { name, description, theme, category } = req.body;

  const group = await Group.findById(groupId);

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  // Check if user is admin
  const memberRole = group.members.find((m) =>
    m.userId.toString() === req.userId
  )?.role;

  if (memberRole !== 'admin') {
    return sendError(res, 'Only admins can update group', 403);
  }

  if (name) group.name = name;
  if (description) group.description = description;
  if (theme) group.theme = theme;
  if (category) group.category = category;

  await group.save();

  sendSuccess(res, 'Group updated successfully', group);
});

/**
 * Upload group image
 */
const uploadGroupImage = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  if (!req.file) {
    return sendError(res, 'No file uploaded', 400);
  }

  const group = await Group.findById(groupId);

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  // Check if user is admin
  const memberRole = group.members.find((m) =>
    m.userId.toString() === req.userId
  )?.role;

  if (memberRole !== 'admin') {
    return sendError(res, 'Only admins can update group', 403);
  }

  // Upload to Cloudinary
  const uploadStream = cloudinary.uploader.upload_stream(
    {
      folder: 'weekend-planning/groups',
      resource_type: 'auto',
    },
    async (error, result) => {
      if (error) {
        return sendError(res, 'Image upload failed', 500);
      }

      group.groupImage = result.secure_url;
      await group.save();

      sendSuccess(res, 'Group image uploaded successfully', {
        groupImage: group.groupImage,
      });
    }
  );

  uploadStream.end(req.file.buffer);
});

/**
 * Join group
 */
const joinGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { invitationCode } = req.body;

  const group = await Group.findById(groupId);

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  // Check if user is already a member
  if (group.members.some((m) => m.userId.toString() === req.userId)) {
    return sendError(res, 'Already a member of this group', 400);
  }

  // Check if private and invitation code required
  if (group.isPrivate && group.invitationCode !== invitationCode) {
    return sendError(res, 'Invalid invitation code', 400);
  }

  // Check max members
  if (group.members.length >= group.maxMembers) {
    return sendError(res, 'Group is full', 400);
  }

  group.members.push({
    userId: req.userId,
    role: 'member',
  });

  await group.save();
  await group.populate('members.userId', 'name profileImage email');

  sendSuccess(res, 'Joined group successfully', group);
});

/**
 * Leave group
 */
const leaveGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const group = await Group.findById(groupId);

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  const memberIndex = group.members.findIndex(
    (m) => m.userId.toString() === req.userId
  );

  if (memberIndex === -1) {
    return sendError(res, 'Not a member of this group', 400);
  }

  // If last member is admin, cannot leave
  const adminMembers = group.members.filter((m) => m.role === 'admin');
  if (adminMembers.length === 1 && adminMembers[0].userId.toString() === req.userId) {
    return sendError(res, 'Cannot leave group as sole admin', 400);
  }

  group.members.splice(memberIndex, 1);
  await group.save();

  sendSuccess(res, 'Left group successfully');
});

/**
 * Invite member
 */
const inviteMember = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { userId } = req.body;

  const group = await Group.findById(groupId);
  const userToInvite = await User.findById(userId);

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  if (!userToInvite) {
    return sendError(res, 'User not found', 404);
  }

  // Check if user is admin
  const memberRole = group.members.find((m) =>
    m.userId.toString() === req.userId
  )?.role;

  if (memberRole !== 'admin' && memberRole !== 'moderator') {
    return sendError(res, 'Only admins/moderators can invite', 403);
  }

  // Send notification
  const { notificationService } = require('../services/notificationService');
  await notificationService.sendGroupInvitation(userId, groupId);

  sendSuccess(res, 'Invitation sent successfully');
});

/**
 * Remove member
 */
const removeMember = asyncHandler(async (req, res) => {
  const { groupId, memberId } = req.params;

  const group = await Group.findById(groupId);

  if (!group) {
    return sendError(res, 'Group not found', 404);
  }

  // Check if user is admin
  const memberRole = group.members.find((m) =>
    m.userId.toString() === req.userId
  )?.role;

  if (memberRole !== 'admin') {
    return sendError(res, 'Only admins can remove members', 403);
  }

  const memberIndex = group.members.findIndex(
    (m) => m.userId.toString() === memberId
  );

  if (memberIndex === -1) {
    return sendError(res, 'Member not found', 404);
  }

  group.members.splice(memberIndex, 1);
  await group.save();

  sendSuccess(res, 'Member removed successfully');
});

/**
 * Get user groups
 */
const getUserGroups = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  const groups = await Group.find({ 'members.userId': req.userId })
    .populate('creator', 'name')
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Group.countDocuments({ 'members.userId': req.userId });

  sendPaginatedSuccess(res, 'Groups retrieved', groups, page, limit, total);
});

/**
 * Search groups
 */
const searchGroups = asyncHandler(async (req, res) => {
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

  const groups = await Group.find(filter)
    .populate('creator', 'name profileImage')
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Group.countDocuments(filter);

  sendPaginatedSuccess(res, 'Groups found', groups, page, limit, total);
});

module.exports = {
  createGroup,
  getGroupById,
  updateGroup,
  uploadGroupImage,
  joinGroup,
  leaveGroup,
  inviteMember,
  removeMember,
  getUserGroups,
  searchGroups,
};
