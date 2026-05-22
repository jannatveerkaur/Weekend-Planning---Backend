// Poll Controller
const Poll = require('../models/Poll');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const { v4: uuidv4 } = require('uuid');

/**
 * Create poll
 */
const createPoll = asyncHandler(async (req, res) => {
  const { title, description, groupId, pollType, options, expiresAt, isMultipleChoice } = req.body;

  if (!title || !groupId || !options || options.length < 2) {
    return sendError(res, 'Please provide required fields', 400);
  }

  const formattedOptions = options.map((option) => ({
    _id: new uuidv4(),
    text: option.text,
    votes: 0,
    voters: [],
    timestamp: new Date(),
  }));

  const poll = await Poll.create({
    title,
    description,
    group: groupId,
    creator: req.userId,
    pollType: pollType || 'activity',
    options: formattedOptions,
    expiresAt: expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000),
    isMultipleChoice: isMultipleChoice || false,
  });

  await poll.populate('creator', 'name profileImage');

  sendSuccess(res, 'Poll created successfully', poll, 201);
});

/**
 * Get poll by ID
 */
const getPollById = asyncHandler(async (req, res) => {
  const { pollId } = req.params;

  const poll = await Poll.findById(pollId)
    .populate('creator', 'name profileImage')
    .populate('options.voters', 'name profileImage');

  if (!poll) {
    return sendError(res, 'Poll not found', 404);
  }

  sendSuccess(res, 'Poll retrieved successfully', poll);
});

/**
 * Vote on poll
 */
const voteOnPoll = asyncHandler(async (req, res) => {
  const { pollId } = req.params;
  const { optionIds } = req.body;

  if (!optionIds || !Array.isArray(optionIds)) {
    return sendError(res, 'Please provide valid option IDs', 400);
  }

  const poll = await Poll.findById(pollId);

  if (!poll) {
    return sendError(res, 'Poll not found', 404);
  }

  // Check if poll is expired
  if (new Date() > poll.expiresAt) {
    return sendError(res, 'Poll has expired', 400);
  }

  // Check vote limit
  if (!poll.isMultipleChoice && optionIds.length > 1) {
    return sendError(res, 'Multiple votes not allowed for this poll', 400);
  }

  if (optionIds.length > poll.maxVotesPerUser) {
    return sendError(res, `Maximum ${poll.maxVotesPerUser} votes allowed`, 400);
  }

  // Check if already voted
  const hasVoted = poll.options.some((option) =>
    option.voters.includes(req.userId)
  );

  if (hasVoted && !poll.isMultipleChoice) {
    return sendError(res, 'Already voted on this poll', 400);
  }

  // Add votes
  for (const optionId of optionIds) {
    const option = poll.options.find((o) => o._id.toString() === optionId);

    if (!option) {
      return sendError(res, 'Invalid option', 400);
    }

    // Remove previous vote if changing vote
    if (hasVoted && option.voters.includes(req.userId)) {
      option.voters = option.voters.filter((v) => v.toString() !== req.userId);
      option.votes -= 1;
      poll.totalVotes -= 1;
    } else if (!option.voters.includes(req.userId)) {
      option.voters.push(req.userId);
      option.votes += 1;
      poll.totalVotes += 1;
    }
  }

  await poll.save();

  sendSuccess(res, 'Vote recorded successfully', poll);
});

/**
 * Get group polls
 */
const getGroupPolls = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  const skip = (page - 1) * limit;

  const polls = await Poll.find({ group: groupId })
    .populate('creator', 'name profileImage')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Poll.countDocuments({ group: groupId });

  res.status(200).json({
    success: true,
    message: 'Polls retrieved successfully',
    data: polls,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * Close poll
 */
const closePoll = asyncHandler(async (req, res) => {
  const { pollId } = req.params;

  const poll = await Poll.findById(pollId);

  if (!poll) {
    return sendError(res, 'Poll not found', 404);
  }

  // Check if user is creator
  if (poll.creator.toString() !== req.userId) {
    return sendError(res, 'Only creator can close poll', 403);
  }

  poll.status = 'closed';
  await poll.save();

  sendSuccess(res, 'Poll closed successfully', poll);
});

/**
 * Delete poll
 */
const deletePoll = asyncHandler(async (req, res) => {
  const { pollId } = req.params;

  const poll = await Poll.findById(pollId);

  if (!poll) {
    return sendError(res, 'Poll not found', 404);
  }

  // Check if user is creator
  if (poll.creator.toString() !== req.userId) {
    return sendError(res, 'Only creator can delete poll', 403);
  }

  await Poll.findByIdAndDelete(pollId);

  sendSuccess(res, 'Poll deleted successfully');
});

module.exports = {
  createPoll,
  getPollById,
  voteOnPoll,
  getGroupPolls,
  closePoll,
  deletePoll,
};
