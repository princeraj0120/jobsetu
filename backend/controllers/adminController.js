import User from '../models/User.js'
import Company from '../models/Company.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import SavedJob from '../models/SavedJob.js'
import Report from '../models/Report.js'
import Notification from '../models/Notification.js'

const JOB_STATUSES = ['pending', 'active', 'closed', 'rejected']
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// GET /api/admin/stats
export const getStats = async (req, res) => {
  const [totalUsers, jobSeekers, recruiters, companies, totalJobs, activeJobs, pendingJobs, applications, openReports, byStatus] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'jobseeker' }),
      User.countDocuments({ role: 'recruiter' }),
      Company.countDocuments(),
      Job.countDocuments(),
      Job.countDocuments({ status: 'active' }),
      Job.countDocuments({ status: 'pending' }),
      Application.countDocuments(),
      Report.countDocuments({ status: 'Open' }),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ])

  res.json({
    success: true,
    stats: { totalUsers, jobSeekers, recruiters, companies, totalJobs, activeJobs, pendingJobs, applications, openReports },
    applicationsByStatus: Object.fromEntries(byStatus.map((r) => [r._id, r.count])),
  })
}

// GET /api/admin/users?role=recruiter&search=ravi
export const getUsers = async (req, res) => {
  const filter = {}
  if (['jobseeker', 'recruiter', 'admin'].includes(req.query.role)) filter.role = req.query.role

  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 50) : ''
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i')
    filter.$or = [{ name: rx }, { email: rx }]
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).limit(100).lean()
  res.json({ success: true, users })
}

// PUT /api/admin/users/:id/toggle  (activate or deactivate)
export const toggleUser = async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }
  if (user.role === 'admin') {
    res.status(400)
    throw new Error('Admin accounts cannot be deactivated here')
  }

  user.isActive = !user.isActive
  await user.save()

  res.json({
    success: true,
    message: user.isActive ? 'User activated' : 'User deactivated',
    isActive: user.isActive,
  })
}

// GET /api/admin/jobs?status=pending
export const getJobs = async (req, res) => {
  const filter = {}
  if (JOB_STATUSES.includes(req.query.status)) filter.status = req.query.status

  const jobs = await Job.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .select('-responsibilities -qualifications')
    .populate('company', 'name')
    .populate('postedBy', 'name email')
    .lean()

  res.json({ success: true, jobs })
}

// PUT /api/admin/jobs/:id/status   body: { status: 'active' | 'rejected' }
export const updateJobStatus = async (req, res) => {
  const job = await Job.findById(req.params.id)
  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }
  if (job.status === 'closed') {
    res.status(400)
    throw new Error('A closed job cannot be changed')
  }

  job.status = req.body.status
  await job.save()

  const approved = job.status === 'active'
  await Notification.create({
    user: job.postedBy,
    title: approved ? 'Job approved' : 'Job rejected',
    message: approved
      ? `Your job "${job.title}" is now live.`
      : `Your job "${job.title}" was rejected. Edit it and it will be reviewed again.`,
    type: 'job',
    link: '/recruiter/jobs',
  })

  res.json({ success: true, message: approved ? 'Job approved' : 'Job rejected', status: job.status })
}

// PUT /api/admin/jobs/:id/feature  (show or hide in the homepage "Featured Jobs")
export const toggleFeatured = async (req, res) => {
  const job = await Job.findById(req.params.id)
  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }
  job.isFeatured = !job.isFeatured
  await job.save()
  res.json({ success: true, message: job.isFeatured ? 'Job is now featured' : 'Job is no longer featured', isFeatured: job.isFeatured })
}

// DELETE /api/admin/jobs/:id  (remove fake jobs)
export const deleteJob = async (req, res) => {
  const job = await Job.findById(req.params.id)
  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }

  await Promise.all([
    Application.deleteMany({ job: job._id }),
    SavedJob.deleteMany({ job: job._id }),
    Report.deleteMany({ job: job._id }),
  ])
  await job.deleteOne()

  res.json({ success: true, message: 'Job deleted' })
}

// GET /api/admin/reports?status=Open
export const getReports = async (req, res) => {
  const filter = {}
  if (['Open', 'Reviewed', 'Dismissed'].includes(req.query.status)) filter.status = req.query.status

  const reports = await Report.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .populate({ path: 'job', select: 'title status company', populate: { path: 'company', select: 'name' } })
    .populate('reportedBy', 'name email')
    .lean()

  res.json({ success: true, reports: reports.filter((r) => r.job && r.reportedBy) })
}

// PUT /api/admin/reports/:id   body: { status: 'Reviewed' | 'Dismissed' }
export const updateReport = async (req, res) => {
  const report = await Report.findById(req.params.id)
  if (!report) {
    res.status(404)
    throw new Error('Report not found')
  }
  report.status = req.body.status
  await report.save()
  res.json({ success: true, message: `Report marked ${report.status}`, status: report.status })
}