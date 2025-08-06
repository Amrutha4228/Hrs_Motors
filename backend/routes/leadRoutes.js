import express from 'express'
import { body } from 'express-validator'
import {
  getLeads,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  getLeadStats,
  bulkUpdateLeads,
  assignLead
} from '../controllers/leadController.js'
import { protect, authorize } from '../middleware/auth.js'
import { handleValidationErrors } from '../middleware/errorHandler.js'

const router = express.Router()

// Validation rules
const createLeadValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required'),
  body('source')
    .isIn(['Facebook', 'Twitter', 'Google Ads', 'Website', 'Referral', 'Trade Show', 'Cold Call', 'LinkedIn', 'Email Campaign'])
    .withMessage('Please provide a valid lead source'),
  body('interest')
    .isIn(['Sedan', 'SUV', 'Truck', 'Convertible', 'Hybrid', 'Electric', 'Coupe', 'Hatchback', 'Van', 'Motorcycle'])
    .withMessage('Please provide a valid vehicle interest'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be low, medium, high, or urgent'),
  body('status')
    .optional()
    .isIn(['new', 'contacted', 'qualified', 'proposal-sent', 'negotiating', 'closed-won', 'closed-lost', 'not-interested'])
    .withMessage('Please provide a valid status'),
  body('budget.min')
    .optional()
    .isNumeric()
    .withMessage('Budget minimum must be a number'),
  body('budget.max')
    .optional()
    .isNumeric()
    .withMessage('Budget maximum must be a number'),
  body('estimatedValue')
    .optional()
    .isNumeric()
    .withMessage('Estimated value must be a number'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters')
]

const updateLeadValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('phone')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Phone number cannot be empty'),
  body('source')
    .optional()
    .isIn(['Facebook', 'Twitter', 'Google Ads', 'Website', 'Referral', 'Trade Show', 'Cold Call', 'LinkedIn', 'Email Campaign'])
    .withMessage('Please provide a valid lead source'),
  body('interest')
    .optional()
    .isIn(['Sedan', 'SUV', 'Truck', 'Convertible', 'Hybrid', 'Electric', 'Coupe', 'Hatchback', 'Van', 'Motorcycle'])
    .withMessage('Please provide a valid vehicle interest'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be low, medium, high, or urgent'),
  body('status')
    .optional()
    .isIn(['new', 'contacted', 'qualified', 'proposal-sent', 'negotiating', 'closed-won', 'closed-lost', 'not-interested'])
    .withMessage('Please provide a valid status'),
  body('budget.min')
    .optional()
    .isNumeric()
    .withMessage('Budget minimum must be a number'),
  body('budget.max')
    .optional()
    .isNumeric()
    .withMessage('Budget maximum must be a number'),
  body('estimatedValue')
    .optional()
    .isNumeric()
    .withMessage('Estimated value must be a number'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters')
]

const bulkUpdateValidation = [
  body('leadIds')
    .isArray({ min: 1 })
    .withMessage('Please provide an array of lead IDs'),
  body('leadIds.*')
    .isMongoId()
    .withMessage('Please provide valid lead IDs'),
  body('updateData')
    .isObject()
    .withMessage('Please provide update data'),
  body('updateData.status')
    .optional()
    .isIn(['new', 'contacted', 'qualified', 'proposal-sent', 'negotiating', 'closed-won', 'closed-lost', 'not-interested'])
    .withMessage('Please provide a valid status'),
  body('updateData.priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be low, medium, high, or urgent')
]

const assignLeadValidation = [
  body('assignedTo')
    .isMongoId()
    .withMessage('Please provide a valid user ID')
]

// Apply protection to all routes
router.use(protect)

// Routes
router.route('/')
  .get(getLeads)
  .post(createLeadValidation, handleValidationErrors, createLead)

router.get('/stats', getLeadStats)

router.put('/bulk-update', 
  authorize('admin', 'manager'), 
  bulkUpdateValidation, 
  handleValidationErrors, 
  bulkUpdateLeads
)

router.route('/:id')
  .get(getLead)
  .put(updateLeadValidation, handleValidationErrors, updateLead)
  .delete(authorize('admin', 'manager'), deleteLead)

router.put('/:id/assign', 
  authorize('admin', 'manager'), 
  assignLeadValidation, 
  handleValidationErrors, 
  assignLead
)

export default router
