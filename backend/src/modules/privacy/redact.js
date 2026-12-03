/**
 * Blind-screening helper: removes personal identifiers and gender/age/marital cues
 * from text BEFORE it is sent to an LLM or used for ranking.
 */
const RULES = [
  ['email', /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[EMAIL]'],
  ['url', /\bhttps?:\/\/[^\s)]+|\bwww\.[^\s)]+/gi, '[URL]'],
  // digit runs with separators; the callback below only accepts >=10 digits (so "2019-2023" is safe)
  ['phone', /(?:\+\d{1,3}[\s-]?)?\(?\d[\d\s().-]{8,16}\d/g, '[PHONE]'],
  ['dob', /\b(?:date of birth|dob|born on)\s*[:\-]?\s*[\w\s,\/.-]{4,20}/gi, '[DOB]'],
  ['age', /\b(?:age|aged)\s*[:\-]?\s*\d{2}\b/gi, '[AGE]'],
  ['marital', /\b(?:marital status\s*[:\-]?\s*\w+|married|unmarried|single|divorced)\b/gi, '[MARITAL]'],
  ['gender', /\b(?:gender\s*[:\-]?\s*\w+|male|female|mr\.?|mrs\.?|ms\.?|miss)\b/gi, '[GENDER]'],
  ['pronoun', /\b(?:he|she|him|her|his|hers|himself|herself)\b/gi, 'they'],
];

function redact(text = '', { names = [] } = {}) {
  let out = String(text);
  const counts = {};
  for (const name of names.filter(Boolean)) {
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(esc, 'gi'), () => ((counts.name = (counts.name || 0) + 1), '[NAME]'));
  }
  for (const [key, re, token] of RULES) {
    out = out.replace(re, (m) => {
      if (key === 'phone') {
        if (m.replace(/\D/g, '').length < 10) return m;
        if (/^(?:(?:19|20)\d{2}[\s-]*)+$/.test(m.trim())) return m; // year ranges like 2019-2023 2024
      }
      counts[key] = (counts[key] || 0) + 1;
      return token;
    });
  }
  return { text: out, redactions: counts };
}

module.exports = { redact };
