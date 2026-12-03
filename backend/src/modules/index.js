/**
 * "x" modules: self-contained add-ons. Mounted with ONE line in app.js:
 *     require('./modules').register(app);
 * Disable instantly with env ENABLE_X_MODULES=false. Nothing else in the project imports from here.
 */
const express = require('express');
const fs = require('fs');
const path = require('path');
const { protect } = require('../middlewares/auth.middleware');
const { normalizeSkills, extractSkillsFromText, SKILLS } = require('./taxonomy');
const { redact } = require('./privacy/redact');
const { hybridScore } = require('./scoring/hybrid');

const ok = (res, data, message = 'OK') => res.json({ success: true, message, data });
const fail = (res, code, message) => res.status(code).json({ success: false, message });

function buildRouter() {
  const r = express.Router();
  r.use(protect);

  // AI mock/screening interview (see interview/README in docs). Lazy-loaded so the other
  // modules keep working even if this one has a problem.
  r.use('/interview', require('./interview/routes').buildInterviewRouter());

  // POST /api/x/skills/normalize  { skills: ["js","reactjs"], text?: "free text" }
  r.post('/skills/normalize', (req, res) => {
    const { skills = [], text = '' } = req.body || {};
    if (!Array.isArray(skills)) return fail(res, 400, 'skills must be an array');
    return ok(res, { ...normalizeSkills(skills), fromText: text ? extractSkillsFromText(text) : [] });
  });
  r.get('/skills/taxonomy', (req, res) => ok(res, SKILLS));

  // POST /api/x/privacy/redact  { text, names?: [] }  -> blind-screened text
  r.post('/privacy/redact', (req, res) => {
    const { text, names } = req.body || {};
    if (typeof text !== 'string' || !text.trim()) return fail(res, 400, 'text is required');
    return ok(res, redact(text.slice(0, 20000), { names: Array.isArray(names) ? names : [] }));
  });

  // GET /api/x/match/explain?jobId=...            (candidate: own profile vs job)
  // GET /api/x/match/explain?jobId=...&candidateId=... (recruiter owning the job)
  r.get('/match/explain', async (req, res, next) => {
    try {
      const Job = require('../models/Job');
      const CandidateProfile = require('../models/CandidateProfile');
      const { jobId, candidateId } = req.query;
      const job = jobId && (await Job.findById(jobId));
      if (!job) return fail(res, 404, 'Job not found');

      let userId = req.user._id;
      if (candidateId && req.user.role !== 'candidate') {
        if (req.user.role === 'recruiter' && String(job.organization) !== String(req.user.organization)) {
          return fail(res, 403, 'Not authorized for this job');
        }
        userId = candidateId;
      }
      const profile = await CandidateProfile.findOne({ user: userId });
      if (!profile) return fail(res, 404, 'Candidate profile not found');
      return ok(res, hybridScore({ profile, job }));
    } catch (e) {
      next(e);
    }
  });

  // GET /api/x/eval/summary  -> latest offline evaluation (run evaluation/run.js first)
  r.get('/eval/summary', (req, res) => {
    if (!['admin', 'recruiter'].includes(req.user.role)) return fail(res, 403, 'Forbidden');
    const file = path.join(__dirname, 'evaluation', 'results.json');
    if (!fs.existsSync(file)) return fail(res, 404, 'No results yet. Run: node src/modules/evaluation/run.js');
    return ok(res, JSON.parse(fs.readFileSync(file, 'utf8')));
  });

  return r;
}

function register(app) {
  if (process.env.ENABLE_X_MODULES === 'false') return;
  app.use('/api/x', buildRouter());
}

module.exports = { register, buildRouter };
