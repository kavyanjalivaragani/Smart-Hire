// Standard ranking metrics. `ranked` = ids best-first; `rel` = { id: gradedRelevance (0-3) }.
const gain = (g) => Math.pow(2, g) - 1;

function precisionAtK(ranked, rel, k, thr = 1) {
  return ranked.slice(0, k).filter((id) => (rel[id] || 0) >= thr).length / k;
}
function recallAtK(ranked, rel, k, thr = 1) {
  const total = Object.values(rel).filter((g) => g >= thr).length;
  return total ? ranked.slice(0, k).filter((id) => (rel[id] || 0) >= thr).length / total : 0;
}
function mrr(ranked, rel, thr = 1) {
  const i = ranked.findIndex((id) => (rel[id] || 0) >= thr);
  return i === -1 ? 0 : 1 / (i + 1);
}
function ndcgAtK(ranked, rel, k) {
  const dcg = ranked.slice(0, k).reduce((a, id, i) => a + gain(rel[id] || 0) / Math.log2(i + 2), 0);
  const ideal = Object.values(rel).sort((a, b) => b - a).slice(0, k).reduce((a, g, i) => a + gain(g) / Math.log2(i + 2), 0);
  return ideal ? dcg / ideal : 0;
}
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

module.exports = { precisionAtK, recallAtK, mrr, ndcgAtK, mean };
