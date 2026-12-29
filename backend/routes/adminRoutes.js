import express from 'express'
import { body } from 'express-validator'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validate.js'
import {
  getStats,
  getUsers,
  toggleUser,
  getJobs,
  updateJobStatus,
  toggleFeatured,
  deleteJob,
  getReports,
  updateReport,
} from '../controllers/adminController.js'

const router = express.Router()

// Everything here needs login AND the admin role
router.use(protect, authorize('admin'))

router.get('/stats', getStats)

router.get('/users', getUsers)
router.put('/users/:id/toggle', toggleUser)

router.get('/jobs', getJobs)
router.put(
  '/jobs/:id/status',
  [body('status').isIn(['active', 'rejected']).withMessage('Status must be active or rejected')],
  validate,
  updateJobStatus
)
router.put('/jobs/:id/feature', toggleFeatured)
router.delete('/jobs/:id', deleteJob)

router.get('/reports', getReports)
router.put(
  '/reports/:id',
  [body('status').isIn(['Reviewed', 'Dismissed']).withMessage('Status must be Reviewed or Dismissed')],
  validate,
  updateReport
)

export default router