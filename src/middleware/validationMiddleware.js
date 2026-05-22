// Validation Middleware
const { validationResult } = require('express-validator');
const { sendError } = require('../utils/responseHandler');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return sendError(res, 'Validation error', 400, {
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }

  next();
};

// Custom validator for user existence
const validateUserExists = async (userId) => {
  const User = require('../models/User');
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }
};

// Custom validator for group exists
const validateGroupExists = async (groupId) => {
  const Group = require('../models/Group');
  const group = await Group.findById(groupId);
  if (!group) {
    throw new Error('Group not found');
  }
};

module.exports = {
  handleValidationErrors,
  validateUserExists,
  validateGroupExists,
};
