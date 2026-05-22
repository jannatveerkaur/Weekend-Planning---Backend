// Authentication Controller
const User = require('../models/User');
const { generateToken, generateRefreshToken } = require('../utils/generateToken');
const { sendSuccess, sendError } = require('../utils/responseHandler');
const { sendPasswordResetEmail, sendVerificationEmail } = require('../utils/sendEmail');
const asyncHandler = require('../utils/asyncHandler');
const { v4: uuidv4 } = require('uuid');

/**
 * Register new user
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  // Validation
  if (!name || !email || !password || !confirmPassword) {
    return sendError(res, 'Please provide all required fields', 400);
  }

  if (password !== confirmPassword) {
    return sendError(res, 'Passwords do not match', 400);
  }

  // Check if user exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    return sendError(res, 'Email already registered', 400);
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
  });

  // Generate token
  const token = generateToken({ id: user._id, email: user.email });

  // Send verification email
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  user.otpCode = otpCode;
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  await user.save();

  await sendVerificationEmail(user.email, otpCode);

  sendSuccess(res, 'User registered successfully', {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  }, 201);
});

/**
 * Login user
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return sendError(res, 'Please provide email and password', 400);
  }

  // Check user
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return sendError(res, 'Invalid email or password', 401);
  }

  // Check password
  const isPasswordMatch = await user.comparePassword(password);

  if (!isPasswordMatch) {
    return sendError(res, 'Invalid email or password', 401);
  }

  // Check account status
  if (user.accountStatus === 'banned' || user.accountStatus === 'deleted') {
    return sendError(res, 'Your account has been disabled', 403);
  }

  // Generate tokens
  const token = generateToken({ id: user._id, email: user.email });
  const refreshToken = generateRefreshToken(user._id);

  // Update last seen
  user.lastSeen = new Date();
  await user.save();

  sendSuccess(res, 'Login successful', {
    token,
    refreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      profileImage: user.profileImage,
    },
  });
});

/**
 * Verify OTP
 */
const verifyOTP = asyncHandler(async (req, res) => {
  const { email, otpCode } = req.body;

  if (!email || !otpCode) {
    return sendError(res, 'Please provide email and OTP', 400);
  }

  const user = await User.findOne({ email }).select('+otpCode +otpExpires');

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  if (!user.otpCode || new Date() > user.otpExpires) {
    return sendError(res, 'OTP has expired', 400);
  }

  if (user.otpCode !== otpCode) {
    return sendError(res, 'Invalid OTP', 400);
  }

  user.emailVerified = true;
  user.otpCode = null;
  user.otpExpires = null;
  await user.save();

  sendSuccess(res, 'Email verified successfully', {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
});

/**
 * Forgot password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return sendError(res, 'Please provide email', 400);
  }

  const user = await User.findOne({ email });

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  // Generate reset token
  const resetToken = uuidv4();
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save();

  // Send email
  await sendPasswordResetEmail(user.email, resetToken);

  sendSuccess(res, 'Password reset link sent to email');
});

/**
 * Reset password
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { resetToken, password, confirmPassword } = req.body;

  if (!resetToken || !password || !confirmPassword) {
    return sendError(res, 'Please provide all required fields', 400);
  }

  if (password !== confirmPassword) {
    return sendError(res, 'Passwords do not match', 400);
  }

  const user = await User.findOne({
    resetPasswordToken: resetToken,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    return sendError(res, 'Invalid or expired reset token', 400);
  }

  user.password = password;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  sendSuccess(res, 'Password reset successfully');
});

/**
 * Logout
 */
const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token');
  sendSuccess(res, 'Logout successful');
});

/**
 * Get profile
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId)
    .populate('friends', 'name profileImage interests')
    .populate('followers', 'name profileImage')
    .populate('following', 'name profileImage');

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  sendSuccess(res, 'Profile retrieved successfully', user);
});

module.exports = {
  register,
  login,
  verifyOTP,
  forgotPassword,
  resetPassword,
  logout,
  getProfile,
};
