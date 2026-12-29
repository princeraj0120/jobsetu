import mongoose from 'mongoose'

export const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Rejected',
  'Selected',
  'Withdrawn',
]

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resume: { url: String, originalName: String },
    coverLetter: { type: String, maxlength: 2000 },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied' },
    interview: {
      date: Date,
      mode: { type: String, enum: ['Online', 'In-person', 'Phone'] },
      link: String,
      notes: String,
    },
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
)

// A person can apply to the same job only once
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true })
applicationSchema.index({ applicant: 1, createdAt: -1 })
applicationSchema.index({ job: 1, status: 1 })

export default mongoose.model('Application', applicationSchema)