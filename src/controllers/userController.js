// User Controller
const User = require('../models/User');
const { sendSuccess, sendError, sendPaginatedSuccess } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const { cloudinary } = require('../config/cloudinary');

/**
 * Update user profile
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, interests, location, locationName, phoneNumber } = req.body;

  const user = await User.findById(req.userId);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  // Update fields
  if (name) user.name = name;
  if (bio) user.bio = bio;
  if (interests) user.interests = interests;
  if (location) user.location = location;
  if (locationName) user.locationName = locationName;
  if (phoneNumber) user.phoneNumber = phoneNumber;

  await user.save();

  sendSuccess(res, 'Profile updated successfully', user);
});

/**
 * Upload profile image
 */
const uploadProfileImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return sendError(res, 'No file uploaded', 400);
  }

  const user = await User.findById(req.userId);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  // Upload to Cloudinary
  const uploadStream = cloudinary.uploader.upload_stream(
    {
      folder: 'weekend-planning/profiles',
      resource_type: 'auto',
    },
    async (error, result) => {
      if (error) {
        return sendError(res, 'Image upload failed', 500);
      }

      user.profileImage = result.secure_url;
      await user.save();

      sendSuccess(res, 'Profile image uploaded successfully', {
        profileImage: user.profileImage,
      });
    }
  );

  uploadStream.end(req.file.buffer);
});

/**
 * Get user by ID
 */
const getUserById = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId)
    .populate('friends', 'name profileImage interests')
    .populate('followers', 'name profileImage')
    .populate('following', 'name profileImage')
    .select('-password -otpCode -resetPasswordToken');

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  sendSuccess(res, 'User retrieved successfully', user);
});

/**
 * Search users
 */
const searchUsers = asyncHandler(async (req, res) => {
  const { query, page = 1, limit = 10 } = req.query;

  if (!query) {
    return sendError(res, 'Please provide search query', 400);
  }

  const skip = (page - 1) * limit;

  const users = await User.find({
    $or: [
      { name: { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } },
    ],
    accountStatus: 'active',
  })
    .select('-password -otpCode -resetPasswordToken')
    .skip(skip)
    .limit(parseInt(limit));

  const total = await User.countDocuments({
    $or: [
      { name: { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } },
    ],
    accountStatus: 'active',
  });

  sendPaginatedSuccess(res, 'Users found', users, page, limit, total);
});

/**
 * Add friend
 */
const addFriend = asyncHandler(async (req, res) => {
  const { friendId } = req.body;

  if (!friendId) {
    return sendError(res, 'Please provide friend ID', 400);
  }

  const user = await User.findById(req.userId);
  const friend = await User.findById(friendId);

  if (!friend) {
    return sendError(res, 'Friend not found', 404);
  }

  // Check if already friends
  if (user.friends.includes(friendId)) {
    return sendError(res, 'Already friends', 400);
  }

  user.friends.push(friendId);
  friend.friends.push(req.userId);

  await user.save();
  await friend.save();

  sendSuccess(res, 'Friend added successfully', {
    friends: user.friends.length,
  });
});

/**
 * Remove friend
 */
const removeFriend = asyncHandler(async (req, res) => {
  const { friendId } = req.body;

  const user = await User.findById(req.userId);
  const friend = await User.findById(friendId);

  if (!friend) {
    return sendError(res, 'Friend not found', 404);
  }

  user.friends = user.friends.filter((id) => id.toString() !== friendId);
  friend.friends = friend.friends.filter((id) => id.toString() !== req.userId);

  await user.save();
  await friend.save();

  sendSuccess(res, 'Friend removed successfully');
});

/**
 * Follow user
 */
const followUser = asyncHandler(async (req, res) => {
  const { userId: targetUserId } = req.params;

  if (targetUserId === req.userId) {
    return sendError(res, 'Cannot follow yourself', 400);
  }

  const user = await User.findById(req.userId);
  const targetUser = await User.findById(targetUserId);

  if (!targetUser) {
    return sendError(res, 'User not found', 404);
  }

  if (user.following.includes(targetUserId)) {
    return sendError(res, 'Already following', 400);
  }

  user.following.push(targetUserId);
  targetUser.followers.push(req.userId);

  await user.save();
  await targetUser.save();

  sendSuccess(res, 'User followed successfully');
});

/**
 * Unfollow user
 */
const unfollowUser = asyncHandler(async (req, res) => {
  const { userId: targetUserId } = req.params;

  const user = await User.findById(req.userId);
  const targetUser = await User.findById(targetUserId);

  if (!targetUser) {
    return sendError(res, 'User not found', 404);
  }

  user.following = user.following.filter((id) => id.toString() !== targetUserId);
  targetUser.followers = targetUser.followers.filter(
    (id) => id.toString() !== req.userId
  );

  await user.save();
  await targetUser.save();

  sendSuccess(res, 'User unfollowed successfully');
});

/**
 * Get friends list
 */
const getFriendsList = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  const user = await User.findById(req.userId)
    .populate({
      path: 'friends',
      select: 'name profileImage interests',
      options: { skip, limit: parseInt(limit) },
    });

  sendPaginatedSuccess(
    res,
    'Friends retrieved',
    user.friends,
    page,
    limit,
    user.friends.length
  );
});

/**
 * Get suggested friends
 */
const getSuggestedFriends = asyncHandler(async (req, res) => {
  const { recommendationService } = require('../services/recommendationService');
  
  const recommendations = await recommendationService.getFriendRecommendations(req.userId, 10);

  sendSuccess(res, 'Suggested friends retrieved', recommendations);
});

/**
 * Update settings
 */
const updateSettings = asyncHandler(async (req, res) => {
  const { emailNotifications, pushNotifications, privateProfile } = req.body;

  const user = await User.findById(req.userId);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  if (emailNotifications !== undefined) {
    user.settings.emailNotifications = emailNotifications;
  }

  if (pushNotifications !== undefined) {
    user.settings.pushNotifications = pushNotifications;
  }

  if (privateProfile !== undefined) {
    user.settings.privateProfile = privateProfile;
  }

  await user.save();

  sendSuccess(res, 'Settings updated successfully', user.settings);
});

module.exports = {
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
};
