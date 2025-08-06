import mongoose from 'mongoose'

const activitySchema = new mongoose.Schema({
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: [true, 'Lead ID is required']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  type: {
    type: String,
    required: [true, 'Activity type is required'],
    enum: [
      'call',
      'email',
      'meeting',
      'note',
      'status_change',
      'task',
      'follow_up',
      'demo',
      'proposal',
      'contract',
      'payment',
      'system'
    ]
  },
  title: {
    type: String,
    required: [true, 'Activity title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  note: {
    type: String,
    trim: true,
    maxlength: [500, 'Note cannot exceed 500 characters']
  },
  outcome: {
    type: String,
    enum: ['positive', 'negative', 'neutral', 'follow_up_required'],
    default: 'neutral'
  },
  duration: {
    type: Number, // Duration in minutes
    default: null
  },
  scheduledAt: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  },
  isCompleted: {
    type: Boolean,
    default: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  // For follow-up activities
  parentActivity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Activity',
    default: null
  },
  // For call activities
  callDetails: {
    phoneNumber: String,
    callDirection: {
      type: String,
      enum: ['inbound', 'outbound']
    },
    callStatus: {
      type: String,
      enum: ['connected', 'voicemail', 'busy', 'no_answer']
    }
  },
  // For email activities
  emailDetails: {
    subject: String,
    emailType: {
      type: String,
      enum: ['initial', 'follow_up', 'proposal', 'contract', 'other']
    },
    opened: {
      type: Boolean,
      default: false
    },
    clicked: {
      type: Boolean,
      default: false
    }
  },
  // For meeting activities
  meetingDetails: {
    location: String,
    meetingType: {
      type: String,
      enum: ['in_person', 'video_call', 'phone_call']
    },
    attendees: [String],
    agenda: String
  },
  // File attachments
  attachments: [{
    filename: String,
    url: String,
    size: Number,
    mimeType: String
  }],
  // Tags for categorization
  tags: [{
    type: String,
    trim: true
  }],
  // Custom fields
  customFields: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: new Map()
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes for better performance
activitySchema.index({ leadId: 1, createdAt: -1 })
activitySchema.index({ userId: 1 })
activitySchema.index({ type: 1 })
activitySchema.index({ isCompleted: 1 })
activitySchema.index({ scheduledAt: 1 })

// Virtual for formatted duration
activitySchema.virtual('formattedDuration').get(function() {
  if (!this.duration) return null
  
  const hours = Math.floor(this.duration / 60)
  const minutes = this.duration % 60
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
})

// Virtual for time since activity
activitySchema.virtual('timeSinceActivity').get(function() {
  const diffTime = Math.abs(new Date() - this.createdAt)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 1) return '1 day ago'
  if (diffDays < 30) return `${diffDays} days ago`
  
  const diffMonths = Math.floor(diffDays / 30)
  if (diffMonths === 1) return '1 month ago'
  if (diffMonths < 12) return `${diffMonths} months ago`
  
  const diffYears = Math.floor(diffMonths / 12)
  return diffYears === 1 ? '1 year ago' : `${diffYears} years ago`
})

// Pre-save middleware
activitySchema.pre('save', function(next) {
  // Set completedAt if marking as completed
  if (this.isCompleted && !this.completedAt) {
    this.completedAt = new Date()
  }
  
  // Clear completedAt if marking as incomplete
  if (!this.isCompleted && this.completedAt) {
    this.completedAt = null
  }
  
  next()
})

// Static method to get activity summary for a lead
activitySchema.statics.getLeadActivitySummary = function(leadId) {
  return this.aggregate([
    { $match: { leadId: new mongoose.Types.ObjectId(leadId) } },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        lastActivity: { $max: '$createdAt' }
      }
    }
  ])
}

// Static method to get user activity stats
activitySchema.statics.getUserActivityStats = function(userId, startDate, endDate) {
  const matchConditions = { userId: new mongoose.Types.ObjectId(userId) }
  
  if (startDate && endDate) {
    matchConditions.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  }
  
  return this.aggregate([
    { $match: matchConditions },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        totalDuration: { $sum: '$duration' }
      }
    }
  ])
}

// Method to create follow-up activity
activitySchema.methods.createFollowUp = function(followUpData) {
  const FollowUp = this.constructor
  
  return FollowUp.create({
    ...followUpData,
    leadId: this.leadId,
    userId: this.userId,
    parentActivity: this._id,
    type: 'follow_up'
  })
}

const Activity = mongoose.model('Activity', activitySchema)

export default Activity
