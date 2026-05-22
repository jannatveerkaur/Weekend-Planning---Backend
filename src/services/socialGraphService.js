// Social Graph Service using Graph Data Structure
class SocialGraph {
  constructor() {
    this.nodes = new Map(); // userId -> user data
    this.edges = new Map(); // userId -> Set of connected userIds
    this.weights = new Map(); // "userId1-userId2" -> strength of connection
  }

  /**
   * Add node to graph
   */
  addNode(userId, userData) {
    this.nodes.set(userId, userData);
    if (!this.edges.has(userId)) {
      this.edges.set(userId, new Set());
    }
  }

  /**
   * Add edge between two nodes
   */
  addEdge(userId1, userId2, weight = 1) {
    if (!this.edges.has(userId1)) {
      this.edges.set(userId1, new Set());
    }
    if (!this.edges.has(userId2)) {
      this.edges.set(userId2, new Set());
    }

    this.edges.get(userId1).add(userId2);
    this.edges.get(userId2).add(userId1);

    const key1 = `${userId1}-${userId2}`;
    const key2 = `${userId2}-${userId1}`;

    this.weights.set(key1, (this.weights.get(key1) || 0) + weight);
    this.weights.set(key2, (this.weights.get(key2) || 0) + weight);
  }

  /**
   * BFS traversal to find communities
   */
  bfs(startUserId, maxDepth = 2) {
    const visited = new Set();
    const queue = [[startUserId, 0]];
    const result = [];

    while (queue.length > 0) {
      const [currentId, depth] = queue.shift();

      if (visited.has(currentId) || depth > maxDepth) {
        continue;
      }

      visited.add(currentId);

      if (currentId !== startUserId) {
        result.push({
          userId: currentId,
          depth,
          data: this.nodes.get(currentId),
        });
      }

      const neighbors = this.edges.get(currentId) || new Set();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor) && depth < maxDepth) {
          queue.push([neighbor, depth + 1]);
        }
      }
    }

    return result;
  }

  /**
   * DFS traversal for deeper analysis
   */
  dfs(startUserId, maxDepth = 3) {
    const visited = new Set();
    const result = [];

    const traverse = (userId, depth) => {
      if (visited.has(userId) || depth > maxDepth) {
        return;
      }

      visited.add(userId);

      if (userId !== startUserId) {
        result.push({
          userId,
          depth,
          data: this.nodes.get(userId),
        });
      }

      const neighbors = this.edges.get(userId) || new Set();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          traverse(neighbor, depth + 1);
        }
      }
    };

    traverse(startUserId, 0);
    return result;
  }

  /**
   * Find mutual connections between two users
   */
  findMutualConnections(userId1, userId2) {
    const connections1 = this.edges.get(userId1) || new Set();
    const connections2 = this.edges.get(userId2) || new Set();

    const mutual = [];
    for (const connection of connections1) {
      if (connections2.has(connection) && connection !== userId1 && connection !== userId2) {
        mutual.push(connection);
      }
    }

    return mutual;
  }

  /**
   * Calculate connection strength
   */
  getConnectionStrength(userId1, userId2) {
    const key = `${userId1}-${userId2}`;
    return this.weights.get(key) || 0;
  }

  /**
   * Find strongly connected communities (clusters)
   */
  findCommunities() {
    const visited = new Set();
    const communities = [];

    for (const userId of this.nodes.keys()) {
      if (!visited.has(userId)) {
        const community = new Set();
        const queue = [userId];

        while (queue.length > 0) {
          const current = queue.shift();

          if (visited.has(current)) {
            continue;
          }

          visited.add(current);
          community.add(current);

          const neighbors = this.edges.get(current) || new Set();
          for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
              queue.push(neighbor);
            }
          }
        }

        communities.push(Array.from(community));
      }
    }

    return communities;
  }
}

const User = require('../models/User');
const Group = require('../models/Group');

const socialGraph = new SocialGraph();

