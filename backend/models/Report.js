import mongoose from 'mongoose'

const reportSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: {
      type: String,
      enum: ['Fake job', 'Misleading information', 'Asking for money', 'Spam', 'Other'],
      required: true,
    },
    description: { type: String, maxlength: 1000 },
    status: { type: String, enum: ['Open', 'Reviewed', 'Dismissed'], default: 'Open' },
  },
  { timestamps: true }
)

// One person can report the same job only once
reportSchema.index({ job: 1, reportedBy: 1 }, { unique: true })
reportSchema.index({ status: 1, createdAt: -1 })

export default mongoose.model('Report', reportSchema)