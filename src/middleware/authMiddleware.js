// Authentication Middleware
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../utils/responseHandler');

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const token =
      req.headers.authorization?.split(' ')[1] ||
      req.cookies.token;

    if (!token) {
      return sendError(res, 'No authorization token provided', 401);
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userEmail = decoded.email;

    // Fetch user from database
    const user = await User.findById(req.userId);

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    if (user.accountStatus === 'banned' || user.accountStatus === 'deleted') {
      return sendError(res, 'Your account has been disabled', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 'Token has expired', 401);
    }
    if (error.name === 'JsonWebTokenError') {
      return sendError(res, 'Invalid token', 401);
    }
    sendError(res, 'Authentication failed', 401, error);
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const token =
      req.headers.authorization?.split(' ')[1] ||
      req.cookies.token;

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.userId = decoded.id;
      req.userEmail = decoded.email;
      const user = await User.findById(req.userId);
      if (user) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    // If token is invalid, continue without user
    next();
  }
};

module.exports = {
  authMiddleware,
  optionalAuth,
};
