// Event Model
const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an event title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startTime: {
      type: Date,
      required: [true, 'Please provide start time'],
    },
    endTime: {
      type: Date,
      required: [true, 'Please provide end time'],
    },
    location: {
      type: String,
      required: true,
    },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        default: [0, 0],
      },
    },
    activity: {
      type: String,
      enum: [
        'restaurant',
        'movie',
        'concert',
        'gaming',
        'cafe',
        'trip',
        'sports',
        'other',
      ],
      default: 'other',
    },
    eventImage: {
      type: String,
      default: null,
    },
    attendees: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        status: {
          type: String,
          enum: ['interested', 'going', 'maybe', 'not_going', 'pending'],
          default: 'pending',
        },
        respondedAt: Date,
      },
    ],
    status: {
      type: String,
      enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    maxAttendees: {
      type: Number,
      default: null,
    },
    cost: {
      type: Number,
      default: 0,
    },
    tags: [String],
    isPublic: {
      type: Boolean,
      default: true,
    },
    hasTransport: {
      type: Boolean,
      default: false,
    },
    hasFood: {
      type: Boolean,
      default: false,
    },
    hasRsvp: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ group: 1 });
eventSchema.index({ startTime: 1 });
eventSchema.index({ coordinates: '2dsphere' });

module.exports = mongoose.model('Event', eventSchema);
