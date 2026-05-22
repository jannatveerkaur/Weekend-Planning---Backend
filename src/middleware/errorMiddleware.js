// Error Handling Middleware
const { sendError } = require('../utils/responseHandler');

const errorMiddleware = (error, req, res, next) => {
  console.error('Error:', error);

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err) => err.message);
    return sendError(res, 'Validation error', 400, {
      errors: messages,
    });
  }

  // Mongoose duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0];
    return sendError(
      res,
      `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`,
      400
    );
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    return sendError(res, 'Invalid token', 401);
  }

  if (error.name === 'TokenExpiredError') {
    return sendError(res, 'Token expired', 401);
  }

  // Multer file upload errors
  if (error.name === 'MulterError') {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 'File size too large', 400);
    }
    return sendError(res, 'File upload error', 400);
  }

  // Default error
  sendError(
    res,
    error.message || 'Internal server error',
    error.statusCode || 500,
    error
  );
};

module.exports = errorMiddleware;
