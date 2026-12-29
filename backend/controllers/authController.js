import crypto from 'crypto'
import User from '../models/User.js'
import JobSeeker from '../models/JobSeeker.js'
import Recruiter from '../models/Recruiter.js'
import generateToken from '../utils/generateToken.js'
import sendEmail from '../utils/sendEmail.js'

// Tokens in emails are random. We store only a hash, so a database leak can't be used.
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

const sendVerificationEmail = async (user) => {
  const rawToken = crypto.randomBytes(32).toString('hex')
  user.emailVerificationToken = hashToken(rawToken)
  user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  await user.save()

  const url = `${process.env.CLIENT_URL}/verify-email/${rawToken}`
  await sendEmail({
    to: user.email,
    subject: 'Verify your JobSetu account',
    text: `Hi ${user.name}, verify your email by opening this link (valid for 24 hours):\n${url}`,
    html: `<p>Hi ${user.name},</p><p>Verify your email by clicking the link below (valid for 24 hours):</p><p><a href="${url}">${url}</a></p>`,
  })
}

const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
})

// POST /api/auth/register
export const register = async (req, res) => {
  const { name, email, password, role } = req.body

  const exists = await User.findOne({ email })
  if (exists) {
    res.status(400)
    throw new Error('An account with this email already exists')
  }

  const user = await User.create({ name, email, password, role })

  // Create the matching profile document
  if (role === 'recruiter') {
    await Recruiter.create({ user: user._id })
  } else {
    await JobSeeker.create({ user: user._id })
  }

  await sendVerificationEmail(user)

  res.status(201).json({
    success: true,
    message: 'Registration successful. Please check your email to verify your account.',
  })
}

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body

  // password is hidden by default, so we ask for it with +password
  const user = await User.findOne({ email }).select('+password')

  // Same message for "no user" and "wrong password" so attackers learn nothing
  if (!user || !(await user.matchPassword(password))) {
    res.status(401)
    throw new Error('Invalid email or password')
  }

  if (!user.isActive) {
    res.status(403)
    throw new Error('This account has been deactivated. Please contact support.')
  }

  if (!user.isEmailVerified) {
    res.status(403)
    throw new Error('Please verify your email before logging in.')
  }

  res.json({
    success: true,
    token: generateToken(user._id),
    user: userResponse(user),
  })
}

// GET /api/auth/me  (needs login)
export const getMe = async (req, res) => {
  res.json({ success: true, user: userResponse(req.user) })
}

// POST /api/auth/verify-email/:token
export const verifyEmail = async (req, res) => {
  const user = await User.findOne({
    emailVerificationToken: hashToken(req.params.token),
    emailVerificationExpires: { $gt: Date.now() },
  })

  if (!user) {
    res.status(400)
    throw new Error('This verification link is invalid or has expired')
  }

  user.isEmailVerified = true
  user.emailVerificationToken = undefined
  user.emailVerificationExpires = undefined
  await user.save()

  res.json({ success: true, message: 'Email verified. You can now log in.' })
}

// POST /api/auth/resend-verification
export const resendVerification = async (req, res) => {
  const user = await User.findOne({ email: req.body.email })

  if (user && !user.isEmailVerified) {
    await sendVerificationEmail(user)
  }

  // Same answer either way, so nobody can find out which emails are registered
  res.json({
    success: true,
    message: 'If this account exists and is not verified, a new link has been sent.',
  })
}

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email })

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex')
    user.passwordResetToken = hashToken(rawToken)
    user.passwordResetExpires = Date.now() + 60 * 60 * 1000 // 1 hour
    await user.save()

    const url = `${process.env.CLIENT_URL}/reset-password/${rawToken}`
    await sendEmail({
      to: user.email,
      subject: 'Reset your JobSetu password',
      text: `Hi ${user.name}, reset your password using this link (valid for 1 hour):\n${url}\n\nIf you did not ask for this, ignore this email.`,
      html: `<p>Hi ${user.name},</p><p>Reset your password using the link below (valid for 1 hour):</p><p><a href="${url}">${url}</a></p><p>If you did not ask for this, ignore this email.</p>`,
    })
  }

  res.json({
    success: true,
    message: 'If an account exists for this email, a reset link has been sent.',
  })
}

// POST /api/auth/reset-password/:token
export const resetPassword = async (req, res) => {
  const user = await User.findOne({
    passwordResetToken: hashToken(req.params.token),
    passwordResetExpires: { $gt: Date.now() },
  })

  if (!user) {
    res.status(400)
    throw new Error('This reset link is invalid or has expired')
  }

  user.password = req.body.password // hashed automatically by the model
  user.passwordResetToken = undefined
  user.passwordResetExpires = undefined
  await user.save()

  res.json({ success: true, message: 'Password updated. You can now log in.' })
}