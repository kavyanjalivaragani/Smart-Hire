const mongoose = require('mongoose');

const githubAnalysisSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    githubUsername: { type: String, required: true },
    profileUrl: { type: String, required: true },
    repositoryCount: { type: Number, default: 0 },
    evidence: { type: mongoose.Schema.Types.Mixed, default: {} },
    assessment: { type: mongoose.Schema.Types.Mixed, default: {} },
    analyzedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

githubAnalysisSchema.index({ application: 1 }, { unique: true });

module.exports = mongoose.model('GithubAnalysis', githubAnalysisSchema);
