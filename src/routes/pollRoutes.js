// Poll Routes
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { pollLimiter } = require('../middleware/rateLimitMiddleware');
const {
  createPoll,
  getPollById,
  voteOnPoll,
  getGroupPolls,
  closePoll,
  deletePoll,
} = require('../controllers/pollController');

// All routes are protected
router.use(authMiddleware);

// Poll management
router.post('/', createPoll);
router.get('/:pollId', getPollById);
router.patch('/:pollId/close', closePoll);
router.delete('/:pollId', deletePoll);

// Voting
router.post('/:pollId/vote', pollLimiter, voteOnPoll);

// Group polls
router.get('/group/:groupId', getGroupPolls);

module.exports = router;
