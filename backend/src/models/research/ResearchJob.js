const mongoose = require('mongoose');

const researchJobSchema = new mongoose.Schema(
  {
    jobId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    jobTitle: { type: String, required: true },
    companyName: { type: String, default: '' },
    jobDescription: { type: String, default: '' },
    requiredSkills: { type: [String], default: [] },
    experienceMinYears: { type: Number, default: 0 },
    experienceMaxYears: { type: Number, default: 0 },
    salaryMinLpa: { type: Number, default: null },
    salaryMaxLpa: { type: Number, default: null },
    employmentType: { type: String, default: '' },
    location: { type: String, default: '' },
    postedDaysAgo: { type: Number, default: 0 },
    jobStatus: { type: String, default: 'open' },
    dataType: { type: String, default: 'synthetic' },
  },
  { timestamps: true }
);

researchJobSchema.index({ jobTitle: 1 });
researchJobSchema.index({ requiredSkills: 1 });
researchJobSchema.index({ location: 1 });

module.exports = mongoose.model('ResearchJob', researchJobSchema);
