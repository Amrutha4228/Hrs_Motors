import Activity from '../models/Activity.js'
import Lead from '../models/Lead.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Get all activities
// @route   GET /api/activities
// @access  Private
export const getActivities = asyncHandler(async (req, res, next) => {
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
  query = Activity.find(JSON.parse(queryStr))
    .populate('leadId', 'name email status')
    .populate('userId', 'name email role')

  // Select Fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ')
    query = query.select(fields)
  }

  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ')
    query = query.sort(sortBy)
  } else {
    query = query.sort('-createdAt')
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1
  const limit = parseInt(req.query.limit, 10) || 25
  const startIndex = (page - 1) * limit
  const endIndex = page * limit
  const total = await Activity.countDocuments(JSON.parse(queryStr))

  query = query.skip(startIndex).limit(limit)

  // Executing query
  const activities = await query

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
    count: activities.length,
    total,
    pagination,
    data: activities
  })
})

// @desc    Get single activity
// @route   GET /api/activities/:id
// @access  Private
export const getActivity = asyncHandler(async (req, res, next) => {
  const activity = await Activity.findById(req.params.id)
    .populate('leadId', 'name email status phone')
    .populate('userId', 'name email role')
    .populate('parentActivity')

  if (!activity) {
    return res.status(404).json({
      success: false,
      message: 'Activity not found'
    })
  }

  res.status(200).json({
    success: true,
    data: activity
  })
})

// @desc    Get activities for a specific lead
// @route   GET /api/activities/lead/:leadId
// @access  Private
export const getLeadActivities = asyncHandler(async (req, res, next) => {
  const { leadId } = req.params

  // Check if lead exists
  const lead = await Lead.findById(leadId)
  if (!lead) {
    return res.status(404).json({
      success: false,
      message: 'Lead not found'
    })
  }

  const activities = await Activity.find({ leadId })
    .populate('userId', 'name email role')
    .sort('-createdAt')

  res.status(200).json({
    success: true,
    count: activities.length,
    data: activities
  })
})

// @desc    Create new activity
// @route   POST /api/activities
// @access  Private
export const createActivity = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  req.body.userId = req.user.id

  // Validate lead exists
  const lead = await Lead.findById(req.body.leadId)
  if (!lead) {
    return res.status(404).json({
      success: false,
      message: 'Lead not found'
    })
  }

  const activity = await Activity.create(req.body)

  // Populate the created activity
  await activity.populate('leadId', 'name email status')
  await activity.populate('userId', 'name email role')

  // Update lead's last contact if it's a contact activity
  if (['call', 'email', 'meeting'].includes(activity.type)) {
    await Lead.findByIdAndUpdate(req.body.leadId, {
      lastContact: new Date()
    })
  }

  res.status(201).json({
    success: true,
    message: 'Activity created successfully',
    data: activity
  })
})

// @desc    Update activity
// @route   PUT /api/activities/:id
// @access  Private
export const updateActivity = asyncHandler(async (req, res, next) => {
  let activity = await Activity.findById(req.params.id)

  if (!activity) {
    return res.status(404).json({
      success: false,
      message: 'Activity not found'
    })
  }

  // Check if user owns activity or is admin/manager
  if (
    activity.userId.toString() !== req.user.id &&
    req.user.role !== 'admin' &&
    req.user.role !== 'manager'
  ) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this activity'
    })
  }

  activity = await Activity.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate('leadId', 'name email status')
    .populate('userId', 'name email role')

  res.status(200).json({
    success: true,
    message: 'Activity updated successfully',
    data: activity
  })
})

// @desc    Delete activity
// @route   DELETE /api/activities/:id
// @access  Private
export const deleteActivity = asyncHandler(async (req, res, next) => {
  const activity = await Activity.findById(req.params.id)

  if (!activity) {
    return res.status(404).json({
      success: false,
      message: 'Activity not found'
    })
  }

  // Check if user owns activity or is admin/manager
  if (
    activity.userId.toString() !== req.user.id &&
    req.user.role !== 'admin' &&
    req.user.role !== 'manager'
  ) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this activity'
    })
  }

  await activity.deleteOne()

  res.status(200).json({
    success: true,
    message: 'Activity deleted successfully'
  })
})

// @desc    Get activity statistics
// @route   GET /api/activities/stats
// @access  Private
export const getActivityStats = asyncHandler(async (req, res, next) => {
  const { startDate, endDate, userId } = req.query

  // Build match conditions
  const matchConditions = {}

  if (startDate && endDate) {
    matchConditions.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  }

  if (userId) {
    matchConditions.userId = new mongoose.Types.ObjectId(userId)
  }

  // Get activity type breakdown
  const typeStats = await Activity.aggregate([
    { $match: matchConditions },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        totalDuration: { $sum: '$duration' }
      }
    },
    { $sort: { count: -1 } }
  ])

  // Get daily activity count for the past 30 days
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const dailyStats = await Activity.aggregate([
    { $match: { ...matchConditions, createdAt: { $gte: thirtyDaysAgo } } },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id': 1 } }
  ])

  // Get outcome stats
  const outcomeStats = await Activity.aggregate([
    { $match: matchConditions },
    {
      $group: {
        _id: '$outcome',
        count: { $sum: 1 }
      }
    }
  ])

  // Get total activities count
  const totalActivities = await Activity.countDocuments(matchConditions)

  res.status(200).json({
    success: true,
    data: {
      total: totalActivities,
      typeBreakdown: typeStats,
      dailyActivity: dailyStats,
      outcomeBreakdown: outcomeStats
    }
  })
})

// @desc    Create follow-up activity
// @route   POST /api/activities/:id/follow-up
// @access  Private
export const createFollowUp = asyncHandler(async (req, res, next) => {
  const parentActivity = await Activity.findById(req.params.id)

  if (!parentActivity) {
    return res.status(404).json({
      success: false,
      message: 'Parent activity not found'
    })
  }

  const followUpData = {
    ...req.body,
    leadId: parentActivity.leadId,
    userId: req.user.id,
    parentActivity: parentActivity._id,
    type: 'follow_up'
  }

  const followUp = await Activity.create(followUpData)
  await followUp.populate('leadId', 'name email status')
  await followUp.populate('userId', 'name email role')

  res.status(201).json({
    success: true,
    message: 'Follow-up activity created successfully',
    data: followUp
  })
})
