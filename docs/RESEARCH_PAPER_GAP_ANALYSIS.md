# Research Paper Gap Analysis for SmartHire 2.0

This is a synthesis of the three papers supplied with the project. It distinguishes their stated limitations from proposed SmartHire extensions.

## Paper 1 — Nexus: A Multi-Modal Framework for Semantic Job Matching and AI-Driven Resume Analysis (sH3)
### What it contributes
- Hybrid resume parsing: text extraction plus OCR fallback for scanned PDFs.
- Hybrid NER: transformer-based extraction plus curated skill/title dictionaries.
- Dual semantic matching using BERT and Sentence-BERT.
- Multi-stage filtering: dynamic thresholds, fallback, deduplication/pruning.
- Structured JSON LLM resume evaluation and ATS feedback.
- Real-time job API integration.

### Drawbacks / future work explicitly identified by the paper
- Recommendation feedback loop could be improved to make recommendations more precise.
- Resume parsing resilience could improve, including automatic resume-segment extraction.
- Job-domain prediction from resume content could be more accurate.
- Single-source Adzuna dependency limits job availability and creates a point of failure.
- Future work proposes multiple job APIs, aggregation, deduplication/ranking, parallel searches and comprehensive skill taxonomies.
- Matching quality versus query complexity and potential model bias remain open issues.

### SmartHire response
- Build a feedback signal (save, dismiss, apply, recruiter shortlist, interview, offer) but do not treat clicks as ground-truth relevance.
- Add parsing confidence and field-level evidence; flag low-confidence extraction for candidate correction.
- Normalize role families and skills through ESCO/O*NET taxonomies.
- Use multiple permitted job sources or a controlled import feed, preserve source attribution, deduplicate, and expire stale postings.
- Benchmark current cosine matching against a hybrid retrieval/reranking baseline using Precision@K, Recall@K and nDCG@K.

## Paper 2 — MAIS: Exploring human-AI interaction in fair and transparent recruitment with a multi-agent LLM-based system (sH2)
### What it contributes
- Modular agents for interviewing, monitoring/inspection and reviewing.
- Semi-structured interviews with text and speech channels, multilingual interaction.
- Monitoring and safeguards against misuse and prompt injection.
- Focus on trust, transparency, perceived fairness and human-centered interaction.
- A two-part usability/perception study with 22 participants.

### Risks and limitations relevant to SmartHire
- Recruitment is high stakes: bias, misinformation, security and prompt injection can undermine fairness and trust.
- Candidate perceptions of fairness depend on AI literacy, quality of explanations and interpersonal interaction.
- AI-assisted interviews can create concerns about authenticity and cheating.
- The paper's evaluation is a relatively small user study (22 participants), so results should not be generalized as universal proof.
- AI should augment rather than replace human judgment.

### SmartHire response
- Show candidates and recruiters what data was analyzed and why a recommendation was produced.
- Add human override, correction and appeal mechanisms.
- Treat AI interview feedback as coaching/structured notes, not automatic rejection.
- Add prompt-injection defenses: treat resumes, READMEs and uploaded text as untrusted data; delimit content and instruct the model not to follow embedded instructions.
- Keep audit records of model/version, input evidence references, output and human decision.
- Evaluate with a larger and more diverse participant group; report limitations honestly.

## Paper 3 — Agentic AI for Human Resources: LLM-Driven Candidate Assessment (sH1)
### What it contributes
- Role-specific LLM-generated evaluation rubrics.
- Multi-source assessment from CVs, job descriptions, interview transcripts and HR feedback.
- Dimension-level ratings with justifications and candidate comparisons.
- Listwise LLM mini-tournaments, Plackett–Luce aggregation and active learning for global ranking.
- Emphasis on interpretability, adaptability and auditability.

### Research design ideas to adopt carefully
- Generate a role-specific rubric from job requirements, then score only evidence-backed dimensions.
- Each rating should include supporting resume/GitHub/interview evidence and an uncertainty indicator.
- Compare candidate groups only after structured per-candidate evidence is available.
- A Plackett–Luce/listwise ranking extension could be a research experiment after a labelled benchmark exists.

### Important caution
- Do not claim to reproduce this paper's ranking algorithm unless the full tournament, aggregation, uncertainty and evaluation pipeline is implemented.
- Do not let an LLM invent evidence or use vague traits such as "culture fit" as an opaque ranking factor.

## Combined research gap and proposed contribution
A defensible SmartHire contribution is an **evidence-grounded, explainable talent profile and job-matching workflow** that combines:
1. Resume-derived skills and experience with confidence/evidence.
2. Candidate-consented public GitHub project evidence.
3. Job-specific skill taxonomy and structured search filters.
4. Explainable hybrid ranking and recruiter-facing analytics.
5. Candidate-recruiter networking with consent.
6. Human review, correction, auditability and fairness evaluation.

This is more defensible than merely adding more AI features. The contribution should be evaluated against a baseline and reported with measured results, not asserted as "more accurate" without evidence.
