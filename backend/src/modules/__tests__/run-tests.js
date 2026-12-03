// Zero-dependency tests:  node src/modules/__tests__/run-tests.js
const assert = require('assert');
const { normalizeSkill, normalizeSkills, extractSkillsFromText } = require('../taxonomy');
const { redact } = require('../privacy/redact');
const { hybridScore, parseRequiredYears } = require('../scoring/hybrid');
const M = require('../evaluation/metrics');

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ok -', name); };

t('taxonomy: aliases map to canonical names', () => {
  assert.equal(normalizeSkill('ReactJS'), 'React');
  assert.equal(normalizeSkill('k8s'), 'Kubernetes');
  assert.equal(normalizeSkill('Postgres'), 'PostgreSQL');
  assert.equal(normalizeSkill('C++'), 'C++');
});
t('taxonomy: tolerates one typo, rejects nonsense', () => {
  assert.equal(normalizeSkill('javascipt'), 'JavaScript');
  assert.equal(normalizeSkill('underwater basket weaving'), null);
});
t('taxonomy: dedupes and reports unknown', () => {
  const r = normalizeSkills(['js', 'JavaScript', 'Node', 'xyzzy']);
  assert.deepEqual(r.skills.sort(), ['JavaScript', 'Node.js']);
  assert.deepEqual(r.unknown, ['xyzzy']);
});
t('taxonomy: extracts skills from free text', () => {
  const s = extractSkillsFromText('Looking for React and Node.js dev, C++ a plus, good with Docker.');
  ['React', 'Node.js', 'C++', 'Docker'].forEach((x) => assert(s.includes(x), x));
  assert(!extractSkillsFromText('go ahead and relax').includes('Java'));
});
t('privacy: redacts contact info and gender cues', () => {
  const r = redact('Ravi Kumar, male, Email: ravi@x.com, Phone +91 98765 43210. He built APIs.', { names: ['Ravi Kumar'] });
  assert(!/ravi@x\.com|98765|Ravi|\bHe\b|male/i.test(r.text), r.text);
  assert(r.redactions.email === 1 && r.redactions.name === 1);
});
t('privacy: keeps year ranges, still catches phones', () => {
  const r = redact('Worked 2019-2023 2024 at X. Call 98765 43210');
  assert(r.text.includes('2019-2023 2024') && r.text.includes('[PHONE]'), r.text);
});
t('hybrid: skill match + experience produce explainable score', () => {
  const job = { title: 'Backend Developer', description: '3+ years experience required.', requirements: ['Node.js', 'MongoDB', 'REST APIs', 'Docker'] };
  const good = hybridScore({ profile: { skills: ['nodejs', 'mongo', 'RESTful', 'docker'], yearsOfExperience: 4 }, job, semanticSim: 0.7 });
  const weak = hybridScore({ profile: { skills: ['photoshop'], yearsOfExperience: 1 }, job, semanticSim: 0.2 });
  assert(good.score > 85 && weak.score < 30, `${good.score} / ${weak.score}`);
  assert(good.breakdown.skills.missing.length === 0 && weak.breakdown.skills.missing.length === 4);
  assert(good.reasons.length >= 2);
});
t('hybrid: weights renormalise when a component is missing', () => {
  const r = hybridScore({ profile: { skills: ['React'], yearsOfExperience: 0 }, job: { title: 'Dev', description: 'x', requirements: ['React'] } });
  assert.equal(r.score, 100);
  assert.equal(Object.keys(r.breakdown.weightsUsed).join(), 'skills');
});
t('hybrid: parses years requirement', () => {
  assert.equal(parseRequiredYears('Need 5+ years of Java'), 5);
  assert.equal(parseRequiredYears('Freshers welcome'), null);
});
t('metrics: P@k, MRR, nDCG on a known ranking', () => {
  const rel = { a: 3, b: 0, c: 2, d: 1 };
  const ranked = ['b', 'a', 'c', 'd'];
  assert.equal(M.precisionAtK(ranked, rel, 2, 2), 0.5);
  assert.equal(M.mrr(ranked, rel, 2), 0.5);
  assert.equal(M.recallAtK(ranked, rel, 3, 2), 1);
  const perfect = M.ndcgAtK(['a', 'c', 'd', 'b'], rel, 4);
  assert(Math.abs(perfect - 1) < 1e-9);
  assert(M.ndcgAtK(ranked, rel, 4) < 1);
});

console.log(`\n${pass} tests passed`);
