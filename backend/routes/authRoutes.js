import express from 'express'
import { body } from 'express-validator'
import { rateLimit } from 'express-rate-limit'
import {
  register,
  login,
  getMe,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validate.js'

const router = express.Router()

// Stricter limit for auth routes: 20 attempts per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
})

const emailRule = body('email').trim().isEmail().withMessage('Please enter a valid email').normalizeEmail()

const passwordRule = body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters')
  .matches(/[A-Za-z]/)
  .withMessage('Password must contain a letter')
  .matches(/[0-9]/)
  .withMessage('Password must contain a number')

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters'),
    emailRule,
    passwordRule,
    body('role').isIn(['jobseeker', 'recruiter']).withMessage('Role must be jobseeker or recruiter'),
  ],
  validate,
  register
)

router.post(
  '/login',
  authLimiter,
  [emailRule, body('password').notEmpty().withMessage('Password is required')],
  validate,
  login
)

router.get('/me', protect, getMe)

router.post('/verify-email/:token', verifyEmail)

router.post('/resend-verification', authLimiter, [emailRule], validate, resendVerification)

router.post('/forgot-password', authLimiter, [emailRule], validate, forgotPassword)

router.post('/reset-password/:token', authLimiter, [passwordRule], validate, resetPassword)

export default router