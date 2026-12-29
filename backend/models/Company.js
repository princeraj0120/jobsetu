import mongoose from 'mongoose'

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Company name is required'], trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 3000 },
    industry: { type: String, trim: true },
    size: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
    },
    website: {
      type: String,
      trim: true,
      match: [/^https?:\/\/.+/, 'Website must start with http:// or https://'],
    },
    location: { type: String, trim: true },
    logo: {
      url: String,
      publicId: String, // Cloudinary id, needed later to delete/replace the file
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
)

companySchema.index({ name: 'text' })
companySchema.index({ industry: 1 })

export default mongoose.model('Company', companySchema)