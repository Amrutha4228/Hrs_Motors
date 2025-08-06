import User from '../models/User.js'
import Lead from '../models/Lead.js'
import Activity from '../models/Activity.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin/Manager only)
export const getUsers = asyncHandler(async (req, res, next) => {
  let query

  // Copy req.query
  const reqQuery = { ...req.query }

  // Fields to exclude
  const removeFields = ['select', 'sort', 'page', 'limit']

  // Loop over removeFields and delete them from reqQuery
  removeFields.forEach(param => delete reqQuery[param])

  // Create query string
  let queryStr = JSON.stringify(reqQuery)

  // Create operators ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`)

  // Finding resource
  query = User.find(JSON.parse(queryStr))

  // Select Fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ')
    query = query.select(fields)
  } else {
    query = query.select('-password') // Exclude password by default
  }

  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ')
    query = query.sort(sortBy)
  } else {
    query = query.sort('name')
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1
  const limit = parseInt(req.query.limit, 10) || 25
  const startIndex = (page - 1) * limit
  const endIndex = page * limit
  const total = await User.countDocuments(JSON.parse(queryStr))

  query = query.skip(startIndex).limit(limit)

  // Executing query
  const users = await query

  // Pagination result
  const pagination = {}

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    }
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    }
  }

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    pagination,
    data: users
  })
})

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
export const getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password')

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    })
  }

  res.status(200).json({
    success: true,
    data: user
  })
})

// @desc    Create user
// @route   POST /api/users
// @access  Private (Admin only)
export const createUser = asyncHandler(async (req, res, next) => {
  const user = await User.create(req.body)

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
      isActive: user.isActive,
      createdAt: user.createdAt
    }
  })
})

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin/Manager only or own profile)
export const updateUser = asyncHandler(async (req, res, next) => {
  let user = await User.findById(req.params.id)

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    })
  }

  // Check authorization
  if (
    req.user.id !== req.params.id &&
    req.user.role !== 'admin' &&
    req.user.role !== 'manager'
  ) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this user'
    })
  }

  // Remove password from update if present
  if (req.body.password) {
    delete req.body.password
  }

  // Non-admin users can't change role
  if (req.user.role !== 'admin' && req.body.role) {
    delete req.body.role
  }

  user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).select('-password')

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: user
  })
})

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
export const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id)

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    })
  }

  // Check if user has assigned leads
  const assignedLeads = await Lead.countDocuments({ assignedTo: req.params.id })
  
  if (assignedLeads > 0) {
    return res.status(400).json({
      success: false,
      message: `Cannot delete user. User has ${assignedLeads} assigned leads. Please reassign them first.`
    })
  }

  await user.deleteOne()

  res.status(200).json({
    success: true,
    message: 'User deleted successfully'
  })
})

// @desc    Deactivate user
// @route   PUT /api/users/:id/deactivate
// @access  Private (Admin/Manager only)
export const deactivateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true, runValidators: true }
  ).select('-password')

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    })
  }

  res.status(200).json({
    success: true,
    message: 'User deactivated successfully',
    data: user
  })
})

// @desc    Activate user
// @route   PUT /api/users/:id/activate
// @access  Private (Admin/Manager only)
export const activateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: true },
    { new: true, runValidators: true }
  ).select('-password')

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    })
  }

  res.status(200).json({
    success: true,
    message: 'User activated successfully',
    data: user
  })
})

// @desc    Get user performance stats
// @route   GET /api/users/:id/stats
// @access  Private
export const getUserStats = asyncHandler(async (req, res, next) => {
  const { id } = req.params
  const { startDate, endDate } = req.query

  // Check if user exists
  const user = await User.findById(id).select('-password')
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    })
  }

  // Build date filter
  const dateFilter = {}
  if (startDate && endDate) {
    dateFilter.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  }

  // Get lead stats
  const leadStats = await Lead.aggregate([
    { $match: { assignedTo: new mongoose.Types.ObjectId(id), ...dateFilter } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$estimatedValue' }
      }
    }
  ])

  // Get activity stats
  const activityStats = await Activity.getUserActivityStats(id, startDate, endDate)

  // Get total leads assigned
  const totalLeads = await Lead.countDocuments({
    assignedTo: id,
    ...dateFilter
  })

  // Get conversion metrics
  const convertedLeads = await Lead.countDocuments({
    assignedTo: id,
    status: 'closed-won',
    ...dateFilter
  })

  const conversionRate = totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(2) : 0

  // Get revenue
  const revenueResult = await Lead.aggregate([
    {
      $match: {
        assignedTo: new mongoose.Types.ObjectId(id),
        status: 'closed-won',
        ...dateFilter
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$estimatedValue' }
      }
    }
  ])

  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      },
      performance: {
        totalLeads,
        convertedLeads,
        conversionRate: parseFloat(conversionRate),
        totalRevenue,
        leadBreakdown: leadStats,
        activityBreakdown: activityStats
      }
    }
  })
})

// @desc    Get sales team members
// @route   GET /api/users/sales-team
// @access  Private
export const getSalesTeam = asyncHandler(async (req, res, next) => {
  const salesTeam = await User.find({
    role: { $in: ['sales_rep', 'manager'] },
    isActive: true
  }).select('name email role department metrics phone avatar')
    .sort('name')

  res.status(200).json({
    success: true,
    count: salesTeam.length,
    data: salesTeam
  })
})

// @desc    Update user metrics
// @route   PUT /api/users/:id/metrics
// @access  Private (System use only)
export const updateUserMetrics = asyncHandler(async (req, res, next) => {
  const { totalLeads, convertedLeads, revenue } = req.body

  const user = await User.findByIdAndUpdate(
    req.params.id,
    {
      $inc: {
        'metrics.totalLeads': totalLeads || 0,
        'metrics.convertedLeads': convertedLeads || 0,
        'metrics.revenue': revenue || 0
      }
    },
    { new: true, runValidators: true }
  ).select('-password')

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    })
  }

  res.status(200).json({
    success: true,
    message: 'User metrics updated successfully',
    data: user
  })
})