/**
 * Build social graph from database
 */
const buildSocialGraph = async () => {
  try {
    const users = await User.find().populate('friends followers following');

    socialGraph.nodes.clear();
    socialGraph.edges.clear();
    socialGraph.weights.clear();

    for (const user of users) {
      socialGraph.addNode(user._id, {
        name: user.name,
        interests: user.interests,
        friends: user.friends.length,
      });

      // Add edges for friendships
      for (const friend of user.friends) {
        socialGraph.addEdge(user._id, friend._id, 2); // Weight 2 for mutual friend
      }

      // Add edges for followers (weight 1)
      for (const follower of user.followers) {
        socialGraph.addEdge(user._id, follower._id, 1);
      }
    }

    console.log('Social graph built successfully');
    return socialGraph;
  } catch (error) {
    console.error('Error building social graph:', error);
    throw error;
  }
};

/**
 * Discover nearby communities
 */
const discoverCommunities = async (userId, maxDistance = 2) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Rebuild graph if needed
    if (socialGraph.nodes.size === 0) {
      await buildSocialGraph();
    }

    // Use BFS to find communities within distance
    const discovered = socialGraph.bfs(userId, maxDistance);

    return discovered;
  } catch (error) {
    console.error('Error discovering communities:', error);
    throw error;
  }
};

/**
 * Find mutual connections
 */
const getMutualConnections = async (userId1, userId2) => {
  try {
    if (socialGraph.nodes.size === 0) {
      await buildSocialGraph();
    }

    const mutuals = socialGraph.findMutualConnections(userId1, userId2);

    const mutualUsers = await User.find(
      { _id: { $in: mutuals } },
      'name profileImage interests'
    );

    return mutualUsers;
  } catch (error) {
    console.error('Error getting mutual connections:', error);
    throw error;
  }
};

/**
 * Find communities with similar interests
 */
const findSimilarCommunities = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    const groups = await Group.find({ status: 'active' })
      .populate('members.userId')
      .limit(20);

    const similarGroups = [];

    for (const group of groups) {
      // Check if user is already a member
      const isMember = group.members.some(
        (m) => m.userId._id.toString() === userId.toString()
      );

      if (isMember) {
        continue;
      }

      // Calculate similarity score based on member interests
      let totalSimilarity = 0;

      for (const member of group.members) {
        const commonInterests = user.interests.filter((interest) =>
          member.userId.interests.includes(interest)
        );
        totalSimilarity += commonInterests.length;
      }

      const similarityScore = totalSimilarity / group.members.length || 0;

      if (similarityScore > 0) {
        similarGroups.push({
          groupId: group._id,
          name: group.name,
          description: group.description,
          memberCount: group.members.length,
          similarityScore,
        });
      }
    }

    // Sort by similarity score
    similarGroups.sort((a, b) => b.similarityScore - a.similarityScore);

    return similarGroups.slice(0, 10);
  } catch (error) {
    console.error('Error finding similar communities:', error);
    throw error;
  }
};

/**
 * Get network statistics
 */
const getNetworkStatistics = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    if (socialGraph.nodes.size === 0) {
      await buildSocialGraph();
    }

    const directConnections = socialGraph.edges.get(userId)?.size || 0;
    const allConnections = socialGraph.bfs(userId, 2);
    const communities = socialGraph.findCommunities();

    const stats = {
      directConnections,
      secondDegreeConnections: allConnections.filter((c) => c.depth === 2).length,
      totalNetworkReach: allConnections.length,
      communityCount: communities.length,
      userCommunitySize: communities.find((c) => c.includes(userId.toString()))
        ?.length || 1,
    };

    return stats;
  } catch (error) {
    console.error('Error getting network statistics:', error);
    throw error;
  }
};

module.exports = {
  buildSocialGraph,
  discoverCommunities,
  getMutualConnections,
  findSimilarCommunities,
  getNetworkStatistics,
  SocialGraph,
  socialGraph,
};
