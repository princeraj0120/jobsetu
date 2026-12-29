import mongoose from 'mongoose'

const educationSchema = new mongoose.Schema({
  degree: { type: String, required: true, trim: true },
  institution: { type: String, required: true, trim: true },
  fieldOfStudy: { type: String, trim: true },
  startYear: Number,
  endYear: Number,
})

const experienceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  startDate: Date,
  endDate: Date,
  current: { type: Boolean, default: false },
  description: { type: String, maxlength: 1500 },
})

const jobSeekerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    phone: { type: String, trim: true, match: [/^[0-9+\-\s]{7,15}$/, 'Invalid phone number'] },
    headline: { type: String, trim: true, maxlength: 120 },
    summary: { type: String, trim: true, maxlength: 2000 },
    currentLocation: { type: String, trim: true },
    profilePhoto: { url: String, publicId: String },
    resume: { url: String, publicId: String, originalName: String, uploadedAt: Date },
    skills: [{ type: String, trim: true }],
    education: [educationSchema],
    experience: [experienceSchema],
    totalExperienceYears: { type: Number, default: 0, min: 0 },
    careerPreferences: {
      jobTypes: [{ type: String, enum: ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance'] }],
      workModes: [{ type: String, enum: ['On-site', 'Remote', 'Hybrid'] }],
      preferredLocations: [{ type: String, trim: true }],
    },
    expectedSalary: {
      min: { type: Number, min: 0 }, // in rupees per year
      max: { type: Number, min: 0 },
    },
    profileCompletion: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
)

jobSeekerSchema.index({ skills: 1 })

export default mongoose.model('JobSeeker', jobSeekerSchema)