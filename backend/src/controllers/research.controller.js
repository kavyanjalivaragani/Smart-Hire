const asyncHandler = require('express-async-handler');
const { success } = require('../utils/apiResponse');

const ResearchCandidate = require('../models/research/ResearchCandidate');
const ResearchJob = require('../models/research/ResearchJob');
const OccupationReference = require('../models/research/OccupationReference');
const SkillReference = require('../models/research/SkillReference');
const OccupationSkill = require('../models/research/OccupationSkill');
const ResearchRelevancePair = require('../models/research/ResearchRelevancePair');

const getOverview = asyncHandler(async (req, res) => {
  const [
    candidates,
    jobs,
    occupations,
    skills,
    occupationSkills,
    relevancePairs,
  ] = await Promise.all([
    ResearchCandidate.countDocuments(),
    ResearchJob.countDocuments(),
    OccupationReference.countDocuments(),
    SkillReference.countDocuments(),
    OccupationSkill.countDocuments(),
    ResearchRelevancePair.countDocuments(),
  ]);

  return success(res, 200, 'Research dataset overview fetched', {
    totalRecords:
      candidates + jobs + occupations + skills + occupationSkills + relevancePairs,
    collections: {
      candidates,
      jobs,
      occupations,
      skills,
      occupationSkills,
      relevancePairs,
    },
  });
});

const getCandidates = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const search = String(req.query.search || '').trim();

  const filter = search
    ? {
        $or: [
          { candidateId: { $regex: search, $options: 'i' } },
          { candidateName: { $regex: search, $options: 'i' } },
          { targetRole: { $regex: search, $options: 'i' } },
        ],
      }
    : {};

  const [records, total] = await Promise.all([
    ResearchCandidate.find(filter)
      .select('-resumeText')
      .sort({ candidateId: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ResearchCandidate.countDocuments(filter),
  ]);

  return success(res, 200, 'Research candidates fetched', {
    records,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

const getJobs = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const search = String(req.query.search || '').trim();

  const filter = search
    ? {
        $or: [
          { jobId: { $regex: search, $options: 'i' } },
          { jobTitle: { $regex: search, $options: 'i' } },
          { companyName: { $regex: search, $options: 'i' } },
        ],
      }
    : {};

  const [records, total] = await Promise.all([
    ResearchJob.find(filter)
      .sort({ jobId: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ResearchJob.countDocuments(filter),
  ]);

  return success(res, 200, 'Research jobs fetched', {
    records,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

const getSkills = asyncHandler(async (req, res) => {
  const records = await SkillReference.find()
    .sort({ preferredSkillLabel: 1 })
    .lean();

  return success(res, 200, 'Research skills fetched', records);
});

const getOccupations = asyncHandler(async (req, res) => {
  const records = await OccupationReference.find()
    .sort({ occupationTitle: 1 })
    .lean();

  return success(res, 200, 'Research occupations fetched', records);
});

const getOccupationSkills = asyncHandler(async (req, res) => {
  const records = await OccupationSkill.find()
    .sort({ occupationTitle: 1, skillLabel: 1 })
    .lean();

  return success(res, 200, 'Occupation skill relationships fetched', records);
});

const getRelevancePairs = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const [records, total] = await Promise.all([
    ResearchRelevancePair.find()
      .sort({ candidateId: 1, jobId: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ResearchRelevancePair.countDocuments(),
  ]);

  return success(res, 200, 'Research relevance pairs fetched', {
    records,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

module.exports = {
  getOverview,
  getCandidates,
  getJobs,
  getSkills,
  getOccupations,
  getOccupationSkills,
  getRelevancePairs,
};
