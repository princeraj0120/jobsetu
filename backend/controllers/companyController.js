import Company from '../models/Company.js'
import Recruiter from '../models/Recruiter.js'
import { uploadBuffer, deleteFile } from '../utils/cloudinaryUpload.js'

// Finds this recruiter's record (creates one if missing)
const findRecruiter = async (userId) => {
  let recruiter = await Recruiter.findOne({ user: userId })
  if (!recruiter) recruiter = await Recruiter.create({ user: userId })
  return recruiter
}

const respond = (res, recruiter, company, message) =>
  res.json({
    success: true,
    message,
    company: company || null,
    recruiter: { designation: recruiter.designation || '', phone: recruiter.phone || '' },
  })

// GET /api/recruiter/company
export const getMyCompany = async (req, res) => {
  const recruiter = await findRecruiter(req.user._id)
  const company = recruiter.company ? await Company.findById(recruiter.company) : null
  respond(res, recruiter, company)
}

// PUT /api/recruiter/company  (creates the company the first time, then updates it)
export const saveCompany = async (req, res) => {
  const recruiter = await findRecruiter(req.user._id)
  const b = req.body

  // Only these fields can be set. Empty strings become "not set".
  const data = {
    name: b.name,
    description: b.description || undefined,
    industry: b.industry || undefined,
    size: b.size || undefined,
    website: b.website || undefined,
    location: b.location || undefined,
  }

  let company = recruiter.company ? await Company.findById(recruiter.company) : null

  if (company) {
    Object.assign(company, data)
    await company.save()
  } else {
    company = await Company.create({ ...data, createdBy: req.user._id })
    recruiter.company = company._id
  }

  if (b.designation !== undefined) recruiter.designation = b.designation
  if (b.phone !== undefined) recruiter.phone = b.phone
  await recruiter.save()

  respond(res, recruiter, company, 'Company profile saved')
}

// POST /api/recruiter/company/logo
export const uploadCompanyLogo = async (req, res) => {
  if (!req.file) {
    res.status(400)
    throw new Error('Please choose a logo to upload')
  }

  const recruiter = await findRecruiter(req.user._id)
  const company = recruiter.company ? await Company.findById(recruiter.company) : null
  if (!company) {
    res.status(400)
    throw new Error('Please save your company details before uploading a logo')
  }

  const result = await uploadBuffer(req.file.buffer, {
    folder: 'jobsetu/company-logos',
    resource_type: 'image',
    transformation: [{ width: 400, height: 400, crop: 'limit' }],
  })

  await deleteFile(company.logo?.publicId, 'image') // remove the old logo
  company.logo = { url: result.secure_url, publicId: result.public_id }
  await company.save()

  respond(res, recruiter, company, 'Logo updated')
}