// Chat Controller
const Message = require('../models/Message');
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const { cloudinary } = require('../config/cloudinary');

/**
 * Send message
 */
const sendMessage = asyncHandler(async (req, res) => {
  const { content, groupId, recipientId, messageType, replyToId } = req.body;

  if (!content) {
    return sendError(res, 'Message content is required', 400);
  }

  if (!groupId && !recipientId) {
    return sendError(res, 'Please provide group or recipient', 400);
  }

  const message = await Message.create({
    sender: req.userId,
    content,
    group: groupId || null,
    recipient: recipientId || null,
    messageType: messageType || 'text',
    replyTo: replyToId || null,
  });

  await message.populate('sender', 'name profileImage email');

  sendSuccess(res, 'Message sent successfully', message, 201);
});

/**
 * Get group messages
 */
const getGroupMessages = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { page = 1, limit = 50 } = req.query;

  const skip = (page - 1) * limit;

  const messages = await Message.find({
    group: groupId,
    isDeleted: false,
  })
    .populate('sender', 'name profileImage email')
    .populate('mentioned', 'name profileImage email')
    .populate('replyTo')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Message.countDocuments({
    group: groupId,
    isDeleted: false,
  });

  const reversedMessages = messages.reverse();

  sendPaginatedSuccess(
    res,
    'Messages retrieved',
    reversedMessages,
    page,
    limit,
    total
  );
});

/**
 * Get direct messages
 */
const getDirectMessages = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { page = 1, limit = 50 } = req.query;

  const skip = (page - 1) * limit;

  const messages = await Message.find({
    $or: [
      { sender: req.userId, recipient: userId },
      { sender: userId, recipient: req.userId },
    ],
    isDeleted: false,
  })
    .populate('sender', 'name profileImage email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Message.countDocuments({
    $or: [
      { sender: req.userId, recipient: userId },
      { sender: userId, recipient: req.userId },
    ],
    isDeleted: false,
  });

  const reversedMessages = messages.reverse();

  sendPaginatedSuccess(
    res,
    'Messages retrieved',
    reversedMessages,
    page,
    limit,
    total
  );
});

/**
 * Edit message
 */
const editMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const { content } = req.body;

  if (!content) {
    return sendError(res, 'Message content is required', 400);
  }

  const message = await Message.findById(messageId);

  if (!message) {
    return sendError(res, 'Message not found', 404);
  }

  if (message.sender.toString() !== req.userId) {
    return sendError(res, 'Can only edit your own messages', 403);
  }

  message.content = content;
  message.isEdited = true;
  message.editedAt = new Date();

  await message.save();

  sendSuccess(res, 'Message updated successfully', message);
});

/**
 * Delete message
 */
const deleteMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;

  const message = await Message.findById(messageId);

  if (!message) {
    return sendError(res, 'Message not found', 404);
  }

  if (message.sender.toString() !== req.userId) {
    return sendError(res, 'Can only delete your own messages', 403);
  }

  message.isDeleted = true;
  message.content = '[Message deleted]';

  await message.save();

  sendSuccess(res, 'Message deleted successfully');
});

/**
 * Add reaction to message
 */
const addReaction = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const { emoji } = req.body;

  if (!emoji) {
    return sendError(res, 'Please provide emoji', 400);
  }

  const message = await Message.findById(messageId);

  if (!message) {
    return sendError(res, 'Message not found', 404);
  }

  if (!message.reactions.has(emoji)) {
    message.reactions.set(emoji, []);
  }

  const reactors = message.reactions.get(emoji);

  if (!reactors.includes(req.userId)) {
    reactors.push(req.userId);
  }

  message.reactions.set(emoji, reactors);
  await message.save();

  sendSuccess(res, 'Reaction added successfully', message);
});

/**
 * Remove reaction from message
 */
const removeReaction = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const { emoji } = req.body;

  const message = await Message.findById(messageId);

  if (!message) {
    return sendError(res, 'Message not found', 404);
  }

  if (message.reactions.has(emoji)) {
    const reactors = message.reactions.get(emoji);
    const index = reactors.indexOf(req.userId);

    if (index > -1) {
      reactors.splice(index, 1);
    }

    if (reactors.length === 0) {
      message.reactions.delete(emoji);
    } else {
      message.reactions.set(emoji, reactors);
    }
  }

  await message.save();

  sendSuccess(res, 'Reaction removed successfully', message);
});

module.exports = {
  sendMessage,
  getGroupMessages,
  getDirectMessages,
  editMessage,
  deleteMessage,
  addReaction,
  removeReaction,
};
