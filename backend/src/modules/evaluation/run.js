/**
 * Offline ranking evaluation against the synthetic labels (no database needed).
 *   node src/modules/evaluation/run.js                 # compares tfidf | skills | hybrid
 *   node src/modules/evaluation/run.js --embedding     # adds your MiniLM embedding baseline + hybrid-embedding
 * Writes evaluation/results.json (used by GET /api/x/eval/summary).
 */
const fs = require('fs');
const path = require('path');
const { jobs, candidates, labels } = require('../dataset/generate');
const { buildIdf, vectorize, cosine } = require('../scoring/tfidf');
const { hybridScore, skillCoverage } = require('../scoring/hybrid');
const M = require('./metrics');

const jobText = (j) => `${j.title}. ${j.description} ${j.requirements.join(', ')}`;
const candText = (c) => `${c.careerGoal}. ${c.skills.join(', ')}. ${c.resumeText}`;

async function buildScorers(useEmbedding) {
  const idf = buildIdf([...jobs.map(jobText), ...candidates.map(candText)]);
  const jv = Object.fromEntries(jobs.map((j) => [j.id, vectorize(jobText(j), idf)]));
  const cv = Object.fromEntries(candidates.map((c) => [c.id, vectorize(candText(c), idf)]));
  const tfidf = (j, c) => cosine(jv[j.id], cv[c.id]);
  const skills = (j, c) => skillCoverage(c.skills, j).coverage ?? 0;
  const hybrid = (j, c) => hybridScore({ profile: c, job: j, semanticSim: tfidf(j, c) }).score / 100;

  const scorers = { 'tfidf (keyword baseline)': tfidf, 'skills only': skills, 'hybrid (tfidf+skills+exp)': hybrid };

  if (useEmbedding) {
    const { getEmbedding } = require('../../services/embedding.service');
    const { cosineSimilarity } = require('../../utils/cosineSimilarity');
    const je = {}, ce = {};
    for (const j of jobs) je[j.id] = await getEmbedding(jobText(j));
    for (const c of candidates) ce[c.id] = await getEmbedding(candText(c));
    const emb = (j, c) => Math.max(0, cosineSimilarity(je[j.id], ce[c.id]));
    scorers['embedding (current app)'] = emb;
    scorers['hybrid (embedding+skills+exp)'] = (j, c) => hybridScore({ profile: c, job: j, semanticSim: emb(j, c) }).score / 100;
  }
  return scorers;
}

(async () => {
  const scorers = await buildScorers(process.argv.includes('--embedding'));
  const results = {};
  for (const [name, fn] of Object.entries(scorers)) {
    const acc = { 'P@5': [], 'P@10': [], 'R@10': [], MRR: [], 'nDCG@10': [] };
    for (const j of jobs) {
      const ranked = candidates.map((c) => ({ id: c.id, s: fn(j, c) })).sort((a, b) => b.s - a.s).map((x) => x.id);
      const rel = labels[j.id];
      acc['P@5'].push(M.precisionAtK(ranked, rel, 5, 2));
      acc['P@10'].push(M.precisionAtK(ranked, rel, 10, 2));
      acc['R@10'].push(M.recallAtK(ranked, rel, 10, 2));
      acc.MRR.push(M.mrr(ranked, rel, 2));
      acc['nDCG@10'].push(M.ndcgAtK(ranked, rel, 10));
    }
    results[name] = Object.fromEntries(Object.entries(acc).map(([k, v]) => [k, +M.mean(v).toFixed(3)]));
  }
  console.table(results);
  fs.writeFileSync(
    path.join(__dirname, 'results.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), jobs: jobs.length, candidates: candidates.length, relevantThreshold: 'grade>=2', note: 'Synthetic labels: validates pipeline, not real-world hiring accuracy.', results }, null, 2)
  );
})();
