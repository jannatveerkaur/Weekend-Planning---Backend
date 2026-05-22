// Activity Model
const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Activity name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      enum: [
        'restaurant',
        'movie',
        'concert',
        'gaming',
        'cafe',
        'trip',
        'sports',
        'art',
        'music',
        'nightlife',
        'outdoor',
        'indoor',
        'shopping',
        'other',
      ],
      required: true,
    },
    subcategory: String,
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    address: String,
    images: [String],
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    cost: {
      type: Number,
      default: 0,
    },
    costLevel: {
      type: String,
      enum: ['free', 'budget', 'moderate', 'expensive'],
      default: 'moderate',
    },
    openingHours: {
      type: Map,
      of: String,
    },
    website: String,
    phoneNumber: String,
    tags: [String],
    popularity: {
      type: Number,
      default: 0,
    },
    reviews: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        rating: Number,
        comment: String,
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    source: {
      type: String,
      enum: ['google_places', 'manual_entry', 'user_suggestion'],
      default: 'manual_entry',
    },
    externalId: String,
    isVerified: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'archived'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ location: '2dsphere' });
activitySchema.index({ category: 1 });
activitySchema.index({ popularity: -1 });

module.exports = mongoose.model('Activity', activitySchema);
