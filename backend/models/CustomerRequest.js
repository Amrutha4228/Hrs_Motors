import mongoose from 'mongoose';

const customerRequestSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  customerEmail: {
    type: String,
    required: true
  },
  customerPhone: {
    type: String
  },
  carModel: {
    type: String,
    required: true
  },
  carBrand: {
    type: String,
    required: true
  },
  carId: {
    type: String
  },
  requestType: {
    type: String,
    enum: ['information', 'pricing', 'test-drive', 'trade-in', 'availability', 'customization'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'responded', 'closed'],
    default: 'pending'
  },
  assignedSalesRep: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedSalesRepName: {
    type: String
  },
  response: {
    message: String,
    respondedAt: Date,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  followUps: [{
    message: String,
    sentAt: Date,
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    senderType: {
      type: String,
      enum: ['customer', 'salesrep']
    }
  }],
  metadata: {
    customerHistory: {
      previousPurchases: { type: Number, default: 0 },
      totalSpent: { type: Number, default: 0 },
      lastContact: Date,
      leadSource: String
    },
    carDetails: {
      price: Number,
      year: Number,
      color: String,
      variant: String
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
customerRequestSchema.index({ customerId: 1, status: 1 });
customerRequestSchema.index({ assignedSalesRep: 1, status: 1 });
customerRequestSchema.index({ createdAt: -1 });

export default mongoose.model('CustomerRequest', customerRequestSchema);
