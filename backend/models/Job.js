import mongoose from 'mongoose'

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Job title is required'], trim: true, maxlength: 120 },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    description: { type: String, required: [true, 'Description is required'], maxlength: 8000 },
    responsibilities: [{ type: String, trim: true }],
    qualifications: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }],
    industry: { type: String, trim: true },
    experienceMin: { type: Number, default: 0, min: 0 },
    experienceMax: { type: Number, min: 0 },
    salaryMin: { type: Number, min: 0 }, // rupees per year
    salaryMax: { type: Number, min: 0 },
    location: { type: String, required: [true, 'Location is required'], trim: true },
    jobType: {
      type: String,
      enum: ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance'],
      required: true,
    },
    workMode: { type: String, enum: ['On-site', 'Remote', 'Hybrid'], required: true },
    openings: { type: Number, default: 1, min: 1 },
    deadline: { type: Date, required: [true, 'Application deadline is required'] },
    // pending = waiting for admin approval
    status: {
      type: String,
      enum: ['pending', 'active', 'closed', 'rejected'],
      default: 'pending',
    },
    isFeatured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
)

// Indexes make searching fast
jobSchema.index({ title: 'text', description: 'text', skills: 'text' })
jobSchema.index({ status: 1, createdAt: -1 })
jobSchema.index({ location: 1 })
jobSchema.index({ jobType: 1, workMode: 1 })
jobSchema.index({ company: 1 })
jobSchema.index({ postedBy: 1 })

// Make sure max salary is not lower than min salary
jobSchema.pre('validate', function () {
  if (this.salaryMin != null && this.salaryMax != null && this.salaryMax < this.salaryMin) {
    this.invalidate('salaryMax', 'Maximum salary cannot be less than minimum salary')
  }
})

export default mongoose.model('Job', jobSchema)