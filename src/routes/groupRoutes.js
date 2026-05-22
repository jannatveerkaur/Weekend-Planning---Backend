// Group Routes
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { uploadMiddleware } = require('../middleware/uploadMiddleware');
const {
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
} = require('../controllers/groupController');

// All routes are protected
router.use(authMiddleware);

// Group management
router.post('/', createGroup);
router.get('/search', searchGroups);
router.get('/user/my-groups', getUserGroups);
router.get('/:groupId', getGroupById);
router.patch('/:groupId', updateGroup);
router.post('/:groupId/image', uploadMiddleware('groupImage'), uploadGroupImage);

// Member management
router.post('/:groupId/join', joinGroup);
router.post('/:groupId/leave', leaveGroup);
router.post('/:groupId/invite', inviteMember);
router.delete('/:groupId/member/:memberId', removeMember);

module.exports = router;
