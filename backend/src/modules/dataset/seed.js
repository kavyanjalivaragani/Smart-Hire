/**
 * Loads the synthetic dataset INTO your real collections so the normal UI shows data.
 *   node src/modules/dataset/seed.js            # fast, no embeddings
 *   node src/modules/dataset/seed.js --embed    # also create embeddings (uses your embedding.service)
 * Everything is tagged so unseed.js can remove it without touching real data:
 *   users  -> email ends with @seed.smarthire.test
 *   org    -> name "SEED DATA - Demo Org"
 * Seed login password for all seed users: Seed@12345
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') });
const mongoose = require('mongoose');
const User = require('../../models/User');
const Organization = require('../../models/Organization');
const Job = require('../../models/Job');
const CandidateProfile = require('../../models/CandidateProfile');
const { jobs, candidates } = require('./generate');

const DOMAIN = '@seed.smarthire.test';
const ORG_NAME = 'SEED DATA - Demo Org';

(async () => {
  const embed = process.argv.includes('--embed');
  const getEmbedding = embed ? require('../../services/embedding.service').getEmbedding : null;
  await mongoose.connect(process.env.MONGO_URI);

  if (await Organization.findOne({ name: ORG_NAME })) {
    console.log('Seed data already present. Run unseed.js first to reload.');
    return process.exit(0);
  }

  const recruiter = await User.create({ name: 'Seed Recruiter', email: `recruiter${DOMAIN}`, password: 'Seed@12345', role: 'recruiter' });
  const org = await Organization.create({ name: ORG_NAME, owner: recruiter._id });
  recruiter.organization = org._id;
  await recruiter.save();

  for (const j of jobs) {
    await Job.create({
      organization: org._id,
      postedBy: recruiter._id,
      title: j.title,
      companyName: j.companyName,
      category: j.category,
      description: j.description,
      requirements: j.requirements,
      location: j.location,
      employmentType: j.employmentType,
      embedding: embed ? await getEmbedding([j.title, j.description, j.requirements.join(', ')].join('. ')) : [],
    });
  }

  for (const c of candidates) {
    const user = await User.create({ name: c.name, email: `${c.id.toLowerCase()}${DOMAIN}`, password: 'Seed@12345', role: 'candidate' });
    await CandidateProfile.create({
      user: user._id,
      fullName: c.name,
      careerGoal: c.careerGoal,
      yearsOfExperience: c.yearsOfExperience,
      skills: c.skills,
      embedding: embed ? await getEmbedding([c.careerGoal, c.skills.join(', '), c.resumeText].join('. ')) : [],
      embeddingUpdatedAt: embed ? new Date() : undefined,
    });
  }
  console.log(`Seeded 1 recruiter, ${jobs.length} jobs, ${candidates.length} candidates. Password: Seed@12345`);
  process.exit(0);
})().catch((e) => (console.error(e), process.exit(1)));
