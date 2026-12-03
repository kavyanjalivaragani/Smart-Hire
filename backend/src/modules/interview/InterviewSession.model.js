const mongoose = require('mongoose');
const { Schema } = mongoose;

// Own collection: "interviewsessions". Does not alter any existing model.
const interviewSessionSchema = new Schema(
  {
    candidate: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recruiter: { type: Schema.Types.ObjectId, ref: 'User' },
    application: { type: Schema.Types.ObjectId, ref: 'Application', index: true },
    job: { type: Schema.Types.ObjectId, ref: 'Job' },
    mode: { type: String, enum: ['practice', 'screening'], required: true },
    status: { type: String, enum: ['assigned', 'in_progress', 'completed'], default: 'in_progress' },
    meta: { type: Schema.Types.Mixed, default: {} },
    questions: { type: [Schema.Types.Mixed], default: [] },
    answers: { type: [Schema.Types.Mixed], default: [] },
    cursor: { type: Number, default: 0 },
    followUps: { type: Number, default: 0 },
    summary: { type: Schema.Types.Mixed },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.models.InterviewSession || mongoose.model('InterviewSession', interviewSessionSchema);
