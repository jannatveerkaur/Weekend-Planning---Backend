// Event Routes
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  createEvent,
  getEventById,
  updateEvent,
  rsvpEvent,
  getGroupEvents,
  getUserEvents,
  sendEventRemindersHandler,
  deleteEvent,
} = require('../controllers/eventController');

// All routes are protected
router.use(authMiddleware);

// Event management
router.post('/', createEvent);
router.get('/user/my-events', getUserEvents);
router.get('/:eventId', getEventById);
router.patch('/:eventId', updateEvent);
router.delete('/:eventId', deleteEvent);

// RSVP and reminders
router.post('/:eventId/rsvp', rsvpEvent);
router.post('/:eventId/send-reminders', sendEventRemindersHandler);

// Group events
router.get('/group/:groupId', getGroupEvents);

module.exports = router;
