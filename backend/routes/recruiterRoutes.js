import express from 'express'
import { body } from 'express-validator'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validate.js'
import { uploadLogo } from '../middleware/upload.js'
import {
  getMyCompany,
  saveCompany,
  uploadCompanyLogo,
} from '../controllers/companyController.js'
import {
  createJob,
  getMyJobs,
  getMyJob,
  updateJob,
  closeJob,
  deleteJob,
  getStats,
} from '../controllers/recruiterJobController.js'

const router = express.Router()

// Every route below needs login AND the recruiter role
router.use(protect, authorize('recruiter'))

const JOB_TYPES = ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance']
const WORK_MODES = ['On-site', 'Remote', 'Hybrid']

// ---------- Company ----------
router.get('/company', getMyCompany)
router.put(
  '/company',
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Company name must be 2 to 100 characters'),
    body('description').optional().isLength({ max: 3000 }).withMessage('Description is too long (max 3000)'),
    body('size')
      .optional({ values: 'falsy' })
      .isIn(['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'])
      .withMessage('Choose a valid company size'),
    body('website')
      .optional({ values: 'falsy' })
      .matches(/^https?:\/\/.+/)
      .withMessage('Website must start with http:// or https://'),
    body('phone')
      .optional({ values: 'falsy' })
      .matches(/^[0-9+\-\s]{7,15}$/)
      .withMessage('Enter a valid phone number'),
  ],
  validate,
  saveCompany
)
router.post('/company/logo', uploadLogo, uploadCompanyLogo)

// ---------- Jobs ----------
const jobRules = [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Job title must be 3 to 120 characters'),
  body('description')
    .trim()
    .isLength({ min: 30, max: 8000 })
    .withMessage('Description must be at least 30 characters'),
  body('location').trim().notEmpty().withMessage('Job location is required'),
  body('jobType').isIn(JOB_TYPES).withMessage('Choose a valid job type'),
  body('workMode').isIn(WORK_MODES).withMessage('Choose a valid work mode'),
  body('deadline')
    .isISO8601()
    .withMessage('Application deadline is required')
    .bail()
    .custom((value) => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (new Date(value) < today) throw new Error('Deadline cannot be in the past')
      return true
    }),
  body('responsibilities').optional().isArray({ max: 30 }).withMessage('Responsibilities must be a list'),
  body('qualifications').optional().isArray({ max: 30 }).withMessage('Qualifications must be a list'),
  body('skills').optional().isArray({ max: 30 }).withMessage('Skills must be a list (max 30)'),
  body('experienceMin').optional({ values: 'falsy' }).isFloat({ min: 0, max: 60 }).withMessage('Minimum experience must be 0 to 60'),
  body('experienceMax')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0, max: 60 })
    .withMessage('Maximum experience must be 0 to 60')
    .bail()
    .custom((value, { req }) => {
      if (Number(value) < Number(req.body.experienceMin || 0)) {
        throw new Error('Maximum experience cannot be less than minimum experience')
      }
      return true
    }),
  body('salaryMin').optional({ values: 'falsy' }).isInt({ min: 0 }).withMessage('Minimum salary must be a number'),
  body('salaryMax').optional({ values: 'falsy' }).isInt({ min: 0 }).withMessage('Maximum salary must be a number'),
  body('openings').optional({ values: 'falsy' }).isInt({ min: 1, max: 1000 }).withMessage('Openings must be 1 to 1000'),
]

router.get('/stats', getStats)
router.get('/jobs', getMyJobs)
router.post('/jobs', jobRules, validate, createJob)
router.get('/jobs/:id', getMyJob)
router.put('/jobs/:id', jobRules, validate, updateJob)
router.put('/jobs/:id/close', closeJob)
router.delete('/jobs/:id', deleteJob)

export default router