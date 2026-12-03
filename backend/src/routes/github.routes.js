const express = require('express');
const router = express.Router();

const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');
const { aiLimiter } = require('../middlewares/rateLimiter.middleware');
const { analyzeGithubProfile } = require('../controllers/github.controller');

router.post(
  '/applications/:applicationId/analyze',
  protect,
  authorize('recruiter'),
  aiLimiter,
  analyzeGithubProfile
);

module.exports = router;
