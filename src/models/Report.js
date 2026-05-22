// Report Model
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reportType: {
      type: String,
      enum: ['user', 'group', 'event', 'message', 'activity'],
      required: true,
    },
    reportedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reportedGroup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      default: null,
    },
    reportedEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    reportedMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null,
    },
    reason: {
      type: String,
      enum: [
        'harassment',
        'hate_speech',
        'spam',
        'inappropriate_content',
        'scam',
        'impersonation',
        'other',
      ],
      required: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    evidence: [String],
    status: {
      type: String,
      enum: ['new', 'investigating', 'resolved', 'dismissed'],
      default: 'new',
    },
    action: {
      type: String,
      enum: ['warning', 'suspension', 'ban', 'none'],
      default: null,
    },
    resolution: {
      message: String,
      decidedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      decidedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reporter: 1 });

module.exports = mongoose.model('Report', reportSchema);
