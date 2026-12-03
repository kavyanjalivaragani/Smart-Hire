const SKILLS = require('./skills.data');

const clean = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[()\[\]{},;:!?'"]/g, '')
    .replace(/\s+/g, ' ');

const ALIAS = new Map(); // cleaned alias -> canonical name
const BY_NAME = new Map();
for (const sk of SKILLS) {
  BY_NAME.set(sk.name, sk);
  ALIAS.set(clean(sk.name), sk.name);
  sk.aliases.forEach((a) => ALIAS.set(clean(a), sk.name));
}

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

/** Map one raw skill string to a canonical skill name, or null if unknown. */
function normalizeSkill(raw) {
  const c = clean(raw);
  if (!c) return null;
  if (ALIAS.has(c)) return ALIAS.get(c);
  if (c.length >= 6) {
    // tolerate one typo ("javascipt", "postgress") for longer names only
    for (const [alias, name] of ALIAS) {
      if (alias.length >= 6 && Math.abs(alias.length - c.length) <= 1 && levenshtein(alias, c) <= 1) return name;
    }
  }
  return null;
}

/** Normalize a list -> { skills: canonical[] (deduped), unknown: raw[] } */
function normalizeSkills(list = []) {
  const skills = new Set();
  const unknown = [];
  for (const raw of list) {
    const n = normalizeSkill(raw);
    if (n) skills.add(n);
    else if (String(raw || '').trim()) unknown.push(String(raw).trim());
  }
  return { skills: [...skills], unknown };
}

/** Find taxonomy skills mentioned inside free text (job description / resume). */
function extractSkillsFromText(text = '') {
  const hay = ` ${String(text).toLowerCase().replace(/[^a-z0-9+#./\- ]/g, ' ')} `;
  const found = new Set();
  for (const [alias, name] of ALIAS) {
    if (alias.length < 2) continue;
    const esc = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(^|[^a-z0-9+#])${esc}($|[^a-z0-9+#])`).test(hay)) found.add(name);
  }
  return [...found];
}

const categoryOf = (name) => BY_NAME.get(name)?.category || 'other';

module.exports = { normalizeSkill, normalizeSkills, extractSkillsFromText, categoryOf, SKILLS };
