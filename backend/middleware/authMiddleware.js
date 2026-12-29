import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Blocks the request unless a valid login token is sent
export const protect = async (req, res, next) => {
  let token

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    res.status(401)
    throw new Error('Not logged in. Please log in to continue.')
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET)
  const user = await User.findById(decoded.id)

  if (!user || !user.isActive) {
    res.status(401)
    throw new Error('This account no longer exists or has been deactivated.')
  }

  req.user = user
  next()
}

// Allows only certain roles, e.g. authorize('recruiter', 'admin')
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403)
      throw new Error('You do not have permission to do this.')
    }
    next()
  }