// Role-Based Access Control Middleware
const { sendError } = require('../utils/responseHandler');

const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'User not authenticated', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        `This action requires one of the following roles: ${allowedRoles.join(', ')}`,
        403
      );
    }

    next();
  };
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return sendError(res, 'Admin access required', 403);
  }
  next();
};

const requireModerator = (req, res, next) => {
  if (!['admin', 'moderator'].includes(req.user?.role)) {
    return sendError(res, 'Moderator or Admin access required', 403);
  }
  next();
};

module.exports = {
  roleMiddleware,
  requireAdmin,
  requireModerator,
};
