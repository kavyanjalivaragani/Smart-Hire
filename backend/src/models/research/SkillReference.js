const mongoose = require('mongoose');

const skillReferenceSchema = new mongoose.Schema(
  {
    skillId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    preferredSkillLabel: { type: String, required: true },
    alternativeLabels: { type: [String], default: [] },
    skillDescription: { type: String, default: '' },
    skillCategory: { type: String, default: '' },
    dataType: { type: String, default: 'synthetic_reference' },
  },
  { timestamps: true }
);

skillReferenceSchema.index({ preferredSkillLabel: 1 });
skillReferenceSchema.index({ alternativeLabels: 1 });

module.exports = mongoose.model('SkillReference', skillReferenceSchema);
