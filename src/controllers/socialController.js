// Social Controller
const { sendSuccess, sendError } = require('../utils/responseHandler');
const asyncHandler = require('../utils/asyncHandler');
const {
  discoverCommunities,
  getMutualConnections,
  findSimilarCommunities,
  getNetworkStatistics,
  buildSocialGraph,
} = require('../services/socialGraphService');

/**
 * Get network statistics
 */
const getNetworkStats = asyncHandler(async (req, res) => {
  const stats = await getNetworkStatistics(req.userId);

  sendSuccess(res, 'Network statistics retrieved', stats);
});

/**
 * Discover communities
 */
const discoverCommunitiesHandler = asyncHandler(async (req, res) => {
  const { maxDistance = 2 } = req.query;

  const communities = await discoverCommunities(req.userId, parseInt(maxDistance));

  sendSuccess(res, 'Communities discovered', communities);
});

/**
 * Get mutual connections with user
 */
const getMutualConnectionsHandler = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const mutuals = await getMutualConnections(req.userId, userId);

  sendSuccess(res, 'Mutual connections retrieved', mutuals);
});

/**
 * Find similar communities
 */
const findSimilarCommunitiesHandler = asyncHandler(async (req, res) => {
  const communities = await findSimilarCommunities(req.userId);

  sendSuccess(res, 'Similar communities found', communities);
});

/**
 * Rebuild social graph
 */
const rebuildSocialGraph = asyncHandler(async (req, res) => {
  await buildSocialGraph();

  sendSuccess(res, 'Social graph rebuilt successfully');
});

module.exports = {
  getNetworkStats,
  discoverCommunitiesHandler,
  getMutualConnectionsHandler,
  findSimilarCommunitiesHandler,
  rebuildSocialGraph,
};
