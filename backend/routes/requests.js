import express from 'express';
import {
  createRequest,
  getCustomerRequests,
  getSalesRequests,
  updateRequestStatus,
  respondToRequest,
  addFollowUp,
  getRequestStats
} from '../controllers/requestController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Customer routes
router.post('/', protect, createRequest);
router.get('/my-requests', protect, getCustomerRequests);

// Sales rep/Manager routes
router.get('/sales', protect, getSalesRequests);
router.get('/stats', protect, getRequestStats);
router.put('/:requestId/status', protect, updateRequestStatus);
router.post('/:requestId/respond', protect, respondToRequest);
router.post('/:requestId/follow-up', protect, addFollowUp);

export default router;
