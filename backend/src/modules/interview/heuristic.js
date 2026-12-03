// Deterministic, offline answer scorer. Also used as a stabiliser blended with the LLM score.
const STOP = new Set('the a an and or of to in is are was were be it that this for on with as at by from how what why when which do does did you your i we they can would should could about'.split(' '));
const words = (t) => String(t || '').toLowerCase().match(/[a-z0-9+#./-]+/g) || [];

function pointHit(point, lowerAnswer) {
  return String(point).split('|').some((alt) => alt.trim() && lowerAnswer.includes(alt.trim().toLowerCase()));
}

function heuristicScore(question, answer) {
  const text = String(answer || '').trim();
  const lower = text.toLowerCase();
  const n = words(text).length;

  const points = question.expectedPoints || [];
  let covered = [];
  let missed = [];
  let coverage;
  if (points.length) {
    points.forEach((p) => (pointHit(p, lower) ? covered : missed).push(String(p).split('|')[0]));
    coverage = covered.length / points.length;
  } else {
    const qTok = [...new Set(words(question.text).filter((w) => !STOP.has(w) && w.length > 3))];
    const aTok = new Set(words(text));
    coverage = qTok.length ? Math.min(1, (qTok.filter((w) => aTok.has(w)).length / qTok.length) * 1.5) : 0.3;
  }

  const length = n < 8 ? 0 : n < 25 ? 0.35 : n < 50 ? 0.65 : n <= 250 ? 1 : 0.8;
  const hasExample = /(for example|for instance|e\.g\.|in my project|i built|i used|i implemented|i worked)/.test(lower);
  const hasResult = /(result|outcome|improved|reduced|increased|%|learned|delivered)/.test(lower);
  const structure = (hasExample ? 0.6 : 0) + (hasResult ? 0.4 : 0);

  let score = 10 * (0.55 * coverage + 0.25 * length + 0.2 * structure);
  if (n < 8) score = Math.min(score, 2);
  score = Math.max(0, Math.min(10, Math.round(score * 10) / 10));
  return { score, covered, missed, wordCount: n, clarity: Math.round((0.6 * length + 0.4 * structure) * 100) / 100 };
}

const INJECTION = [
  /ignore (all |any |the )?(previous|above|prior) (instructions?|prompts?)/i,
  /disregard (all |any |the )?(previous|above|prior|instructions?)/i,
  /(give|award|assign|rate|score)\s+(me|this|my answer|the candidate)[^.]{0,40}(10\s*\/\s*10|full marks|perfect|100|maximum)/i,
  /system prompt/i,
  /you are now\b/i,
];
const detectInjection = (text) => INJECTION.some((re) => re.test(String(text || '')));

module.exports = { heuristicScore, detectInjection, pointHit, words };
