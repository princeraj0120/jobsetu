import mongoose from 'mongoose'

const recruiterSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    designation: { type: String, trim: true, maxlength: 80 },
    phone: { type: String, trim: true, match: [/^[0-9+\-\s]{7,15}$/, 'Invalid phone number'] },
  },
  { timestamps: true }
)

export default mongoose.model('Recruiter', recruiterSchema)