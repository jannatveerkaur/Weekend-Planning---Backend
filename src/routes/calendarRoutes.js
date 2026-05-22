// Calendar Routes
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  getGroupAvailabilitySlots,
  optimizeMeetingTimeHandler,
  detectSchedulingConflicts,
} = require('../controllers/calendarController');

// All routes are protected
router.use(authMiddleware);

// Scheduling
router.get('/availability/group', getGroupAvailabilitySlots);
router.get('/optimize/:groupId', optimizeMeetingTimeHandler);
router.post('/conflicts/detect', detectSchedulingConflicts);

module.exports = router;
