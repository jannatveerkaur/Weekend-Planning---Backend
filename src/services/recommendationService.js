// Recommendation Service using Graph Data Structure
class RecommendationGraph {
  constructor() {
    this.nodes = new Map(); // userId -> user data
    this.edges = new Map(); // userId -> Set of connected userIds
  }

  addNode(userId, userData) {
    this.nodes.set(userId, userData);
    if (!this.edges.has(userId)) {
      this.edges.set(userId, new Set());
    }
  }

  addEdge(userId1, userId2) {
    if (!this.edges.has(userId1)) {
      this.edges.set(userId1, new Set());
    }
    if (!this.edges.has(userId2)) {
      this.edges.set(userId2, new Set());
    }
    this.edges.get(userId1).add(userId2);
    this.edges.get(userId2).add(userId1);
  }

  // BFS to find recommendations
  bfsRecommendations(userId, maxDepth = 2) {
    const visited = new Set();
    const queue = [[userId, 0]];
    const recommendations = [];

    while (queue.length > 0) {
      const [currentId, depth] = queue.shift();

      if (visited.has(currentId) || depth > maxDepth) {
        continue;
      }

      visited.add(currentId);

      if (currentId !== userId && depth > 0) {
        const userData = this.nodes.get(currentId);
        recommendations.push({
          userId: currentId,
          data: userData,
          depth,
        });
      }

      const neighbors = this.edges.get(currentId) || new Set();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          queue.push([neighbor, depth + 1]);
        }
      }
    }

    return recommendations;
  }

  // Find users with similar interests
  findSimilarInterests(userId, userInterests, minSimilarity = 2) {
    const similar = [];

    for (const [otherUserId, userData] of this.nodes) {
      if (otherUserId === userId) continue;

      const commonInterests = userInterests.filter((interest) =>
        userData.interests?.includes(interest)
      );

      if (commonInterests.length >= minSimilarity) {
        similar.push({
          userId: otherUserId,
          commonInterests,
          score: commonInterests.length,
          data: userData,
        });
      }
    }

    return similar.sort((a, b) => b.score - a.score);
  }
}

const Activity = require('../models/Activity');
const User = require('../models/User');

const recommendationGraph = new RecommendationGraph();

// Build activity recommendations
const getActivityRecommendations = async (userId, limit = 10) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Get activities matching user interests
    const recommendedActivities = await Activity.find({
      category: { $in: user.interests },
      status: 'active',
    })
      .sort({ popularity: -1, rating: -1 })
      .limit(limit);

    // Get activities near user location
    const nearbyActivities = await Activity.find({
      coordinates: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: user.location.coordinates,
          },
          $maxDistance: 5000, // 5km
        },
      },
      status: 'active',
    })
      .limit(limit / 2);

    // Combine and deduplicate
    const activityIds = new Set();
    const combined = [];

    for (const activity of recommendedActivities) {
      if (!activityIds.has(activity._id.toString())) {
        combined.push(activity);
        activityIds.add(activity._id.toString());
      }
    }

    for (const activity of nearbyActivities) {
      if (!activityIds.has(activity._id.toString())) {
        combined.push(activity);
        activityIds.add(activity._id.toString());
      }
      if (combined.length >= limit) break;
    }

    return combined.slice(0, limit);
  } catch (error) {
    console.error('Error getting activity recommendations:', error);
    throw error;
  }
};

// Get trending activities
const getTrendingActivities = async (limit = 10) => {
  try {
    return await Activity.find({ status: 'active' })
      .sort({ popularity: -1, rating: -1 })
      .limit(limit);
  } catch (error) {
    console.error('Error getting trending activities:', error);
    throw error;
  }
};

// Get nearby activities
const getNearbyActivities = async (coordinates, radiusKm = 5, limit = 10) => {
  try {
    return await Activity.find({
      coordinates: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates,
          },
          $maxDistance: radiusKm * 1000, // Convert km to meters
        },
      },
      status: 'active',
    })
      .limit(limit);
  } catch (error) {
    console.error('Error getting nearby activities:', error);
    throw error;
  }
};

// Get friend recommendations based on social graph
const getFriendRecommendations = async (userId, limit = 10) => {
  try {
    const user = await User.findById(userId).populate(
      'friends followers following'
    );

    if (!user) {
      throw new Error('User not found');
    }

    // Add user to graph
    recommendationGraph.addNode(userId, {
      interests: user.interests,
      friends: user.friends.map((f) => f._id),
    });

    // Add friends to graph
    for (const friend of user.friends) {
      recommendationGraph.addNode(friend._id, {
        interests: friend.interests,
      });
      recommendationGraph.addEdge(userId, friend._id);
    }

    // Get recommendations using BFS
    const bfsRecommendations = recommendationGraph
      .bfsRecommendations(userId, 2)
      .slice(0, limit);

    // Get similar interests
    const similarInterests = recommendationGraph
      .findSimilarInterests(userId, user.interests)
      .slice(0, limit);

    // Combine recommendations
    const recommendedUserIds = new Set();
    const recommendations = [];

    for (const rec of bfsRecommendations) {
      if (!recommendedUserIds.has(rec.userId)) {
        recommendations.push(rec);
        recommendedUserIds.add(rec.userId);
      }
    }

    for (const rec of similarInterests) {
      if (!recommendedUserIds.has(rec.userId) && recommendations.length < limit) {
        recommendations.push({
          userId: rec.userId,
          data: rec.data,
          reason: 'Similar interests',
          commonInterests: rec.commonInterests,
        });
        recommendedUserIds.add(rec.userId);
      }
    }

    return recommendations.slice(0, limit);
  } catch (error) {
    console.error('Error getting friend recommendations:', error);
    throw error;
  }
};

module.exports = {
  getActivityRecommendations,
  getTrendingActivities,
  getNearbyActivities,
  getFriendRecommendations,
  RecommendationGraph,
};
