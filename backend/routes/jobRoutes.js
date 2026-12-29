import express from 'express'
import { getJobs, getJob, getPublicStats, getCompanies } from '../controllers/jobController.js'

const router = express.Router()

// These are public: no login needed
router.get('/stats', getPublicStats) // must come BEFORE '/:id'
router.get('/companies', getCompanies) // must also come BEFORE '/:id'
router.get('/', getJobs)
router.get('/:id', getJob)

export default router