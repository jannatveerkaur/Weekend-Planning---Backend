// User Routes
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { uploadMiddleware } = require('../middleware/uploadMiddleware');
const {
  updateProfile,
  uploadProfileImage,
  getUserById,
  searchUsers,
  addFriend,
  removeFriend,
  followUser,
  unfollowUser,
  getFriendsList,
  getSuggestedFriends,
  updateSettings,
} = require('../controllers/userController');

// All routes are protected
router.use(authMiddleware);

// Profile routes
router.patch('/profile', updateProfile);
router.post('/profile/image', uploadMiddleware('profileImage'), uploadProfileImage);
router.get('/friends', getFriendsList);
router.get('/suggested-friends', getSuggestedFriends);
router.patch('/settings', updateSettings);

// User search and lookup
router.get('/search', searchUsers);
router.get('/:userId', getUserById);

// Friend management
router.post('/friends/add', addFriend);
router.post('/friends/remove', removeFriend);

// Follow system
router.post('/:userId/follow', followUser);
router.post('/:userId/unfollow', unfollowUser);

module.exports = router;
