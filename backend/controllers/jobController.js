import Job from '../models/Job.js'
import Company from '../models/Company.js'
import User from '../models/User.js'
import Application from '../models/Application.js'

const JOB_TYPES = ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance']
const WORK_MODES = ['On-site', 'Remote', 'Hybrid']

const EXPERIENCE_RANGES = { '0': [0, 0], '1-2': [1, 2], '3-5': [3, 5], '6-10': [6, 10], '10+': [10, 60] }
const DATE_DAYS = { today: 1, '3days': 3, '7days': 7, '30days': 30 }
const SORTS = {
  newest: { createdAt: -1 },
  salary: { salaryMax: -1, createdAt: -1 },
  deadline: { deadline: 1 },
}

const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const clean = (value) => (typeof value === 'string' ? value.trim().slice(0, 100) : '')

const liveFilter = () => ({ status: 'active', deadline: { $gte: startOfToday() } })

// GET /api/jobs
export const getJobs = async (req, res) => {
  const q = req.query
  const conditions = [liveFilter()]

  const keyword = clean(q.keyword)
  if (keyword) {
    const words = keyword.split(/\s+/).filter(Boolean).slice(0, 5)
    for (const word of words) {
      const rx = new RegExp(escapeRegex(word), 'i')
      const companyIds = await Company.distinct('_id', { name: rx })
      conditions.push({ $or: [{ title: rx }, { skills: rx }, { company: { $in: companyIds } }] })
    }
  }

  const location = clean(q.location)
  if (location) conditions.push({ location: new RegExp(escapeRegex(location), 'i') })

  const range = EXPERIENCE_RANGES[q.experience]
  if (range) {
    const [low, high] = range
    conditions.push({ experienceMin: { $lte: high } })
    conditions.push({ $or: [{ experienceMax: null }, { experienceMax: { $gte: low } }] })
  }

  if (JOB_TYPES.includes(q.jobType)) conditions.push({ jobType: q.jobType })
  if (WORK_MODES.includes(q.workMode)) conditions.push({ workMode: q.workMode })

  const industry = clean(q.industry)
  if (industry) conditions.push({ industry: new RegExp(`^${escapeRegex(industry)}$`, 'i') })

  const salaryMin = Number(q.salaryMin)
  const salaryMax = Number(q.salaryMax)
  if (salaryMin > 0) conditions.push({ salaryMax: { $gte: salaryMin } })
  if (salaryMax > 0) conditions.push({ salaryMin: { $lte: salaryMax } })

  if (DATE_DAYS[q.datePosted]) {
    conditions.push({ createdAt: { $gte: new Date(Date.now() - DATE_DAYS[q.datePosted] * 86400000) } })
  }

  if (q.featured === 'true') conditions.push({ isFeatured: true })

  const sort = SORTS[q.sort] || SORTS.newest
  const page = Math.max(parseInt(q.page) || 1, 1)
  const limit = Math.min(Math.max(parseInt(q.limit) || 10, 1), 50)
  const filter = { $and: conditions }

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-postedBy -description -responsibilities -qualifications')
      .populate('company', 'name logo location')
      .lean(),
    Job.countDocuments(filter),
  ])

  res.json({ success: true, jobs, total, page, pages: Math.ceil(total / limit) })
}

// GET /api/jobs/:id
export const getJob = async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, status: 'active' })
    .select('-postedBy')
    .populate('company', 'name logo description industry size website location')
    .lean()

  if (!job) {
    res.status(404)
    throw new Error('This job was not found or is no longer available')
  }

  Job.updateOne({ _id: job._id }, { $inc: { views: 1 } }).catch(() => {})

  res.json({
    success: true,
    job: { ...job, isExpired: new Date(job.deadline) < startOfToday() },
  })
}

// GET /api/jobs/stats
export const getPublicStats = async (req, res) => {
  const live = liveFilter()

  const [activeJobs, hiringCompanyIds, jobSeekers, applications, categoryRows, topCompanies] =
    await Promise.all([
      Job.countDocuments(live),
      Job.distinct('company', live),
      User.countDocuments({ role: 'jobseeker', isActive: true }),
      Application.countDocuments(),
      Job.aggregate([{ $match: live }, { $group: { _id: '$industry', count: { $sum: 1 } } }]),
      Job.aggregate([
        { $match: live },
        { $group: { _id: '$company', openJobs: { $sum: 1 } } },
        { $sort: { openJobs: -1 } },
        { $limit: 6 },
        { $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' } },
        { $unwind: '$company' },
        {
          $project: {
            openJobs: 1,
            name: '$company.name',
            industry: '$company.industry',
            location: '$company.location',
            logo: '$company.logo.url',
          },
        },
      ]),
    ])

  res.json({
    success: true,
    stats: {
      activeJobs,
      companies: hiringCompanyIds.length,
      jobSeekers,
      applications,
    },
    categoryCounts: Object.fromEntries(categoryRows.filter((r) => r._id).map((r) => [r._id, r.count])),
    topCompanies,
  })
}

// GET /api/jobs/companies
export const getCompanies = async (req, res) => {
  const search = clean(req.query.search)

  const rows = await Job.aggregate([
    { $match: liveFilter() },
    { $group: { _id: '$company', openJobs: { $sum: 1 } } },
    { $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' } },
    { $unwind: '$company' },
    ...(search ? [{ $match: { 'company.name': new RegExp(escapeRegex(search), 'i') } }] : []),
    { $sort: { openJobs: -1 } },
    {
      $project: {
        _id: '$company._id',
        name: '$company.name',
        industry: '$company.industry',
        location: '$company.location',
        description: '$company.description',
        logo: '$company.logo.url',
        openJobs: 1,
      },
    },
  ])

  res.json({ success: true, companies: rows })
}