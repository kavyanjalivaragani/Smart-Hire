// Dependency-free TF-IDF cosine scorer. Works offline; used as an embedding stand-in
// for tests/evaluation, and as a keyword signal in hybrid ranking.
const tokenize = (t) =>
  (String(t || '').toLowerCase().match(/[a-z0-9+#.]+/g) || [])
    .map((x) => x.replace(/^\.+|\.+$/g, ''))
    .filter((x) => x.length > 1);

function buildIdf(docs) {
  const df = new Map();
  docs.forEach((d) => new Set(tokenize(d)).forEach((tok) => df.set(tok, (df.get(tok) || 0) + 1)));
  const n = docs.length;
  const idf = new Map();
  df.forEach((v, k) => idf.set(k, Math.log((n + 1) / (v + 1)) + 1));
  return idf;
}

function vectorize(text, idf) {
  const tf = new Map();
  tokenize(text).forEach((tok) => tf.set(tok, (tf.get(tok) || 0) + 1));
  const vec = new Map();
  let norm = 0;
  tf.forEach((c, tok) => {
    const w = (1 + Math.log(c)) * (idf.get(tok) || 1);
    vec.set(tok, w);
    norm += w * w;
  });
  return { vec, norm: Math.sqrt(norm) };
}

function cosine(a, b) {
  if (!a.norm || !b.norm) return 0;
  let dot = 0;
  const [small, big] = a.vec.size < b.vec.size ? [a.vec, b.vec] : [b.vec, a.vec];
  small.forEach((w, tok) => {
    if (big.has(tok)) dot += w * big.get(tok);
  });
  return dot / (a.norm * b.norm);
}

module.exports = { tokenize, buildIdf, vectorize, cosine };
