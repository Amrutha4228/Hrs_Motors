import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  })
}

// Send token response
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id)

  console.log('🎫 JWT Token generated successfully')
  console.log('📊 Response Status:', statusCode)
  console.log('🚀 Sending response to frontend...')

  // Remove password from output
  user.password = undefined

  const response = {
    success: true,
    message: statusCode === 201 ? 'User registered successfully' : 'Login successful',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
      avatar: user.avatar,
      metrics: user.metrics,
      conversionRate: user.conversionRate,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    }
  }

  console.log('✅ Response data prepared:')
  console.log('📧 Email:', response.user.email)
  console.log('🏷️ Role:', response.user.role)
  console.log('🆔 User ID:', response.user.id)

  res.status(statusCode).json(response)
}

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, department, phone } = req.body

  console.log('\n🔥 REGISTRATION ATTEMPT:')
  console.log('📧 Email:', email)
  console.log('👤 Name:', name)
  console.log('🏷️ Role:', role)
  console.log('🏢 Department:', department)
  console.log('📱 Phone:', phone)

  // Check if user already exists
  const existingUser = await User.findOne({ email })
  if (existingUser) {
    console.log('❌ Registration failed: User already exists')
    return res.status(400).json({
      success: false,
      message: 'User with this email already exists'
    })
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role: role || 'sales_rep',
    department: department || 'sales',
    phone
  })

  console.log('✅ User successfully created in database:')
  console.log('🆔 User ID:', user._id)
  console.log('📧 Email:', user.email)
  console.log('👤 Name:', user.name)
  console.log('🏷️ Role:', user.role)
  console.log('🏢 Department:', user.department)
  console.log('📅 Created:', user.createdAt)

  sendTokenResponse(user, 201, res)
})

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body

  console.log('\n🔑 LOGIN ATTEMPT:')
  console.log('📧 Email:', email)
  console.log('🕒 Time:', new Date().toISOString())

  // Validate email & password
  if (!email || !password) {
    console.log('❌ Login failed: Missing email or password')
    return res.status(400).json({
      success: false,
      message: 'Please provide an email and password'
    })
  }

  // Check for user
  const user = await User.findOne({ email }).select('+password')

  if (!user) {
    console.log('❌ Login failed: User not found in database')
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    })
  }

  console.log('✅ User found in database:')
  console.log('🆔 User ID:', user._id)
  console.log('👤 Name:', user.name)
  console.log('🏷️ Role:', user.role)
  console.log('🏢 Department:', user.department)
  console.log('✨ Active:', user.isActive)

  // Check if user is active
  if (!user.isActive) {
    console.log('❌ Login failed: Account is deactivated')
    return res.status(401).json({
      success: false,
      message: 'Account has been deactivated. Please contact administrator.'
    })
  }

  // Check if password matches
  const isMatch = await user.comparePassword(password)

  if (!isMatch) {
    console.log('❌ Login failed: Password does not match')
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    })
  }

  console.log('🎉 LOGIN SUCCESSFUL!')
  console.log('✅ Password verified')
  console.log('🔑 Generating JWT token...')

  // Update last login
  await user.updateLastLogin()
  console.log('📅 Last login updated')

  sendTokenResponse(user, 200, res)
})

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id)

  res.status(200).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
      avatar: user.avatar,
      metrics: user.metrics,
      conversionRate: user.conversionRate,
      lastLogin: user.lastLogin,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  })
})

// @desc    Update user details
// @route   PUT /api/auth/updatedetails
// @access  Private
export const updateDetails = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    department: req.body.department
  }

  // Remove undefined fields
  Object.keys(fieldsToUpdate).forEach(key => {
    if (fieldsToUpdate[key] === undefined) {
      delete fieldsToUpdate[key]
    }
  })

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true
  })

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
      avatar: user.avatar,
      metrics: user.metrics,
      conversionRate: user.conversionRate,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  })
})

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
export const updatePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Please provide current password and new password'
    })
  }

  const user = await User.findById(req.user.id).select('+password')

  // Check current password
  const isMatch = await user.comparePassword(currentPassword)
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Current password is incorrect'
    })
  }

  user.password = newPassword
  await user.save()

  sendTokenResponse(user, 200, res)
})

// @desc    Logout user / clear token
// @route   POST /api/auth/logout
// @access  Private
export const logout = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  })
})

// @desc    Refresh token
// @route   POST /api/auth/refresh
// @access  Private
export const refreshToken = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id)
  
  sendTokenResponse(user, 200, res)
})
