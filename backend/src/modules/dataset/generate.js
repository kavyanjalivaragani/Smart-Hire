/**
 * Synthetic, deterministic dataset generator (seeded RNG -> same output every run).
 *   node src/modules/dataset/generate.js
 * Writes dataset/jobs.json, candidates.json, labels.json.
 * LABELS ARE SYNTHETIC (derived from role family + skill overlap). Use them to test the
 * pipeline; for real claims, hand-label ~100 pairs or use a public dataset (see README).
 */
const fs = require('fs');
const path = require('path');

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = rng(42);
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const sample = (arr, n) => [...arr].sort(() => R() - 0.5).slice(0, n);
const int = (lo, hi) => lo + Math.floor(R() * (hi - lo + 1));

const FAMILIES = {
  frontend: {
    titles: ['Frontend Developer', 'React Developer', 'UI Engineer', 'Web Developer'],
    core: ['JavaScript', 'React', 'HTML', 'CSS', 'TypeScript', 'Redux', 'Tailwind CSS', 'Responsive Design', 'Git', 'Jest'],
  },
  backend: {
    titles: ['Backend Developer', 'Node.js Engineer', 'API Developer', 'Software Engineer (Backend)'],
    core: ['Node.js', 'Express', 'MongoDB', 'REST API', 'SQL', 'PostgreSQL', 'Authentication', 'Docker', 'Redis', 'Git'],
  },
  data: {
    titles: ['Data Scientist', 'Machine Learning Engineer', 'NLP Engineer', 'Data Analyst'],
    core: ['Python', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-learn', 'SQL', 'Statistics', 'Deep Learning', 'NLP', 'Data Visualization'],
  },
  devops: {
    titles: ['DevOps Engineer', 'Site Reliability Engineer', 'Cloud Engineer', 'Platform Engineer'],
    core: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform', 'Linux', 'Monitoring', 'Python', 'Git', 'Azure'],
  },
  mobile: {
    titles: ['Android Developer', 'Mobile App Developer', 'Flutter Developer', 'React Native Developer'],
    core: ['Android', 'Kotlin', 'Flutter', 'React Native', 'Firebase', 'Git', 'REST API', 'iOS', 'Swift', 'JavaScript'],
  },
  qa: {
    titles: ['QA Engineer', 'Test Automation Engineer', 'SDET', 'Quality Analyst'],
    core: ['Test Automation', 'Selenium', 'Cypress', 'Manual Testing', 'Postman', 'Jest', 'SQL', 'Agile', 'CI/CD', 'Git'],
  },
};
const COMPANIES = ['NovaTech', 'BlueRiver Labs', 'Kiran Systems', 'Orbit Soft', 'Pixel Forge', 'Datawave', 'CloudNest', 'Zenith Apps', 'Lumen AI', 'CodeCraft'];
const CITIES = ['Hyderabad', 'Bengaluru', 'Pune', 'Chennai', 'Remote', 'Visakhapatnam'];
const ALIASY = { JavaScript: ['JavaScript', 'JS'], 'Node.js': ['Node.js', 'NodeJS'], 'REST API': ['REST APIs', 'RESTful services'], 'Machine Learning': ['Machine Learning', 'ML'], PostgreSQL: ['PostgreSQL', 'Postgres'], Kubernetes: ['Kubernetes', 'K8s'], React: ['React', 'ReactJS'], MongoDB: ['MongoDB', 'Mongo'] };
const say = (s) => (ALIASY[s] ? pick(ALIASY[s]) : s);

const jobs = [];
const candidates = [];
let jn = 0;
let cn = 0;

for (const [fam, f] of Object.entries(FAMILIES)) {
  for (let i = 0; i < 10; i++) {
    const req = sample(f.core, int(4, 7));
    const yrs = pick([0, 1, 2, 3, 5]);
    const title = pick(f.titles);
    jobs.push({
      id: `J${String(++jn).padStart(3, '0')}`,
      family: fam,
      title,
      companyName: pick(COMPANIES),
      category: 'Technology',
      location: pick(CITIES),
      employmentType: pick(['full-time', 'full-time', 'contract', 'internship']),
      requirements: req.map(say),
      description: `We are hiring a ${title}. You will build and maintain production systems using ${req.slice(0, 4).map(say).join(', ')}. ${
        yrs ? `${yrs}+ years of experience required.` : 'Freshers are welcome.'
      } Strong teamwork and clear communication expected.`,
    });
  }
  for (let i = 0; i < 20; i++) {
    const n = int(4, 8);
    const own = sample(f.core, n);
    const noise = R() < 0.35 ? sample(Object.values(FAMILIES).flatMap((x) => x.core).filter((s) => !f.core.includes(s)), 2) : [];
    const skills = [...own, ...noise];
    const years = int(0, 9);
    const role = pick(f.titles);
    candidates.push({
      id: `C${String(++cn).padStart(3, '0')}`,
      family: fam,
      name: `Seed Candidate ${cn}`,
      yearsOfExperience: years,
      careerGoal: `Grow as a ${role}`,
      skills: skills.map(say),
      resumeText:
        `${role} with ${years} years of experience. Worked on projects using ${skills.slice(0, 5).map(say).join(', ')}. ` +
        `Also familiar with ${skills.slice(5).map(say).join(', ') || 'agile practices'}. Built and deployed applications and collaborated with cross-functional teams.`,
    });
  }
}

// Graded relevance (0-3): same family + high overlap = 3; same family mid = 2; weak = 1; else 0 (omitted)
const { normalizeSkills } = require('../taxonomy');
const labels = {};
for (const j of jobs) {
  labels[j.id] = {};
  const req = normalizeSkills(j.requirements).skills;
  for (const c of candidates) {
    const have = new Set(normalizeSkills(c.skills).skills);
    const overlap = req.length ? req.filter((s) => have.has(s)).length / req.length : 0;
    const same = j.family === c.family;
    let g = 0;
    if (same && overlap >= 0.6) g = 3;
    else if (same && overlap >= 0.35) g = 2;
    else if (same || overlap >= 0.35) g = 1;
    if (g) labels[j.id][c.id] = g;
  }
}

if (require.main === module) {
  fs.writeFileSync(path.join(__dirname, 'jobs.json'), JSON.stringify(jobs, null, 1));
  fs.writeFileSync(path.join(__dirname, 'candidates.json'), JSON.stringify(candidates, null, 1));
  fs.writeFileSync(path.join(__dirname, 'labels.json'), JSON.stringify(labels));
  console.log(`Generated ${jobs.length} jobs, ${candidates.length} candidates, ${Object.values(labels).reduce((a, l) => a + Object.keys(l).length, 0)} labelled pairs`);
}
module.exports = { jobs, candidates, labels };
