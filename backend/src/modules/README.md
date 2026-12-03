# SmartHire "x" modules (drop-in, non-breaking)

Everything lives in `backend/src/modules/`. No existing file is edited except ONE line in `app.js`.

| Module | What it adds | Standalone? |
|---|---|---|
| `taxonomy/` | Skill normalization (js -> JavaScript), typo tolerance, skill extraction from text | yes, pure JS |
| `privacy/` | Blind-screening redaction (name/email/phone/gender/age/marital) | yes, pure JS |
| `scoring/` | Explainable hybrid score (semantic + skills + experience) with breakdown | needs `utils/cosineSimilarity` only |
| `evaluation/` | Precision@K, Recall@K, MRR, nDCG@K + comparison runner | yes, no DB |
| `dataset/` | Synthetic dataset (60 jobs, 120 candidates, graded labels) + seed/unseed | seed needs MongoDB |

## 1. Integrate (one line)
In `backend/src/app.js`, right before `app.use(notFound);` add:
```js
require('./modules').register(app);
```
Turn off any time: `ENABLE_X_MODULES=false`.

Optional npm scripts (backend/package.json):
```json
"x:test": "node src/modules/__tests__/run-tests.js",
"x:dataset": "node src/modules/dataset/generate.js",
"x:seed": "node src/modules/dataset/seed.js",
"x:seed:embed": "node src/modules/dataset/seed.js --embed",
"x:unseed": "node src/modules/dataset/unseed.js",
"x:eval": "node src/modules/evaluation/run.js",
"x:eval:embed": "node src/modules/evaluation/run.js --embedding"
```

## 2. Endpoints (all need a logged-in token)
- `POST /api/x/skills/normalize`  `{ "skills": ["js","reactjs"], "text": "optional" }`
- `GET  /api/x/skills/taxonomy`
- `POST /api/x/privacy/redact`    `{ "text": "...", "names": ["Ravi Kumar"] }`
- `GET  /api/x/match/explain?jobId=ID` (candidate) or `&candidateId=ID` (recruiter who owns the job)
- `GET  /api/x/eval/summary` (admin/recruiter; run `x:eval` first)

## 3. Dataset workflow
1. `npm run x:test` (no DB needed)
2. `npm run x:eval` -> table of metrics, saved to `evaluation/results.json`
3. `npm run x:seed` -> fills your DB (login `recruiter@seed.smarthire.test` / `Seed@12345`; candidates `c001@seed.smarthire.test` ...)
4. `npm run x:seed:embed` instead, if you want the existing cosine matching to work on seed data
5. `npm run x:unseed` removes ONLY seed rows (tagged by email domain / org name). Real data is untouched.

## 4. Honest limitations (put these in your report)
- Labels are synthetic (derived from role family + skill overlap), so "skills only" scoring looks near-perfect
  (circular). The point of the numbers is to show the evaluation pipeline works. For real claims, hand-label
  ~100 pairs or use a public dataset and report on that.
- Redaction is rule-based; it will miss unusual formats. It reduces, not eliminates, bias risk.
- The taxonomy is a 70-skill starter list; load ESCO/O*NET for production.
