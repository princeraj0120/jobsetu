import path from 'path'
import JobSeeker from '../models/JobSeeker.js'
import { calculateCompletion } from '../utils/profileCompletion.js'
import { uploadBuffer, deleteFile } from '../utils/cloudinaryUpload.js'

// Finds this user's profile (creates an empty one if missing)
const findProfile = async (userId) => {
  let profile = await JobSeeker.findOne({ user: userId })
  if (!profile) profile = await JobSeeker.create({ user: userId })
  return profile
}

// Recalculates the percentage, saves, and sends the profile back
const saveAndRespond = async (req, res, profile, message) => {
  profile.profileCompletion = calculateCompletion(profile)
  await profile.save()
  await profile.populate('user', 'name email')
  res.json({ success: true, message, profile })
}

// GET /api/profile
export const getProfile = async (req, res) => {
  const profile = await findProfile(req.user._id)
  if (profile.profileCompletion !== calculateCompletion(profile)) {
    profile.profileCompletion = calculateCompletion(profile)
    await profile.save()
  }
  await profile.populate('user', 'name email')
  res.json({ success: true, profile })
}

// PUT /api/profile  (basic info, salary, preferences)
export const updateProfile = async (req, res) => {
  const profile = await findProfile(req.user._id)
  const b = req.body

  // Only these fields can be changed. Anything else in the request is ignored.
  const simpleFields = ['phone', 'headline', 'summary', 'currentLocation', 'totalExperienceYears', 'isFresher']
  simpleFields.forEach((field) => {
    if (b[field] !== undefined) profile[field] = b[field]
  })

  if (b.expectedSalary) {
    profile.expectedSalary = { min: b.expectedSalary.min || undefined, max: b.expectedSalary.max || undefined }
  }

  if (b.careerPreferences) {
    profile.careerPreferences = {
      jobTypes: b.careerPreferences.jobTypes || [],
      workModes: b.careerPreferences.workModes || [],
      preferredLocations: b.careerPreferences.preferredLocations || [],
    }
  }

  if (b.name && b.name.trim().length >= 2) {
    req.user.name = b.name.trim()
    await req.user.save()
  }

  await saveAndRespond(req, res, profile, 'Profile updated')
}

// PUT /api/profile/skills
export const updateSkills = async (req, res) => {
  const profile = await findProfile(req.user._id)

  const seen = new Set()
  const skills = []
  for (const raw of req.body.skills) {
    const skill = String(raw).trim().slice(0, 40)
    if (skill && !seen.has(skill.toLowerCase())) {
      seen.add(skill.toLowerCase())
      skills.push(skill)
    }
  }
  profile.skills = skills.slice(0, 30)

  await saveAndRespond(req, res, profile, 'Skills updated')
}

// POST /api/profile/education
export const addEducation = async (req, res) => {
  const profile = await findProfile(req.user._id)
  const { degree, institution, fieldOfStudy, startYear, endYear } = req.body
  profile.education.push({ degree, institution, fieldOfStudy, startYear, endYear })
  await saveAndRespond(req, res, profile, 'Education added')
}

// DELETE /api/profile/education/:id
export const deleteEducation = async (req, res) => {
  const profile = await findProfile(req.user._id)
  profile.education = profile.education.filter((e) => e._id.toString() !== req.params.id)
  await saveAndRespond(req, res, profile, 'Education removed')
}

// POST /api/profile/experience
export const addExperience = async (req, res) => {
  const profile = await findProfile(req.user._id)
  const { title, company, startDate, endDate, current, description } = req.body
  profile.experience.push({
    title,
    company,
    startDate,
    endDate: current ? undefined : endDate,
    current: Boolean(current),
    description,
  })
  await saveAndRespond(req, res, profile, 'Experience added')
}

// DELETE /api/profile/experience/:id
export const deleteExperience = async (req, res) => {
  const profile = await findProfile(req.user._id)
  profile.experience = profile.experience.filter((e) => e._id.toString() !== req.params.id)
  await saveAndRespond(req, res, profile, 'Experience removed')
}

// POST /api/profile/photo
export const uploadProfilePhoto = async (req, res) => {
  if (!req.file) {
    res.status(400)
    throw new Error('Please choose a photo to upload')
  }
  const profile = await findProfile(req.user._id)

  const result = await uploadBuffer(req.file.buffer, {
    folder: 'jobsetu/profile-photos',
    resource_type: 'image',
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
  })

  await deleteFile(profile.profilePhoto?.publicId, 'image') // remove the old one
  profile.profilePhoto = { url: result.secure_url, publicId: result.public_id }

  await saveAndRespond(req, res, profile, 'Profile photo updated')
}

// POST /api/profile/resume
export const uploadProfileResume = async (req, res) => {
  if (!req.file) {
    res.status(400)
    throw new Error('Please choose a resume file to upload')
  }
  const profile = await findProfile(req.user._id)
  const ext = path.extname(req.file.originalname).toLowerCase()

  // For non-image files Cloudinary needs the extension inside the public id
  const result = await uploadBuffer(req.file.buffer, {
    folder: 'jobsetu/resumes',
    resource_type: 'raw',
    public_id: `${req.user._id}-${Date.now()}${ext}`,
  })

  await deleteFile(profile.resume?.publicId, 'raw')
  profile.resume = {
    url: result.secure_url,
    publicId: result.public_id,
    originalName: req.file.originalname,
    uploadedAt: new Date(),
  }

  await saveAndRespond(req, res, profile, 'Resume uploaded')
}

// DELETE /api/profile/resume
export const deleteResume = async (req, res) => {
  const profile = await findProfile(req.user._id)
  await deleteFile(profile.resume?.publicId, 'raw')
  profile.resume = undefined
  await saveAndRespond(req, res, profile, 'Resume removed')
}