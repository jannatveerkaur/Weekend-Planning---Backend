// Social Routes
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  getNetworkStats,
  discoverCommunitiesHandler,
  getMutualConnectionsHandler,
  findSimilarCommunitiesHandler,
  rebuildSocialGraph,
} = require('../controllers/socialController');

// All routes are protected
router.use(authMiddleware);

// Network analysis
router.get('/network/stats', getNetworkStats);
router.get('/communities/discover', discoverCommunitiesHandler);
router.get('/communities/similar', findSimilarCommunitiesHandler);
router.get('/connections/:userId', getMutualConnectionsHandler);

// Admin routes
router.post('/graph/rebuild', rebuildSocialGraph);

module.exports = router;
