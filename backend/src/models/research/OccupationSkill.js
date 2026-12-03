const mongoose = require('mongoose');

const occupationSkillSchema = new mongoose.Schema(
  {
    occupationId: { type: String, required: true },
    occupationTitle: { type: String, required: true },
    skillId: { type: String, required: true },
    skillLabel: { type: String, required: true },
    relationshipType: { type: String, default: '' },
    importanceLevel: { type: String, default: '' },
    dataType: { type: String, default: 'synthetic_reference' },
  },
  { timestamps: true }
);

occupationSkillSchema.index(
  { occupationId: 1, skillId: 1 },
  { unique: true }
);

module.exports = mongoose.model('OccupationSkill', occupationSkillSchema);
