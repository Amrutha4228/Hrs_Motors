import express from 'express'
import { body } from 'express-validator'
import {
  getActivities,
  getActivity,
  getLeadActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  getActivityStats,
  createFollowUp
} from '../controllers/activityController.js'
import { protect, authorize } from '../middleware/auth.js'
import { handleValidationErrors } from '../middleware/errorHandler.js'

const router = express.Router()

// Validation rules
const createActivityValidation = [
  body('leadId')
    .isMongoId()
    .withMessage('Please provide a valid lead ID'),
  body('type')
    .isIn(['call', 'email', 'meeting', 'note', 'status_change', 'task', 'follow_up', 'demo', 'proposal', 'contract', 'payment', 'system'])
    .withMessage('Please provide a valid activity type'),
  body('title')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Title must be between 2 and 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('note')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Note cannot exceed 500 characters'),
  body('outcome')
    .optional()
    .isIn(['positive', 'negative', 'neutral', 'follow_up_required'])
    .withMessage('Outcome must be positive, negative, neutral, or follow_up_required'),
  body('duration')
    .optional()
    .isNumeric()
    .withMessage('Duration must be a number'),
  body('scheduledAt')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid scheduled date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('callDetails.phoneNumber')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  body('callDetails.callDirection')
    .optional()
    .isIn(['inbound', 'outbound'])
    .withMessage('Call direction must be inbound or outbound'),
  body('callDetails.callStatus')
    .optional()
    .isIn(['connected', 'voicemail', 'busy', 'no_answer'])
    .withMessage('Call status must be connected, voicemail, busy, or no_answer'),
  body('emailDetails.subject')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Email subject cannot exceed 200 characters'),
  body('emailDetails.emailType')
    .optional()
    .isIn(['initial', 'follow_up', 'proposal', 'contract', 'other'])
    .withMessage('Email type must be initial, follow_up, proposal, contract, or other'),
  body('meetingDetails.meetingType')
    .optional()
    .isIn(['in_person', 'video_call', 'phone_call'])
    .withMessage('Meeting type must be in_person, video_call, or phone_call')
]

const updateActivityValidation = [
  body('type')
    .optional()
    .isIn(['call', 'email', 'meeting', 'note', 'status_change', 'task', 'follow_up', 'demo', 'proposal', 'contract', 'payment', 'system'])
    .withMessage('Please provide a valid activity type'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Title must be between 2 and 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('note')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Note cannot exceed 500 characters'),
  body('outcome')
    .optional()
    .isIn(['positive', 'negative', 'neutral', 'follow_up_required'])
    .withMessage('Outcome must be positive, negative, neutral, or follow_up_required'),
  body('duration')
    .optional()
    .isNumeric()
    .withMessage('Duration must be a number'),
  body('scheduledAt')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid scheduled date'),
  body('completedAt')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid completion date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('isCompleted')
    .optional()
    .isBoolean()
    .withMessage('isCompleted must be a boolean value')
]

const followUpValidation = [
  body('title')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Title must be between 2 and 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('scheduledAt')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid scheduled date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high')
]

// Apply protection to all routes
router.use(protect)

// Routes
router.route('/')
  .get(getActivities)
  .post(createActivityValidation, handleValidationErrors, createActivity)

router.get('/stats', getActivityStats)

router.get('/lead/:leadId', getLeadActivities)

router.route('/:id')
  .get(getActivity)
  .put(updateActivityValidation, handleValidationErrors, updateActivity)
  .delete(deleteActivity)

router.post('/:id/follow-up', 
  followUpValidation, 
  handleValidationErrors, 
  createFollowUp
)

export default router
