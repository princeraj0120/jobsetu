import express from 'express'
import { body } from 'express-validator'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validate.js'
import {
  applyToJob,
  getJobStatus,
  getMyApplications,
  withdrawApplication,
  saveJob,
  unsaveJob,
  getSavedJobs,
  getSummary,
  getRecommended,
  reportJob,
} from '../controllers/seekerController.js'

const router = express.Router()

router.use(protect, authorize('jobseeker'))

router.get('/summary', getSummary)
router.get('/recommended', getRecommended)
router.get('/applications', getMyApplications)
router.put('/applications/:id/withdraw', withdrawApplication)
router.get('/saved', getSavedJobs)
router.get('/jobs/:jobId/status', getJobStatus)
router.post(
  '/jobs/:jobId/apply',
  [body('coverLetter').optional().isLength({ max: 2000 }).withMessage('Cover letter is too long')],
  validate,
  applyToJob
)
router.post('/jobs/:jobId/save', saveJob)
router.delete('/jobs/:jobId/save', unsaveJob)
router.post(
  '/jobs/:jobId/report',
  [
    body('reason')
      .isIn(['Fake job', 'Misleading information', 'Asking for money', 'Spam', 'Other'])
      .withMessage('Choose a reason'),
    body('description').optional().isLength({ max: 1000 }).withMessage('Description is too long'),
  ],
  validate,
  reportJob
)
router.post(
  '/jobs/:jobId/report',
  [
    body('reason')
      .isIn(['Fake job', 'Misleading information', 'Asking for money', 'Spam', 'Other'])
      .withMessage('Choose a reason'),
    body('description').optional().isLength({ max: 1000 }).withMessage('Description is too long (max 1000)'),
  ],
  validate,
  reportJob
)
export default router