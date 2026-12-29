import Job from '../models/Job.js'
import Recruiter from '../models/Recruiter.js'
import Application from '../models/Application.js'
import SavedJob from '../models/SavedJob.js'
import Report from '../models/Report.js'

const JOB_STATUSES = ['pending', 'active', 'closed', 'rejected']

// Cleans a list typed by the user: trims, removes blanks and duplicates
const cleanList = (list, maxItems = 30, maxLength = 200) => {
  if (!Array.isArray(list)) return []
  const seen = new Set()
  const out = []
  for (const raw of list) {
    const item = String(raw).trim().slice(0, maxLength)
    if (item && !seen.has(item.toLowerCase())) {
      seen.add(item.toLowerCase())
      out.push(item)
    }
  }
  return out.slice(0, maxItems)
}

// Empty text becomes "not set", anything else becomes a number
const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v))

// Builds the job data from the request. Only these fields are ever accepted,
// so nobody can set status, views or postedBy through the request body.
const buildJobData = (b) => ({
  title: b.title,
  description: b.description,
  responsibilities: cleanList(b.responsibilities),
  qualifications: cleanList(b.qualifications),
  skills: cleanList(b.skills, 30, 40),
  industry: b.industry || undefined,
  experienceMin: num(b.experienceMin) ?? 0,
  experienceMax: num(b.experienceMax),
  salaryMin: num(b.salaryMin),
  salaryMax: num(b.salaryMax),
  location: b.location,
  jobType: b.jobType,
  workMode: b.workMode,
  openings: num(b.openings) ?? 1,
  deadline: b.deadline,
})

// Loads one of MY jobs. Someone else's job is reported as "not found".
const findMyJob = async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, postedBy: req.user._id }).populate(
    'company',
    'name logo'
  )
  if (!job) {
    res.status(404)
    throw new Error('Job not found')
  }
  return job
}

// POST /api/recruiter/jobs
export const createJob = async (req, res) => {
  const recruiter = await Recruiter.findOne({ user: req.user._id })
  if (!recruiter?.company) {
    res.status(400)
    throw new Error('Please create your company profile before posting a job')
  }

  const job = await Job.create({
    ...buildJobData(req.body),
    company: recruiter.company,
    postedBy: req.user._id,
    // status is "pending" by default: it waits for admin approval
  })

  res.status(201).json({
    success: true,
    message: 'Job submitted. It will go live after admin approval.',
    job,
  })
}

// GET /api/recruiter/jobs?status=active
export const getMyJobs = async (req, res) => {
  const filter = { postedBy: req.user._id }
  if (JOB_STATUSES.includes(req.query.status)) filter.status = req.query.status

  const jobs = await Job.find(filter).sort({ createdAt: -1 }).populate('company', 'name logo').lean()

  // Real number of applications for each job
  const counts = await Application.aggregate([
    { $match: { job: { $in: jobs.map((j) => j._id) } } },
    { $group: { _id: '$job', count: { $sum: 1 } } },
  ])
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]))

  res.json({
    success: true,
    jobs: jobs.map((j) => ({ ...j, applicationCount: countMap.get(j._id.toString()) || 0 })),
  })
}

// GET /api/recruiter/jobs/:id
export const getMyJob = async (req, res) => {
  const job = await findMyJob(req, res)
  res.json({ success: true, job })
}

// PUT /api/recruiter/jobs/:id
export const updateJob = async (req, res) => {
  const job = await findMyJob(req, res)

  if (job.status === 'closed') {
    res.status(400)
    throw new Error('A closed job cannot be edited. Post a new job instead.')
  }

  Object.assign(job, buildJobData(req.body))

  // A rejected job goes back for review after the recruiter fixes it
  if (job.status === 'rejected') job.status = 'pending'

  await job.save() // runs the validation again, including the salary check

  res.json({
    success: true,
    message: job.status === 'pending' ? 'Job updated and sent for admin review' : 'Job updated',
    job,
  })
}

// PUT /api/recruiter/jobs/:id/close
export const closeJob = async (req, res) => {
  const job = await findMyJob(req, res)

  if (job.status === 'closed') {
    res.status(400)
    throw new Error('This job is already closed')
  }

  job.status = 'closed'
  await job.save()

  res.json({ success: true, message: 'Job closed. It no longer accepts applications.', job })
}

// DELETE /api/recruiter/jobs/:id
export const deleteJob = async (req, res) => {
  const job = await findMyJob(req, res)

  // Remove everything that points to this job, so nothing is left dangling
  await Promise.all([
    Application.deleteMany({ job: job._id }),
    SavedJob.deleteMany({ job: job._id }),
    Report.deleteMany({ job: job._id }),
  ])
  await job.deleteOne()

  res.json({ success: true, message: 'Job deleted' })
}

// GET /api/recruiter/stats  (real numbers for the dashboard overview)
export const getStats = async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id }).select('status')
  const count = (status) => jobs.filter((j) => j.status === status).length

  const totalApplications = await Application.countDocuments({
    job: { $in: jobs.map((j) => j._id) },
  })

  res.json({
    success: true,
    stats: {
      totalJobs: jobs.length,
      active: count('active'),
      pending: count('pending'),
      closed: count('closed'),
      rejected: count('rejected'),
      totalApplications,
    },
  })
}