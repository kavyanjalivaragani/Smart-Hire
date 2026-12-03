# SmartHire 2.0 — Research & Development Roadmap

## Product direction
A human-in-the-loop recruitment and talent intelligence platform. AI provides evidence-backed assistance; recruiters retain hiring decisions.

## Implemented in this update
- Job search filters: title/description/requirements keyword, location, company, category, employment type, posting recency, newest/oldest sorting, pagination.
- Candidate GitHub public-profile analysis: retrieves public profile and up to 20 recently updated non-fork repositories, summarizes repository metadata/language counts, and asks Groq for evidence-grounded structured feedback.
- Recruiter analytics: applicant experience bands, match-score bands, common skills, and candidate-level application summaries.
- Professional network: discover candidate/recruiter accounts, send connection requests, accept/decline, and list accepted connections.
- Existing resume feedback, candidate-job embeddings, applications, interview scheduling, messaging, notifications, admin and plan/quota modules remain in the project.

## Important implementation limitations
- Job search only searches jobs stored in this SmartHire MongoDB database. It is not an external live job aggregator.
- Search location/company matching is text-based. Geospatial distance/radius search needs normalized coordinates and geocoding.
- GitHub analysis uses public GitHub REST API data. It does not clone or execute repositories, inspect private repositories, or prove authorship. Public API rate limits apply. Add a GitHub token through server environment configuration only if rate limits require it; never expose it to the browser.
- AI GitHub findings are suggestions, not a hiring verdict. Repository metadata can be incomplete or misleading.
- Recruiter analytics show descriptive statistics, not validated predictions.
- Networking is a basic connection-request workflow; it is not a complete LinkedIn clone (no feed, endorsements, groups, jobs messaging permissions policy, or profile verification).
- The current matching score is still cosine similarity over one embedding; this update does not claim to implement BERT+SBERT dual ranking, multi-agent assessment, or Plackett–Luce ranking.
- Existing interview scheduling, email alerts, notifications, admin and quota code should be tested end-to-end before claiming production readiness.

## Recommended architecture next
1. Normalize Job data: title, company, locationText, country, region, city, latitude, longitude, employmentType, seniority, postedAt, expiresAt, source, externalId, skills, description, embedding.
2. Build an ingestion pipeline with source adapters, validation, deduplication (source+externalId; fallback company+title+location+description hash), freshness checks, and provenance.
3. Search pipeline: structured filters first, semantic retrieval second, reranking third. Never let semantic score override hard filters such as location or employment type.
4. Candidate evidence profile: resume evidence, GitHub repository evidence, verified skills, work experience, projects, and candidate corrections.
5. Recruiter insights: distributions and evidence cards with drill-down to candidate records. Do not expose sensitive attributes or infer personality.
6. Networking: connection state, consent, block/report, rate limits, and messaging only after acceptance if desired.
7. Fairness & explainability: show matching factors and source evidence; hide protected attributes from scoring; human review; appeal/correction mechanism; audit logs.
8. Evaluation: labelled relevance dataset, train/validation/test split, human ratings, ranking metrics, subgroup fairness checks, and usability testing.

## Dataset plan
Use separate datasets for different purposes; do not treat one resume/job dataset as ground truth for hiring suitability.

### Job and skills taxonomy
- O*NET: occupational titles, tasks, skills, knowledge, and work activities. Use as a structured occupation/skill reference; verify current terms and licensing before redistribution.
- ESCO: multilingual occupations and skills taxonomy. Use to normalize job titles and skill synonyms; review the reuse terms.
- Public job-posting datasets from Kaggle or academic repositories: use for job-search and ranking experiments only after checking dataset provenance, date, geography, duplicates, and license.
- Your own seeded job postings: create a small transparent demo dataset for UI and integration tests. Label it synthetic.

### Resume and candidate data
- Use synthetic resumes or consented/anonymized resumes. Do not scrape personal resumes or upload identifiable applicant data to public datasets.
- Create annotation fields: extracted skills, experience, education, role family, project evidence, and human relevance labels.
- Keep PII (name, email, phone, address) separate from model features. Do not use protected attributes in ranking.

### GitHub data
- For live candidate analysis, use the GitHub public API with the candidate's consent and a username they provide.
- For offline experiments, create a benchmark of public repositories with explicit provenance and license checks. Do not assume repository stars or language counts equal skill.

## Evaluation metrics
- Job search: filter correctness, zero-result rate, latency, duplicate rate, freshness.
- Matching: Precision@K, Recall@K, nDCG@K, MRR, human relevance rating.
- Resume parsing: field-level precision/recall/F1 against manually annotated synthetic/consented examples.
- GitHub analysis: evidence citation accuracy, unsupported-claim rate, human reviewer agreement.
- Recruiter analytics: data correctness against MongoDB ground truth.
- Fairness: compare error/recommendation rates across appropriately consented and legally permissible groups; avoid collecting sensitive attributes unless there is a lawful, ethical evaluation basis.
- Usability: task completion, time-on-task, SUS or a comparable questionnaire.

## Suggested delivery phases
- Phase A: stabilize existing modules and test.
- Phase B: job search + data ingestion and taxonomy.
- Phase C: GitHub evidence analysis.
- Phase D: recruiter analytics and explainable candidate comparison.
- Phase E: networking and consent controls.
- Phase F: research evaluation, fairness audit, security review, deployment.

## Run locally
Backend: `cd backend && npm install && npm run dev`
Frontend: `cd frontend && npm install && npm run dev`
Set environment variables locally using `.env.example` files. Never commit `.env`.
