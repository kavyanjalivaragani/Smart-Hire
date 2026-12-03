const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: function () {
        return !this.isExternal;
      },
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: function () {
        return !this.isExternal;
      },
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    companyName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      default: 'Technology',
    },

    description: {
      type: String,
      required: true,
    },

    requirements: {
      type: [String],
      default: [],
    },

    location: {
      type: String,
      default: 'Remote',
    },

    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship'],
      default: 'full-time',
    },

    salaryRange: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: 'INR',
      },
    },

    embedding: {
      type: [Number],
      default: [],
    },

    status: {
      type: String,
      enum: ['open', 'closed', 'draft'],
      default: 'open',
    },

    isExternal: {
      type: Boolean,
      default: false,
    },

    source: {
      type: String,
      enum: ['recruiter', 'dataset', 'api', 'company_website'],
      default: 'recruiter',
    },

    sourceName: {
      type: String,
      default: null,
    },

    externalJobId: {
      type: String,
      default: null,
    },

    externalUrl: {
      type: String,
      default: null,
    },

    postedAt: {
      type: Date,
      default: null,
    },

    expiresAt: {
      type: Date,
      default: null,
    },

    lastSyncedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Validate ownership and source
jobSchema.pre('validate', function (next) {
  if (!this.isExternal) {
    if (this.source !== 'recruiter') {
      return next(new Error('Recruiter jobs must have recruiter as source'));
    }
  } else {
    if (this.organization || this.postedBy) {
      return next(new Error('External jobs cannot have recruiter ownership'));
    }

    if (this.source === 'recruiter') {
      return next(new Error('External jobs need an external source'));
    }
  }

  next();
});

jobSchema.index({ title: 'text', description: 'text' });

jobSchema.index(
  { source: 1, externalJobId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isExternal: true,
      externalJobId: { $type: 'string' },
    },
  }
);

module.exports = mongoose.model('Job', jobSchema);
