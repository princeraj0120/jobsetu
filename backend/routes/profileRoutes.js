import express from 'express'
import { body } from 'express-validator'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validate.js'
import { uploadPhoto, uploadResume } from '../middleware/upload.js'
import {
  getProfile,
  updateProfile,
  updateSkills,
  addEducation,
  deleteEducation,
  addExperience,
  deleteExperience,
  uploadProfilePhoto,
  uploadProfileResume,
  deleteResume,
} from '../controllers/profileController.js'

const router = express.Router()

// Every route below needs login AND the job seeker role
router.use(protect, authorize('jobseeker'))

const year = (field) =>
  body(field).optional({ values: 'falsy' }).isInt({ min: 1950, max: 2100 }).withMessage(`${field} must be a valid year`)

router.get('/', getProfile)

router.put(
  '/',
  [
    body('phone').optional().matches(/^[0-9+\-\s]{7,15}$|^$/).withMessage('Enter a valid phone number'),
    body('headline').optional().isLength({ max: 120 }).withMessage('Headline is too long (max 120)'),
    body('summary').optional().isLength({ max: 2000 }).withMessage('Summary is too long (max 2000)'),
    body('totalExperienceYears').optional().isFloat({ min: 0, max: 60 }).withMessage('Experience must be 0 to 60 years'),
    body('expectedSalary.min').optional({ values: 'falsy' }).isInt({ min: 0 }).withMessage('Minimum salary must be a number'),
    body('expectedSalary.max').optional({ values: 'falsy' }).isInt({ min: 0 }).withMessage('Maximum salary must be a number'),
  ],
  validate,
  updateProfile
)

router.put('/skills', [body('skills').isArray({ max: 30 }).withMessage('Skills must be a list (max 30)')], validate, updateSkills)

router.post(
  '/education',
  [
    body('degree').trim().notEmpty().withMessage('Degree is required'),
    body('institution').trim().notEmpty().withMessage('Institution is required'),
    year('startYear'),
    year('endYear'),
  ],
  validate,
  addEducation
)
router.delete('/education/:id', deleteEducation)

router.post(
  '/experience',
  [
    body('title').trim().notEmpty().withMessage('Job title is required'),
    body('company').trim().notEmpty().withMessage('Company is required'),
    body('startDate').isISO8601().withMessage('Start date is required'),
    body('endDate').optional({ values: 'falsy' }).isISO8601().withMessage('End date is not valid'),
  ],
  validate,
  addExperience
)
router.delete('/experience/:id', deleteExperience)

router.post('/photo', uploadPhoto, uploadProfilePhoto)
router.post('/resume', uploadResume, uploadProfileResume)
router.delete('/resume', deleteResume)

export default router