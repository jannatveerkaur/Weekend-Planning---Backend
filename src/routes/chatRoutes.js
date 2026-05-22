// Chat Routes
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { uploadMiddleware } = require('../middleware/uploadMiddleware');
const {
  sendMessage,
  getGroupMessages,
  getDirectMessages,
  editMessage,
  deleteMessage,
  addReaction,
  removeReaction,
} = require('../controllers/chatController');

// All routes are protected
router.use(authMiddleware);

// Message management
router.post('/', uploadMiddleware('media'), sendMessage);
router.get('/group/:groupId', getGroupMessages);
router.get('/direct/:userId', getDirectMessages);
router.patch('/:messageId', editMessage);
router.delete('/:messageId', deleteMessage);

// Reactions
router.post('/:messageId/reaction', addReaction);
router.delete('/:messageId/reaction', removeReaction);

module.exports = router;
