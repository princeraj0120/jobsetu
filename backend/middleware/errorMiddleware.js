// Runs when no route matches the URL
export const notFound = (req, res, next) => {
  res.status(404)
  next(new Error(`Route not found: ${req.originalUrl}`))
}

// Runs whenever any error happens anywhere in the app
export const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode
  let message = err.message
    // Errors we created on purpose with their own status (e.g. wrong file type)
  if (err.statusCode) statusCode = err.statusCode

  // Upload errors from multer (e.g. file too large)
  if (err.name === 'MulterError') {
    statusCode = 400
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large' : err.message
  }

  // Mongoose validation error (e.g. invalid email format)
  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ')
  }

  // Duplicate value on a unique field (e.g. email already used)
  if (err.code === 11000) {
    statusCode = 400
    message = 'This value is already in use'
  }
    // Invalid id format, e.g. /jobs/abc
  if (err.name === 'CastError') {
    statusCode = 404
    message = 'Resource not found'
  }

  // Bad or expired login token
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Session expired. Please log in again.'
  }

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  })
}