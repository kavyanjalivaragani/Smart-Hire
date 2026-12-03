const mongoose = require('mongoose');

const researchRelevancePairSchema = new mongoose.Schema(
  {
    candidateId: { type: String, required: true },
    jobId: { type: String, required: true },
    skillOverlapRatio: { type: Number, default: 0 },
    roleMatch: { type: Number, default: 0 },
    workTypeMatch: { type: Number, default: 0 },
    salaryOverlap: { type: Number, default: 0 },
    syntheticRelevanceLabel: { type: String, required: true },
    syntheticScore: { type: Number, default: 0 },
    dataType: { type: String, default: 'synthetic' },
  },
  { timestamps: true }
);

researchRelevancePairSchema.index(
  { candidateId: 1, jobId: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  'ResearchRelevancePair',
  researchRelevancePairSchema
);
