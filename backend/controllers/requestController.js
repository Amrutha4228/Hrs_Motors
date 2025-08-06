import CustomerRequest from '../models/CustomerRequest.js';
import User from '../models/User.js';

// Create a new customer request
const createRequest = async (req, res) => {
  try {
    const {
      carModel,
      carBrand,
      carId,
      requestType,
      message,
      priority,
      carDetails
    } = req.body;

    // Get customer information from authenticated user
    const customer = await User.findById(req.user.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    // Auto-assign to a sales rep (in real app, this would be based on availability/territory)
    const salesReps = await User.find({ role: 'salesrep' }).limit(5);
    const assignedSalesRep = salesReps[Math.floor(Math.random() * salesReps.length)];

    // Get customer history for metadata
    const previousRequests = await CustomerRequest.find({ customerId: req.user.id });
    const customerHistory = {
      previousPurchases: customer.purchaseHistory?.length || 0,
      totalSpent: customer.totalSpent || 0,
      lastContact: previousRequests.length > 0 ? previousRequests[0].createdAt : null,
      leadSource: customer.leadSource || 'Website'
    };

    const newRequest = new CustomerRequest({
      customerId: req.user.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      carModel,
      carBrand,
      carId,
      requestType,
      message,
      priority: priority || 'medium',
      assignedSalesRep: assignedSalesRep?._id,
      assignedSalesRepName: assignedSalesRep?.name,
      metadata: {
        customerHistory,
        carDetails
      }
    });

    const savedRequest = await newRequest.save();

    // Populate the response with sales rep details
    await savedRequest.populate('assignedSalesRep', 'name email phone');

    res.status(201).json({
      message: 'Request created successfully',
      request: savedRequest
    });
  } catch (error) {
    console.error('Error creating request:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get customer's requests
const getCustomerRequests = async (req, res) => {
  try {
    const requests = await CustomerRequest.find({ customerId: req.user.id })
      .populate('assignedSalesRep', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error('Error fetching customer requests:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get requests for sales rep
const getSalesRequests = async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    
    let query = {};
    
    // If user is sales rep, show only their assigned requests
    // If user is manager, show all requests
    if (req.user.role === 'salesrep') {
      query.assignedSalesRep = req.user.id;
    }

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    // Filter by priority
    if (priority && priority !== 'all') {
      query.priority = priority;
    }

    let requests = await CustomerRequest.find(query)
      .populate('customerId', 'name email phone purchaseHistory totalSpent')
      .populate('assignedSalesRep', 'name email phone')
      .sort({ createdAt: -1 });

    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      requests = requests.filter(request => 
        request.customerName.toLowerCase().includes(searchLower) ||
        request.carModel.toLowerCase().includes(searchLower) ||
        request.message.toLowerCase().includes(searchLower)
      );
    }

    res.json(requests);
  } catch (error) {
    console.error('Error fetching sales requests:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update request status
const updateRequestStatus = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;

    const request = await CustomerRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user has permission to update this request
    if (req.user.role === 'salesrep' && request.assignedSalesRep.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this request' });
    }

    request.status = status;
    await request.save();

    res.json({ message: 'Status updated successfully', request });
  } catch (error) {
    console.error('Error updating request status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Respond to customer request
const respondToRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { message } = req.body;

    const request = await CustomerRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user has permission to respond to this request
    if (req.user.role === 'salesrep' && request.assignedSalesRep.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to respond to this request' });
    }

    request.response = {
      message,
      respondedAt: new Date(),
      respondedBy: req.user.id
    };
    request.status = 'responded';

    await request.save();
    await request.populate('assignedSalesRep', 'name email phone');

    res.json({ message: 'Response sent successfully', request });
  } catch (error) {
    console.error('Error responding to request:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add follow-up message
const addFollowUp = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { message } = req.body;

    const request = await CustomerRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user has permission to add follow-up
    const isCustomer = request.customerId.toString() === req.user.id;
    const isSalesRep = req.user.role === 'salesrep' && request.assignedSalesRep.toString() === req.user.id;
    const isManager = req.user.role === 'manager';

    if (!isCustomer && !isSalesRep && !isManager) {
      return res.status(403).json({ message: 'Not authorized to add follow-up to this request' });
    }

    const followUp = {
      message,
      sentAt: new Date(),
      sentBy: req.user.id,
      senderType: isCustomer ? 'customer' : 'salesrep'
    };

    request.followUps.push(followUp);
    await request.save();

    res.json({ message: 'Follow-up added successfully', request });
  } catch (error) {
    console.error('Error adding follow-up:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get request statistics
const getRequestStats = async (req, res) => {
  try {
    let query = {};
    
    // If user is sales rep, show only their stats
    if (req.user.role === 'salesrep') {
      query.assignedSalesRep = req.user.id;
    }

    const stats = await CustomerRequest.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalRequests = await CustomerRequest.countDocuments(query);
    const todayRequests = await CustomerRequest.countDocuments({
      ...query,
      createdAt: { $gte: new Date().setHours(0, 0, 0, 0) }
    });

    const formattedStats = {
      total: totalRequests,
      today: todayRequests,
      byStatus: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    };

    res.json(formattedStats);
  } catch (error) {
    console.error('Error fetching request stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export {
  createRequest,
  getCustomerRequests,
  getSalesRequests,
  updateRequestStatus,
  respondToRequest,
  addFollowUp,
  getRequestStats
};
