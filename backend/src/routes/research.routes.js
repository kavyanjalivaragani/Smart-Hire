const express = require('express');
const router = express.Router();

const {
  getOverview,
  getCandidates,
  getJobs,
  getSkills,
  getOccupations,
  getOccupationSkills,
  getRelevancePairs,
} = require('../controllers/research.controller');

const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/role.middleware');

router.use(protect, authorize('admin'));

router.get('/overview', getOverview);
router.get('/candidates', getCandidates);
router.get('/jobs', getJobs);
router.get('/skills', getSkills);
router.get('/occupations', getOccupations);
router.get('/occupation-skills', getOccupationSkills);
router.get('/relevance-pairs', getRelevancePairs);

module.exports = router;
