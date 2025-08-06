import Lead from '../models/Lead.js'
import Activity from '../models/Activity.js'
import User from '../models/User.js'
import { asyncHandler } from '../middleware/errorHandler.js'

// @desc    Get all leads
// @route   GET /api/leads
// @access  Private
export const getLeads = asyncHandler(async (req, res, next) => {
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
  query = Lead.find(JSON.parse(queryStr)).populate('assignedTo', 'name email role')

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
  const total = await Lead.countDocuments(JSON.parse(queryStr))

  query = query.skip(startIndex).limit(limit)

  // Executing query
  const leads = await query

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
    count: leads.length,
    total,
    pagination,
    data: leads
  })
})

// @desc    Get single lead
// @route   GET /api/leads/:id
// @access  Private
export const getLead = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findById(req.params.id).populate('assignedTo', 'name email role phone')

  if (!lead) {
    return res.status(404).json({
      success: false,
      message: 'Lead not found'
    })
  }

  res.status(200).json({
    success: true,
    data: lead
  })
})

// @desc    Create new lead
// @route   POST /api/leads
// @access  Private
export const createLead = asyncHandler(async (req, res, next) => {
  // Add user to req.body if not specified
  if (!req.body.assignedTo) {
    req.body.assignedTo = req.user.id
  }

  const lead = await Lead.create(req.body)

  // Populate assigned user
  await lead.populate('assignedTo', 'name email role')

  // Create initial activity
  await Activity.create({
    leadId: lead._id,
    userId: req.user.id,
    type: 'system',
    title: 'Lead Created',
    description: `New lead created from ${lead.source}`,
    note: req.body.notes || 'Lead added to system'
  })

  // Update user metrics
  await User.findByIdAndUpdate(lead.assignedTo._id, {
    $inc: { 'metrics.totalLeads': 1 }
  })

  res.status(201).json({
    success: true,
    message: 'Lead created successfully',
    data: lead
  })
})

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private
export const updateLead = asyncHandler(async (req, res, next) => {
  let lead = await Lead.findById(req.params.id)

  if (!lead) {
    return res.status(404).json({
      success: false,
      message: 'Lead not found'
    })
  }

  // Check if user owns lead or is admin/manager
  if (
    lead.assignedTo.toString() !== req.user.id &&
    req.user.role !== 'admin' &&
    req.user.role !== 'manager'
  ) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this lead'
    })
  }

  // Track status changes
  const oldStatus = lead.status
  const newStatus = req.body.status

  lead = await Lead.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate('assignedTo', 'name email role')

  // Create activity for status change
  if (oldStatus !== newStatus && newStatus) {
    await Activity.create({
      leadId: lead._id,
      userId: req.user.id,
      type: 'status_change',
      title: 'Status Updated',
      description: `Status changed from ${oldStatus} to ${newStatus}`,
      note: req.body.statusNote || 'Status updated'
    })

    // Update conversion metrics
    if (newStatus === 'closed-won') {
      await User.findByIdAndUpdate(lead.assignedTo._id, {
        $inc: { 
          'metrics.convertedLeads': 1,
          'metrics.revenue': lead.estimatedValue || 0
        }
      })
    }
  }

  res.status(200).json({
    success: true,
    message: 'Lead updated successfully',
    data: lead
  })
})

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private (Admin/Manager only)
export const deleteLead = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findById(req.params.id)

  if (!lead) {
    return res.status(404).json({
      success: false,
      message: 'Lead not found'
    })
  }

  await lead.deleteOne()

  // Delete associated activities
  await Activity.deleteMany({ leadId: req.params.id })

  res.status(200).json({
    success: true,
    message: 'Lead deleted successfully'
  })
})

// @desc    Get lead statistics
// @route   GET /api/leads/stats
// @access  Private
export const getLeadStats = asyncHandler(async (req, res, next) => {
  const stats = await Lead.getLeadsByStatus()
  const sourceStats = await Lead.getLeadsBySource()
  
  const totalLeads = await Lead.countDocuments()
  const newLeads = await Lead.countDocuments({ status: 'new' })
  const qualifiedLeads = await Lead.countDocuments({ status: 'qualified' })
  const wonLeads = await Lead.countDocuments({ status: 'closed-won' })

  // Calculate conversion rate
  const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(2) : 0

  // Get recent leads
  const recentLeads = await Lead.find()
    .populate('assignedTo', 'name email')
    .sort('-createdAt')
    .limit(10)

  res.status(200).json({
    success: true,
    data: {
      overview: {
        totalLeads,
        newLeads,
        qualifiedLeads,
        wonLeads,
        conversionRate: parseFloat(conversionRate)
      },
      statusBreakdown: stats,
      sourceBreakdown: sourceStats,
      recentLeads
    }
  })
})

// @desc    Bulk update leads
// @route   PUT /api/leads/bulk-update
// @access  Private
export const bulkUpdateLeads = asyncHandler(async (req, res, next) => {
  const { leadIds, updateData } = req.body

  if (!leadIds || !Array.isArray(leadIds) || leadIds.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide an array of lead IDs'
    })
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide update data'
    })
  }

  // Update leads
  const result = await Lead.updateMany(
    { _id: { $in: leadIds } },
    updateData,
    { runValidators: true }
  )

  // Create activities for bulk update
  if (updateData.status) {
    const activities = leadIds.map(leadId => ({
      leadId,
      userId: req.user.id,
      type: 'status_change',
      title: 'Bulk Status Update',
      description: `Status updated to ${updateData.status}`,
      note: 'Bulk update operation'
    }))

    await Activity.insertMany(activities)
  }

  res.status(200).json({
    success: true,
    message: `Successfully updated ${result.modifiedCount} leads`,
    modifiedCount: result.modifiedCount
  })
})

// @desc    Assign lead to user
// @route   PUT /api/leads/:id/assign
// @access  Private (Manager/Admin only)
export const assignLead = asyncHandler(async (req, res, next) => {
  const { assignedTo } = req.body

  if (!assignedTo) {
    return res.status(400).json({
      success: false,
      message: 'Please provide user ID to assign lead to'
    })
  }

  // Check if assigned user exists
  const assignedUser = await User.findById(assignedTo)
  if (!assignedUser) {
    return res.status(404).json({
      success: false,
      message: 'User to assign lead to not found'
    })
  }

  const lead = await Lead.findByIdAndUpdate(
    req.params.id,
    { assignedTo },
    { new: true, runValidators: true }
  ).populate('assignedTo', 'name email role')

  if (!lead) {
    return res.status(404).json({
      success: false,
      message: 'Lead not found'
    })
  }

  // Create activity for assignment
  await Activity.create({
    leadId: lead._id,
    userId: req.user.id,
    type: 'system',
    title: 'Lead Reassigned',
    description: `Lead assigned to ${assignedUser.name}`,
    note: 'Lead reassignment'
  })

  res.status(200).json({
    success: true,
    message: 'Lead assigned successfully',
    data: lead
  })
})
