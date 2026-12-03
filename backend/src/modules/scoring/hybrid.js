/**
 * Explainable hybrid match score:
 *   final = wS*semantic + wK*skillCoverage + wX*experienceFit
 * Weights are renormalised when a component is unavailable. Returns a full breakdown so a
 * recruiter/candidate can see WHY a score was given (explainability / human-in-the-loop).
 */
const { cosineSimilarity } = require('../../utils/cosineSimilarity');
const { normalizeSkills, extractSkillsFromText } = require('../taxonomy');

const DEFAULT_WEIGHTS = { semantic: 0.4, skills: 0.45, experience: 0.15 };

function parseRequiredYears(text = '') {
  const m = String(text).match(/(\d{1,2})\s*\+?\s*(?:-\s*\d{1,2}\s*)?(?:years?|yrs?)/i);
  return m ? Number(m[1]) : null;
}

function skillCoverage(candidateSkills, job) {
  const cand = new Set(normalizeSkills(candidateSkills).skills);
  const fromReq = normalizeSkills(job.requirements || []).skills;
  const required = fromReq.length ? fromReq : extractSkillsFromText(`${job.title} ${job.description}`);
  const matched = required.filter((s) => cand.has(s));
  const missing = required.filter((s) => !cand.has(s));
  return { required, matched, missing, coverage: required.length ? matched.length / required.length : null };
}

function experienceFit(years = 0, job) {
  const need = parseRequiredYears(`${job.title} ${job.description}`);
  if (need === null) return { required: null, candidate: years, fit: null };
  return { required: need, candidate: years, fit: years >= need ? 1 : Math.max(0, years / need) };
}

/** Pass semanticSim (0..1) if you already have it, or embeddings on profile/job. */
function hybridScore({ profile, job, semanticSim, weights = DEFAULT_WEIGHTS }) {
  let sem = semanticSim;
  if (sem === undefined && profile.embedding?.length && job.embedding?.length) {
    // clamp at 0 instead of remapping -1..1 to 0..100 (which makes unrelated text show ~50%)
    sem = Math.max(0, cosineSimilarity(profile.embedding, job.embedding));
  }
  const sk = skillCoverage(profile.skills || [], job);
  const ex = experienceFit(profile.yearsOfExperience || 0, job);

  const parts = [
    ['semantic', sem ?? null, weights.semantic],
    ['skills', sk.coverage, weights.skills],
    ['experience', ex.fit, weights.experience],
  ].filter(([, v]) => v !== null && v !== undefined);

  const wSum = parts.reduce((a, [, , w]) => a + w, 0) || 1;
  const final = parts.reduce((a, [, v, w]) => a + v * (w / wSum), 0);

  const reasons = [];
  if (sk.matched.length) reasons.push(`Matches ${sk.matched.length}/${sk.required.length} required skills: ${sk.matched.join(', ')}`);
  if (sk.missing.length) reasons.push(`Missing: ${sk.missing.join(', ')}`);
  if (ex.required !== null)
    reasons.push(ex.fit === 1 ? `Meets ${ex.required}+ years requirement` : `Has ${ex.candidate} yrs, job asks ${ex.required}+`);
  if (sem !== undefined && sem !== null) reasons.push(`Semantic similarity ${(sem * 100).toFixed(0)}%`);

  return {
    score: Math.round(final * 100),
    breakdown: {
      semantic: sem ?? null,
      skills: sk,
      experience: ex,
      weightsUsed: Object.fromEntries(parts.map(([k, , w]) => [k, +(w / wSum).toFixed(2)])),
    },
    reasons,
  };
}

module.exports = { hybridScore, skillCoverage, experienceFit, parseRequiredYears, DEFAULT_WEIGHTS };
