// Group Model
const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a group name'],
      trim: true,
      maxlength: [100, 'Group name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    groupImage: {
      type: String,
      default: null,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        role: {
          type: String,
          enum: ['admin', 'moderator', 'member'],
          default: 'member',
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    theme: {
      type: String,
      enum: ['adventure', 'relaxation', 'social', 'fitness', 'culture'],
      default: 'social',
    },
    category: {
      type: String,
      enum: ['work', 'friends', 'family', 'hobby', 'other'],
      default: 'friends',
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    maxMembers: {
      type: Number,
      default: 50,
    },
    invitationCode: {
      type: String,
      unique: true,
      sparse: true,
    },
    settings: {
      allowInvites: {
        type: Boolean,
        default: true,
      },
      allowPolls: {
        type: Boolean,
        default: true,
      },
      allowChat: {
        type: Boolean,
        default: true,
      },
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'archived'],
      default: 'active',
    },
    tags: [String],
    location: {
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
  },
  {
    timestamps: true,
  }
);

groupSchema.index({ location: '2dsphere' });
groupSchema.index({ creator: 1 });
groupSchema.index({ status: 1 });

module.exports = mongoose.model('Group', groupSchema);
