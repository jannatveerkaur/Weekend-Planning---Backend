// Auth Routes
const express = require('express');
const router = express.Router();
const { authLimiter } = require('../middleware/rateLimitMiddleware');
const { handleValidationErrors, validateEmail, validatePassword } = require('../utils/validators');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  register,
  login,
  verifyOTP,
  forgotPassword,
  resetPassword,
  logout,
  getProfile,
} = require('../controllers/authController');

// Public routes
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/verify-otp', verifyOTP);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Protected routes
router.post('/logout', authMiddleware, logout);
router.get('/profile', authMiddleware, getProfile);

module.exports = router;
