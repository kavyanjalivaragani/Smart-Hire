const mongoose = require('mongoose');

const occupationReferenceSchema = new mongoose.Schema(
  {
    occupationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    occupationTitle: { type: String, required: true },
    occupationDescription: { type: String, default: '' },
    typicalTasks: { type: [String], default: [] },
    coreSkills: { type: [String], default: [] },
    typicalExperienceBand: { type: String, default: '' },
    dataType: { type: String, default: 'synthetic_reference' },
  },
  { timestamps: true }
);

occupationReferenceSchema.index({ occupationTitle: 1 });
occupationReferenceSchema.index({ coreSkills: 1 });

module.exports = mongoose.model(
  'OccupationReference',
  occupationReferenceSchema
);
