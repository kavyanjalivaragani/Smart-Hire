// Removes ONLY seed data (see seed.js tags). Safe to run repeatedly.
require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') });
const mongoose = require('mongoose');
const User = require('../../models/User');
const Organization = require('../../models/Organization');
const Job = require('../../models/Job');
const CandidateProfile = require('../../models/CandidateProfile');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await User.find({ email: /@seed\.smarthire\.test$/ }).select('_id');
  const ids = users.map((u) => u._id);
  const orgs = await Organization.find({ name: 'SEED DATA - Demo Org' }).select('_id');
  const j = await Job.deleteMany({ organization: { $in: orgs.map((o) => o._id) } });
  const p = await CandidateProfile.deleteMany({ user: { $in: ids } });
  const o = await Organization.deleteMany({ _id: { $in: orgs.map((x) => x._id) } });
  const u = await User.deleteMany({ _id: { $in: ids } });
  console.log(`Removed users:${u.deletedCount} profiles:${p.deletedCount} jobs:${j.deletedCount} orgs:${o.deletedCount}`);
  process.exit(0);
})().catch((e) => (console.error(e), process.exit(1)));
