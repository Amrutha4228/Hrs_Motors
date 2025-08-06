import mongoose from 'mongoose'

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Lead name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  company: {
    type: String,
    trim: true,
    default: null
  },
  source: {
    type: String,
    required: [true, 'Lead source is required'],
    enum: ['Facebook', 'Twitter', 'Google Ads', 'Website', 'Referral', 'Trade Show', 'Cold Call', 'LinkedIn', 'Email Campaign']
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'qualified', 'proposal-sent', 'negotiating', 'closed-won', 'closed-lost', 'not-interested'],
    default: 'new'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  interest: {
    type: String,
    required: [true, 'Vehicle interest is required'],
    enum: ['Sedan', 'SUV', 'Truck', 'Convertible', 'Hybrid', 'Electric', 'Coupe', 'Hatchback', 'Van', 'Motorcycle']
  },
  budget: {
    min: {
      type: Number,
      default: 0
    },
    max: {
      type: Number,
      default: 0
    },
    range: {
      type: String,
      trim: true
    }
  },
  location: {
    address: {
      type: String,
      trim: true
    },
    city: {
      type: String,
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    zipCode: {
      type: String,
      trim: true
    },
    country: {
      type: String,
      trim: true,
      default: 'United States'
    }
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Lead must be assigned to a user']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  tags: [{
    type: String,
    trim: true
  }],
  lastContact: {
    type: Date,
    default: null
  },
  nextFollowUp: {
    type: Date,
    default: null
  },
  estimatedValue: {
    type: Number,
    default: 0
  },
  // Lead scoring
  score: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  // Marketing data
  utmSource: {
    type: String,
    trim: true
  },
  utmMedium: {
    type: String,
    trim: true
  },
  utmCampaign: {
    type: String,
    trim: true
  },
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
leadSchema.index({ email: 1 })
leadSchema.index({ assignedTo: 1 })
leadSchema.index({ status: 1 })
leadSchema.index({ source: 1 })
leadSchema.index({ createdAt: -1 })
leadSchema.index({ score: -1 })

// Virtual for full location
leadSchema.virtual('fullLocation').get(function() {
  const parts = [
    this.location?.address,
    this.location?.city,
    this.location?.state,
    this.location?.zipCode
  ].filter(Boolean)
  
  return parts.length > 0 ? parts.join(', ') : null
})

// Virtual for days since creation
leadSchema.virtual('daysSinceCreation').get(function() {
  const diffTime = Math.abs(new Date() - this.createdAt)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
})

// Virtual for days since last contact
leadSchema.virtual('daysSinceLastContact').get(function() {
  if (!this.lastContact) return null
  const diffTime = Math.abs(new Date() - this.lastContact)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
})

// Pre-save middleware to update score
leadSchema.pre('save', function(next) {
  // Simple lead scoring algorithm
  let score = 0
  
  // Priority scoring
  switch (this.priority) {
    case 'urgent': score += 40; break
    case 'high': score += 30; break
    case 'medium': score += 20; break
    case 'low': score += 10; break
  }
  
  // Source scoring
  const sourceScores = {
    'Referral': 25,
    'Website': 20,
    'Google Ads': 15,
    'LinkedIn': 15,
    'Email Campaign': 10,
    'Facebook': 10,
    'Twitter': 8,
    'Trade Show': 12,
    'Cold Call': 5
  }
  score += sourceScores[this.source] || 0
  
  // Budget scoring
  if (this.budget?.max > 50000) score += 20
  else if (this.budget?.max > 30000) score += 15
  else if (this.budget?.max > 20000) score += 10
  else score += 5
  
  // Recent activity bonus
  if (this.lastContact && this.daysSinceLastContact <= 3) score += 15
  
  this.score = Math.min(score, 100) // Cap at 100
  next()
})

// Static method to get leads by status
leadSchema.statics.getLeadsByStatus = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$estimatedValue' }
      }
    }
  ])
}

// Static method to get leads by source
leadSchema.statics.getLeadsBySource = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$source',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } }
  ])
}

// Method to update last contact
leadSchema.methods.updateLastContact = function() {
  this.lastContact = new Date()
  return this.save()
}

const Lead = mongoose.model('Lead', leadSchema)

export default Lead
