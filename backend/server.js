import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import morgan from 'morgan'

// Import routes
import authRoutes from './routes/authRoutes.js'
import leadRoutes from './routes/leadRoutes.js'
import userRoutes from './routes/userRoutes.js'
import activityRoutes from './routes/activityRoutes.js'
import requestRoutes from './routes/requests.js'

// Import utilities
import { initializeSampleData } from './utils/sampleData.js'

// Load environment variables
dotenv.config()

const app = express()

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
})

// Middleware
app.use(helmet()) // Security headers
app.use(limiter) // Rate limiting
app.use(morgan('combined')) // Logging
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/leads', leadRoutes)
app.use('/api/users', userRoutes)
app.use('/api/activities', activityRoutes)
app.use('/api/requests', requestRoutes)

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'HSR Motors API is running successfully',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  })
})

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  })
})

// Global error handler
app.use((error, req, res, next) => {
  console.error('Error:', error)
  
  let statusCode = error.statusCode || 500
  let message = error.message || 'Internal server error'
  
  // MongoDB validation error
  if (error.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(error.errors).map(val => val.message).join(', ')
  }
  
  // MongoDB duplicate key error
  if (error.code === 11000) {
    statusCode = 400
    const field = Object.keys(error.keyValue)[0]
    message = `${field} already exists`
  }
  
  // JWT error
  if (error.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token'
  }
  
  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  })
})

// Database connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI)
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`)
  } catch (error) {
    console.error('❌ Database connection failed:', error.message)
    process.exit(1)
  }
}

// Start server
const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()
  
  // Initialize sample data after DB connection
  if (process.env.NODE_ENV === 'development') {
    await initializeSampleData()
  }
  
  app.listen(PORT, () => {
    console.log(`🚀 HSR Motors API Server running on port ${PORT}`)
    console.log(`🌐 Environment: ${process.env.NODE_ENV}`)
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
    console.log(`📱 Frontend URL: ${process.env.FRONTEND_URL}`)
  })
}

startServer().catch(console.error)

export default app
