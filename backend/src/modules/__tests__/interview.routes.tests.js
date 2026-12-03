// HTTP-level tests with in-memory fakes (no MongoDB, no network): access control + flow.
const assert = require('assert');
const express = require('express');
const { buildInterviewRouter } = require('../interview/routes');

// ---- tiny in-memory fakes ----
let seq = 0;
const makeStore = () => {
  const rows = [];
  const wrap = (row) => ({
    ...row,
    toObject: () => JSON.parse(JSON.stringify(rows.find((r) => r._id === row._id))),
    markModified() {},
    async save() { Object.assign(rows.find((r) => r._id === this._id), JSON.parse(JSON.stringify({ ...this, toObject: undefined, markModified: undefined, save: undefined }))); },
  });
  const match = (r, q) => Object.entries(q).every(([k, v]) => (v && v.$ne !== undefined ? r[k] !== v.$ne : v && v.$gte ? true : String(r[k]) === String(v)));
  const chain = (arr) => ({ sort: () => chain(arr), limit: () => chain(arr), populate: () => chain(arr), then: (res) => res(arr.map(wrap)) });
  return {
    rows,
    async create(d) { const row = { _id: `s${++seq}`, createdAt: new Date(), ...JSON.parse(JSON.stringify(d)) }; rows.push(row); return wrap(row); },
    async findById(id) { const r = rows.find((x) => x._id === id); return r ? wrap(r) : null; },
    async findOne(q) { const r = rows.find((x) => match(x, q)); return r ? wrap(r) : null; },
    find(q) { return chain(rows.filter((r) => match(r, q))); },
    async countDocuments(q) { return rows.filter((r) => match(r, q)).length; },
  };
};

const ORG_A = 'orgA', ORG_B = 'orgB';
const users = {
  cand1: { _id: 'cand1', role: 'candidate' },
  cand2: { _id: 'cand2', role: 'candidate' },
  recA: { _id: 'recA', role: 'recruiter', organization: ORG_A },
  recB: { _id: 'recB', role: 'recruiter', organization: ORG_B },
};
const job = { _id: 'job1', title: 'Backend Developer', organization: ORG_A, requirements: ['Node.js', 'MongoDB'], description: '2+ years Node.js' };
const application = { _id: 'app1', candidate: 'cand1', job };
const notifications = [];

const Session = makeStore();
// Job.findById(...) must work both awaited directly and with .select():
const JobFake = { findById: (id) => { const p = Promise.resolve(id === 'job1' ? job : null); p.select = () => Promise.resolve(id === 'job1' ? job : null); return p; } };
const router2 = buildInterviewRouter({ Session, Job: JobFake, Application: { findById: (id) => ({ populate: async () => (id === 'app1' ? application : null) }) }, Notification: { create: async (n) => notifications.push(n) }, llm: null, aiLimiter: (req, res, next) => next() });

const app = express();
app.use(express.json());
app.use((req, res, next) => { req.user = users[req.headers['x-user']]; if (!req.user) return res.status(401).json({ message: 'no user' }); next(); });
app.use('/api/x/interview', router2);

const GOOD = 'A closure is a function that keeps access to its outer lexical scope. For example a counter with a private variable. I used it in my project.';
const tests = [];
const t = (n, f) => tests.push([n, f]);
let base;
const call = async (user, method, path, body) => {
  const r = await fetch(base + '/api/x/interview' + path, { method, headers: { 'content-type': 'application/json', 'x-user': user }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: await r.json() };
};

let practiceId, screeningId;
t('candidate starts practice: gets first question, no answers/keys leaked', async () => {
  const r = await call('cand1', 'POST', '/start', { role: 'Backend Developer', skills: ['Node.js', 'MongoDB'], numQuestions: 3 });
  assert.equal(r.status, 201);
  practiceId = r.body.data.id;
  assert(r.body.data.currentQuestion.text);
  assert(!JSON.stringify(r.body).includes('expectedPoints'));
});
t('start requires role or jobId; recruiters cannot start practice', async () => {
  assert.equal((await call('cand1', 'POST', '/start', {})).status, 400);
  assert.equal((await call('recA', 'POST', '/start', { role: 'x' })).status, 403);
});
t('practice: answering returns feedback and finishes with a summary', async () => {
  let r, guard = 0;
  do { r = await call('cand1', 'POST', `/${practiceId}/answer`, { answer: GOOD }); } while (!r.body.data.done && guard++ < 12);
  assert(r.body.data.done);
  assert(r.body.data.feedback && typeof r.body.data.feedback.score === 'number');
  assert(r.body.data.summary.overall >= 0);
  assert.equal((await call('cand1', 'POST', `/${practiceId}/answer`, { answer: GOOD })).status, 400);
});
t('another candidate cannot read or answer my session', async () => {
  assert.equal((await call('cand2', 'GET', `/${practiceId}`)).status, 403);
  assert.equal((await call('cand2', 'POST', `/${practiceId}/answer`, { answer: GOOD })).status, 404);
});
t('recruiter assigns screening: candidate notified; duplicate assignment blocked', async () => {
  const r = await call('recA', 'POST', '/assign', { applicationId: 'app1', numQuestions: 3 });
  assert.equal(r.status, 201);
  screeningId = r.body.data.id;
  assert.equal(notifications.length, 1);
  assert(notifications[0].link.endsWith(screeningId));
  assert.equal((await call('recA', 'POST', '/assign', { applicationId: 'app1' })).status, 400);
});
t('recruiter from another organization is blocked', async () => {
  assert.equal((await call('recB', 'POST', '/assign', { applicationId: 'app1' })).status, 403);
  assert.equal((await call('recB', 'GET', `/${screeningId}`)).status, 403);
  assert.equal((await call('recB', 'GET', '/application/app1')).status, 403);
});
t('screening: candidate gets NO scores or feedback while answering or after finishing', async () => {
  let r, guard = 0;
  do { r = await call('cand1', 'POST', `/${screeningId}/answer`, { answer: GOOD }); assert(r.body.data.feedback === undefined); } while (!r.body.data.done && guard++ < 12);
  assert(r.body.data.summary === undefined);
  const view = await call('cand1', 'GET', `/${screeningId}`);
  assert(view.body.data.summary === undefined);
  assert(!JSON.stringify(view.body).includes('"score"'));
});
t('screening: the owning recruiter sees the full report with the advisory notice', async () => {
  const r = await call('recA', 'GET', '/application/app1');
  assert.equal(r.status, 200);
  assert.equal(r.body.data[0].status, 'completed');
  assert(r.body.data[0].summary.advisory.includes('human'));
  const one = await call('recA', 'GET', `/${screeningId}`);
  assert(one.body.data.summary.overall >= 0);
});

(async () => {
  const server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
  let pass = 0;
  for (const [name, fn] of tests) {
    try { await fn(); pass++; console.log('  ok -', name); }
    catch (e) { console.error('  FAIL -', name, '\n    ', e.message); process.exitCode = 1; }
  }
  console.log(`\ninterview routes: ${pass}/${tests.length} tests passed`);
  server.close();
})();
