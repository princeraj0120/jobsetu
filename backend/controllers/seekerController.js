import Job from '../models/Job.js'
import JobSeeker from '../models/JobSeeker.js'
import Application from '../models/Application.js'
import SavedJob from '../models/SavedJob.js'
import Report from '../models/Report.js'

const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

// Jobs that are open for applications
const liveFilter = () => ({ status: 'active', deadline: { $gte: startOfToday() } })

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Fields to show on a job card (no long text)
const CARD_FIELDS = '-postedBy -description -responsibilities -qualifications'

// POST /api/seeker/jobs/:jobId/apply
export const applyToJob = async (req, res) => {
  const job = await Job.findOne({ _id: req.params.jobId, ...liveFilter() })
  if (!job) {
    res.status(404)
    throw new Error('This job is not open for applications')
  }

  const profile = await JobSeeker.findOne({ user: req.user._id })
  if (!profile?.resume?.url) {
    res.status(400)
    throw new Error('Please upload your resume in your dashboard before applying')
  }

  const resume = { url: profile.resume.url, originalName: profile.resume.originalName }
  const coverLetter =
    typeof req.body.coverLetter === 'string' ? req.body.coverLetter.trim().slice(0, 2000) : ''

  let application = await Application.findOne({ job: job._id, applicant: req.user._id })

  if (application) {
    // Already applied, unless it was withdrawn
    if (application.status !== 'Withdrawn') {
      res.status(400)
      throw new Error('You have already applied to this job')
    }
    application.status = 'Applied'
    application.resume = resume
    application.coverLetter = coverLetter
    application.statusHistory.push({ status: 'Applied' })
    await application.save()
  } else {
    application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      resume,
      coverLetter,
      statusHistory: [{ status: 'Applied' }],
    })
  }

  res.status(201).json({ success: true, message: 'Application submitted', application })
}

// GET /api/seeker/jobs/:jobId/status  (has this person applied or saved this job?)
export const getJobStatus = async (req, res) => {
  const [application, saved] = await Promise.all([
    Application.findOne({ job: req.params.jobId, applicant: req.user._id }).select('status'),
    SavedJob.exists({ job: req.params.jobId, user: req.user._id }),
  ])

  res.json({
    success: true,
    applied: Boolean(application) && application.status !== 'Withdrawn',
    applicationStatus: application?.status || null,
    saved: Boolean(saved),
  })
}

// GET /api/seeker/applications
export const getMyApplications = async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'job',
      select: 'title location jobType workMode status deadline company',
      populate: { path: 'company', select: 'name logo' },
    })
    .lean()

  res.json({ success: true, applications: applications.filter((a) => a.job) })
}

// PUT /api/seeker/applications/:id/withdraw
export const withdrawApplication = async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, applicant: req.user._id })
  if (!application) {
    res.status(404)
    throw new Error('Application not found')
  }

  const allowed = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled']
  if (!allowed.includes(application.status)) {
    res.status(400)
    throw new Error('This application can no longer be withdrawn')
  }

  application.status = 'Withdrawn'
  application.statusHistory.push({ status: 'Withdrawn' })
  await application.save()

  res.json({ success: true, message: 'Application withdrawn', application })
}

// POST /api/seeker/jobs/:jobId/save
export const saveJob = async (req, res) => {
  const job = await Job.findOne({ _id: req.params.jobId, status: 'active' })
  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }

  const exists = await SavedJob.findOne({ user: req.user._id, job: job._id })
  if (!exists) await SavedJob.create({ user: req.user._id, job: job._id })

  res.json({ success: true, message: 'Job saved' })
}

// DELETE /api/seeker/jobs/:jobId/save
export const unsaveJob = async (req, res) => {
  await SavedJob.deleteOne({ user: req.user._id, job: req.params.jobId })
  res.json({ success: true, message: 'Removed from saved jobs' })
}

// GET /api/seeker/saved
export const getSavedJobs = async (req, res) => {
  const saved = await SavedJob.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'job',
      select: CARD_FIELDS,
      populate: { path: 'company', select: 'name logo location' },
    })
    .lean()

  res.json({ success: true, jobs: saved.map((s) => s.job).filter(Boolean) })
}

// GET /api/seeker/summary  (real numbers for the dashboard)
export const getSummary = async (req, res) => {
  const [applications, savedCount] = await Promise.all([
    Application.find({ applicant: req.user._id }).select('status'),
    SavedJob.countDocuments({ user: req.user._id }),
  ])

  const count = (status) => applications.filter((a) => a.status === status).length

  res.json({
    success: true,
    summary: {
      applied: applications.filter((a) => a.status !== 'Withdrawn').length,
      shortlisted: count('Shortlisted'),
      interviews: count('Interview Scheduled'),
      saved: savedCount,
    },
  })
}

// GET /api/seeker/recommended  (jobs that match the person's skills)
export const getRecommended = async (req, res) => {
  const profile = await JobSeeker.findOne({ user: req.user._id })
  const skills = profile?.skills || []

  if (skills.length === 0) {
    return res.json({ success: true, hasSkills: false, jobs: [] })
  }

  const patterns = skills.map((s) => new RegExp(`^${escapeRegex(s)}$`, 'i'))
  const appliedJobIds = await Application.distinct('job', { applicant: req.user._id })

  const jobs = await Job.find({
    ...liveFilter(),
    skills: { $in: patterns },
    _id: { $nin: appliedJobIds },
  })
    .sort({ createdAt: -1 })
    .limit(6)
    .select(CARD_FIELDS)
    .populate('company', 'name logo location')
    .lean()

  res.json({ success: true, hasSkills: true, jobs })
}
export const reportJob = async (req, res) => {
  const job = await Job.findById(req.params.jobId)
  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }

  const exists = await Report.findOne({ job: job._id, reportedBy: req.user._id })
  if (exists) {
    res.status(400)
    throw new Error('You have already reported this job')
  }

  const description = String(req.body.description || '').trim().slice(0, 1000)
  await Report.create({ job: job._id, reportedBy: req.user._id, reason: req.body.reason, description })

  res.status(201).json({ success: true, message: 'Job reported to the admin' })
}