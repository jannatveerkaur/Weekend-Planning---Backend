// Validators Utility
const { body, validationResult } = require('express-validator');

const validateEmail = () =>
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address');

const validatePassword = () =>
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      'Password must contain uppercase, lowercase, and numeric characters'
    );

const validateName = () =>
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters');

const validatePhoneNumber = () =>
  body('phoneNumber')
    .matches(/^\+?[\d\s-()]{10,}$/)
    .withMessage('Please provide a valid phone number');

const validateUrl = () =>
  body('url').isURL().withMessage('Please provide a valid URL');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array(),
    });
  }
  next();
};

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validatePhoneNumber,
  validateUrl,
  handleValidationErrors,
  body,
};
