import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import { rateLimit } from 'express-rate-limit'
import mongoose from 'mongoose'
import connectDB from './config/db.js'
import { notFound, errorHandler } from './middleware/errorMiddleware.js'
import './models/index.js'
import authRoutes from './routes/authRoutes.js'
import profileRoutes from './routes/profileRoutes.js'
import recruiterRoutes from './routes/recruiterRoutes.js'
import jobRoutes from './routes/jobRoutes.js'
import seekerRoutes from './routes/seekerRoutes.js'
import adminRoutes from './routes/adminRoutes.js'

// 1. Load the .env values FIRST
dotenv.config()

// 2. Connect to MongoDB
connectDB()

const app = express()

// 3. Security headers
app.use(helmet())

// 4. Allow only our frontend to call this API
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
)

// 5. Limit how many requests one person can send (protects against abuse)
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 300, // max 300 requests per 15 minutes per IP address
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please try again later.' },
  })
)

// 6. Read JSON from requests
app.use(express.json())

// 7. Log requests in the terminal (development only)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// 8. Routes
app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1
  res.json({
    message: 'JobSetu API is running',
    database: dbConnected ? 'connected' : 'not connected',
  })
})

app.use('/api/auth', authRoutes)
// 9. Error handlers (must come AFTER all routes)
app.use('/api/profile', profileRoutes)
app.use('/api/recruiter', recruiterRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/seeker', seekerRoutes)
app.use('/api/admin', adminRoutes)
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})