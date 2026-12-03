const express = require('express');
const asyncHandler = require('express-async-handler');
const { authorize } = require('../../middlewares/role.middleware');
const { aiLimiter } = require('../../middlewares/rateLimiter.middleware');
const { success, failure } = require('../../utils/apiResponse');
const engine = require('./engine');
const { llm } = require('./llm');

const MAX_PRACTICE_PER_DAY = Number(process.env.INTERVIEW_PRACTICE_PER_DAY) || 10;

function buildInterviewRouter(deps = {}) {
  // deps are injectable for tests; defaults load the real models lazily.
  const Session = deps.Session || require('./InterviewSession.model');
  const Job = deps.Job || require('../../models/Job');
  const Application = deps.Application || require('../../models/Application');
  const Notification = deps.Notification || require('../../models/Notification');
  const llmClient = deps.llm === undefined ? llm : deps.llm;
  const limiter = deps.aiLimiter || aiLimiter;
  const r = express.Router();

  const toEngine = (doc) => doc.toObject();
  const save = async (doc, engineSession) => {
    ['status', 'meta', 'questions', 'answers', 'cursor', 'followUps'].forEach((k) => (doc[k] = engineSession[k]));
    doc.markModified('questions');
    doc.markModified('answers');
    doc.markModified('meta');
    await doc.save();
  };
  const isRecruiterOf = async (user, doc) => {
    if (user.role !== 'recruiter' || !doc.job) return false;
    const job = await Job.findById(doc.job).select('organization');
    return !!job && String(job.organization) === String(user.organization);
  };

  // --- Candidate: start a practice interview ---
  r.post('/start', authorize('candidate'), limiter, asyncHandler(async (req, res) => {
    const { role, jobId, skills, difficulty, numQuestions } = req.body || {};
    const since = new Date(Date.now() - 24 * 3600 * 1000);
    const recent = await Session.countDocuments({ candidate: req.user._id, mode: 'practice', createdAt: { $gte: since } });
    if (recent >= MAX_PRACTICE_PER_DAY) return failure(res, 429, `Daily practice limit reached (${MAX_PRACTICE_PER_DAY}).`);

    let job = null;
    if (jobId) {
      job = await Job.findById(jobId);
      if (!job) return failure(res, 404, 'Job not found');
    }
    const title = (job?.title || role || '').toString().trim().slice(0, 100);
    if (!title) return failure(res, 400, 'role or jobId is required');

    const s = await engine.buildSession(
      {
        mode: 'practice',
        role: title,
        skills: Array.isArray(skills) && skills.length ? skills.slice(0, 15) : job?.requirements || [],
        difficulty,
        numQuestions,
        jobDescription: job?.description || '',
      },
      llmClient
    );
    const doc = await Session.create({ candidate: req.user._id, job: job?._id, mode: 'practice', ...s });
    return success(res, 201, 'Interview started', { id: doc._id, ...engine.publicView(s, { revealFeedback: true }) });
  }));

  // --- Recruiter: assign an AI screening interview for an application ---
  r.post('/assign', authorize('recruiter'), limiter, asyncHandler(async (req, res) => {
    const { applicationId, difficulty, numQuestions } = req.body || {};
    const app = await Application.findById(applicationId).populate('job');
    if (!app) return failure(res, 404, 'Application not found');
    if (String(app.job.organization) !== String(req.user.organization)) return failure(res, 403, 'Not authorized');

    const existing = await Session.findOne({ application: app._id, mode: 'screening', status: { $ne: 'completed' } });
    if (existing) return failure(res, 400, 'An AI interview is already pending for this application');

    const s = await engine.buildSession(
      { mode: 'screening', role: app.job.title, skills: app.job.requirements, difficulty, numQuestions: numQuestions || 5, jobDescription: app.job.description },
      llmClient
    );
    s.status = 'assigned';
    const doc = await Session.create({ candidate: app.candidate, recruiter: req.user._id, application: app._id, job: app.job._id, mode: 'screening', ...s });

    await Notification.create({
      user: app.candidate,
      type: 'interview_scheduled',
      message: `AI interview invited for "${app.job.title}". Complete it when you are ready.`,
      link: `/candidate/ai-interview/${doc._id}`,
    });
    return success(res, 201, 'AI interview sent to candidate', { id: doc._id, status: doc.status });
  }));

  // --- Candidate: list own sessions ---
  r.get('/mine', authorize('candidate'), asyncHandler(async (req, res) => {
    const docs = await Session.find({ candidate: req.user._id }).sort({ createdAt: -1 }).limit(30).populate('job', 'title companyName');
    return success(res, 200, 'Sessions', docs.map((d) => ({
      id: d._id, mode: d.mode, status: d.status, role: d.meta?.role, job: d.job, createdAt: d.createdAt,
      overall: d.summary?.overall ?? null, band: d.mode === 'practice' ? d.summary?.band ?? null : null,
    })));
  }));

  // --- Recruiter: sessions for an application ---
  r.get('/application/:applicationId', authorize('recruiter'), asyncHandler(async (req, res) => {
    const app = await Application.findById(req.params.applicationId).populate('job', 'organization');
    if (!app) return failure(res, 404, 'Application not found');
    if (String(app.job.organization) !== String(req.user.organization)) return failure(res, 403, 'Not authorized');
    const docs = await Session.find({ application: app._id, mode: 'screening' }).sort({ createdAt: -1 });
    return success(res, 200, 'Sessions', docs.map((d) => ({ id: d._id, status: d.status, createdAt: d.createdAt, completedAt: d.completedAt, summary: d.status === 'completed' ? d.summary : null })));
  }));

  // --- View one session (candidate owner, or recruiter of that job) ---
  r.get('/:id', asyncHandler(async (req, res) => {
    const doc = await Session.findById(req.params.id);
    if (!doc) return failure(res, 404, 'Interview not found');
    const isOwner = String(doc.candidate) === String(req.user._id);
    const isRecruiter = await isRecruiterOf(req.user, doc);
    if (!isOwner && !isRecruiter) return failure(res, 403, 'Not authorized');

    const s = toEngine(doc);
    const view = engine.publicView(s, { revealFeedback: isRecruiter || doc.mode === 'practice' });
    const showSummary = doc.status === 'completed' && (isRecruiter || doc.mode === 'practice');
    return success(res, 200, 'Interview', { id: doc._id, ...view, summary: showSummary ? doc.summary : undefined });
  }));

  // --- Candidate: answer the current question ---
  r.post('/:id/answer', authorize('candidate'), limiter, asyncHandler(async (req, res) => {
    const doc = await Session.findOne({ _id: req.params.id, candidate: req.user._id });
    if (!doc) return failure(res, 404, 'Interview not found');
    if (doc.status === 'completed') return failure(res, 400, 'Interview already completed');

    const { answer, skip } = req.body || {};
    const s = toEngine(doc);
    s.status = 'in_progress';
    let result;
    try {
      result = await engine.submitAnswer(s, answer, { llm: llmClient, skipped: !!skip });
    } catch (e) {
      return failure(res, 400, e.message);
    }
    if (result.done) {
      doc.summary = engine.summarize(s);
      doc.completedAt = new Date();
    }
    await save(doc, s);

    const practice = doc.mode === 'practice';
    return success(res, 200, 'Answer recorded', {
      done: result.done,
      next: result.next ? { id: result.next.id, text: result.next.text, type: result.next.type } : null,
      progress: { answered: s.answers.length, total: s.questions.length },
      feedback: practice ? { score: result.evaluation.score, text: result.evaluation.feedback, missed: result.evaluation.missed, idealAnswer: result.evaluation.idealAnswer } : undefined,
      summary: result.done && practice ? doc.summary : undefined,
    });
  }));

  return r;
}

module.exports = { buildInterviewRouter };
