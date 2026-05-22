// Poll Model
const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a poll title'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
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
    pollType: {
      type: String,
      enum: ['activity', 'schedule', 'location', 'custom'],
      default: 'activity',
    },
    options: [
      {
        _id: mongoose.Schema.Types.ObjectId,
        text: {
          type: String,
          required: true,
        },
        votes: {
          type: Number,
          default: 0,
        },
        voters: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
          },
        ],
        details: {
          type: {
            type: String,
            enum: ['Point'],
            default: 'Point',
          },
          coordinates: [Number],
        },
        timestamp: Date,
        cost: Number,
      },
    ],
    maxVotesPerUser: {
      type: Number,
      default: 1,
    },
    isMultipleChoice: {
      type: Boolean,
      default: false,
    },
    totalVotes: {
      type: Number,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'archived'],
      default: 'active',
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

pollSchema.index({ group: 1 });
pollSchema.index({ expiresAt: 1 });

module.exports = mongoose.model('Poll', pollSchema);
