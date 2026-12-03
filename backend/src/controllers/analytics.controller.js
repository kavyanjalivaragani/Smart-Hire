const asyncHandler = require('express-async-handler');
const Job = require('../models/Job');
const Application = require('../models/Application');
const CandidateProfile = require('../models/CandidateProfile');
const { success } = require('../utils/apiResponse');

/**
 * @route GET /api/analytics/recruiter
 * Funnel: applied -> shortlisted -> interview_scheduled -> interviewed -> hired
 */
const getRecruiterAnalytics = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ organization: req.user.organization }).select('_id');
  const jobIds = jobs.map((j) => j._id);

  const applications = await Application.find({ job: { $in: jobIds } });

  const funnel = {
    applied: 0,
    shortlisted: 0,
    interview_scheduled: 0,
    interviewed: 0,
    offered: 0,
    hired: 0,
    rejected: 0,
  };
  let totalScore = 0;

  applications.forEach((app) => {
    funnel[app.status] = (funnel[app.status] || 0) + 1;
    totalScore += app.matchScore || 0;
  });

  const avgMatchScore = applications.length
    ? Math.round(totalScore / applications.length)
    : 0;

  const applicantIds = [...new Set(applications.map((a) => String(a.candidate)))];
  const profiles = await CandidateProfile.find({ user: { $in: applicantIds } }).populate('user', 'name email');
  const skillCounts = {};
  const experienceBands = { '0-1 years': 0, '2-3 years': 0, '4-5 years': 0, '6+ years': 0 };
  const candidateDetails = profiles.map((p) => {
    (p.skills || []).forEach((skill) => { const key = String(skill).trim(); if (key) skillCounts[key] = (skillCounts[key] || 0) + 1; });
    const years = Number(p.yearsOfExperience || 0);
    experienceBands[years <= 1 ? '0-1 years' : years <= 3 ? '2-3 years' : years <= 5 ? '4-5 years' : '6+ years'] += 1;
    const candidateApps = applications.filter((a) => String(a.candidate) === String(p.user?._id));
    return { candidateId: p.user?._id, name: p.fullName || p.user?.name || 'Candidate', email: p.user?.email, careerGoal: p.careerGoal, skills: p.skills, yearsOfExperience: years, applications: candidateApps.length, bestMatchScore: Math.max(0, ...candidateApps.map((a) => a.matchScore || 0)), statuses: candidateApps.map((a) => a.status) };
  });
  const topSkills = Object.entries(skillCounts).sort((a,b) => b[1]-a[1]).slice(0,10).map(([skill,count])=>({skill,count}));
  const matchScoreBands = { '0-49': 0, '50-69': 0, '70-84': 0, '85-100': 0 };
  applications.forEach((a) => { const v = a.matchScore || 0; matchScoreBands[v < 50 ? '0-49' : v < 70 ? '50-69' : v < 85 ? '70-84' : '85-100'] += 1; });
  return success(res, 200, 'Analytics fetched', {
    totalJobs: jobs.length,
    totalApplications: applications.length,
    avgMatchScore,
    funnel,
  });
});

module.exports = { getRecruiterAnalytics };
