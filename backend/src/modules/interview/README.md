# AI Interview module

## First: what the existing "interview" button does
The recruiter pipeline only **schedules** an interview: choosing `interview scheduled` saves a date and
meeting link on the application and notifies the candidate (they see it under Dashboard -> Interviews).
It does not conduct anything. The AI Interview module adds two ways to actually run an interview.

## 1. Candidate: AI Mock Interview (practice)
Candidate navbar -> **Mock Interview**. Pick a role (or a job you applied to), skills, difficulty, number of
questions. The AI asks one question at a time; after each answer you get a score /10, feedback and a model
answer. Weak answers trigger one adaptive follow-up. At the end: overall score, technical / behavioral /
communication bars, strengths, gaps, and a per-question review. Optional voice: read questions aloud and
speak answers (browser speech; Chrome/Edge).

## 2. Recruiter: AI screening interview
Recruiter -> Jobs -> Applications. On each applicant card press **Send AI Interview**.
The candidate is notified and opens the link, answers (no scores shown to them), and the recruiter then sees
**View AI interview report**. The report is an advisory signal, never a decision; prompt-injection attempts in
answers are flagged.

## Install
Backend: nothing to install (uses axios/mongoose already in the project). The modules router is mounted by the
one line in app.js from the earlier module (`require('./modules').register(app)`).
Frontend: copy `frontend/src/modules/interview/` and apply `interview-frontend-integration.patch`
(from the project root: `patch -p1 < interview-frontend-integration.patch` after `cd` to a folder where a/ b/
prefixes map, or paste the 3 small edits shown below).

Manual edits:
1. `AppRouter.jsx` - import `MockInterviewPage` and `TakeInterviewPage` from `../modules/interview/...` and add inside the candidate RoleGuard:
   `<Route path="/candidate/mock-interview" element={<MockInterviewPage />} />`
   `<Route path="/candidate/ai-interview/:id" element={<TakeInterviewPage />} />`
2. `Navbar.jsx` - add `{ to: '/candidate/mock-interview', label: 'Mock Interview' }` to candidateLinks.
3. `PipelineBoard.jsx` - import `RecruiterInterviewPanel` and render `<RecruiterInterviewPanel application={app} />`
   under the GitHub button. (The patch also shows the scheduled date/link on the card.)

## Config (optional env)
- `GROQ_API_KEY` present -> LLM generates tailored questions and scores answers (blended 70% LLM + 30% rule-based).
- No key / LLM down -> automatic fallback to the offline question bank + rule-based scoring. The app never breaks.
- `INTERVIEW_MODEL` (default: GROQ_MODEL or llama-3.3-70b-versatile), `INTERVIEW_PRACTICE_PER_DAY` (default 10).

## API (all under /api/x/interview, auth required)
POST /start (candidate) - POST /assign (recruiter) - GET /mine - GET /application/:applicationId (recruiter)
GET /:id - POST /:id/answer `{answer}` or `{skip:true}`

## Tests
`node src/modules/__tests__/run-all.js` (no database, no network needed)

## Known limits (state these in your report)
- Rule-based scoring checks key-idea coverage, not deep correctness; the LLM adds judgement but can be wrong.
- Scores are advisory and unvalidated against human interviewers. Validate by having 2-3 people score ~30 answers and compare.
- Text/voice only; no video or proctoring. Speech recognition quality depends on the browser.
