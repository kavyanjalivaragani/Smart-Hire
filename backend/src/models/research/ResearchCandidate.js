const mongoose = require('mongoose');

const researchCandidateSchema = new mongoose.Schema(
  {
    candidateId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    candidateName: { type: String, required: true },
    targetRole: { type: String, default: '' },
    resumeText: { type: String, default: '' },
    education: { type: String, default: '' },
    yearsExperience: { type: Number, default: 0 },
    skills: { type: [String], default: [] },
    preferredWorkType: { type: String, default: '' },
    expectedSalaryMinLpa: { type: Number, default: null },
    expectedSalaryMaxLpa: { type: Number, default: null },
    locationPreference: { type: String, default: '' },
    dataType: { type: String, default: 'synthetic' },
  },
  { timestamps: true }
);

researchCandidateSchema.index({ targetRole: 1 });
researchCandidateSchema.index({ skills: 1 });

module.exports = mongoose.model(
  'ResearchCandidate',
  researchCandidateSchema
);
