import express from 'express'
import { body } from 'express-validator'
import {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser,
    deactivateUser,
    activateUser,
    getUserStats,
    getSalesTeam,
    updateUserMetrics
} from '../controllers/userController.js'
import { protect, authorize, authorizeOwnerOrAdmin } from '../middleware/auth.js'
import { handleValidationErrors } from '../middleware/errorHandler.js'

const router = express.Router()

const createUserValidation = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
    body('role')
        .isIn(['admin', 'manager', 'sales_rep'])
        .withMessage('Role must be admin, manager, or sales_rep'),
    body('department')
        .optional()
        .isIn(['sales', 'marketing', 'management'])
        .withMessage('Department must be sales, marketing, or management'),
    body('phone')
        .optional()
        .isMobilePhone()
        .withMessage('Please provide a valid phone number')
]

const updateUserValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),
    body('email')
        .optional()
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('role')
        .optional()
        .isIn(['admin', 'manager', 'sales_rep'])
        .withMessage('Role must be admin, manager, or sales_rep'),
    body('department')
        .optional()
        .isIn(['sales', 'marketing', 'management'])
        .withMessage('Department must be sales, marketing, or management'),
    body('phone')
        .optional()
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive must be a boolean value')
]

const updateMetricsValidation = [
    body('totalLeads')
        .optional()
        .isNumeric()
        .withMessage('Total leads must be a number'),
    body('convertedLeads')
        .optional()
        .isNumeric()
        .withMessage('Converted leads must be a number'),
    body('revenue')
        .optional()
        .isNumeric()
        .withMessage('Revenue must be a number')
]

// Apply protection to all routes
router.use(protect)

// Public routes (for authenticated users)
router.get('/sales-team', getSalesTeam)

// Routes requiring specific authorization
router.route('/')
    .get(authorize('admin', 'manager'), getUsers)
    .post(authorize('admin'), createUserValidation, handleValidationErrors, createUser)

router.get('/:id/stats', authorizeOwnerOrAdmin, getUserStats)

router.route('/:id')
    .get(authorizeOwnerOrAdmin, getUser)
    .put(authorizeOwnerOrAdmin, updateUserValidation, handleValidationErrors, updateUser)
    .delete(authorize('admin'), deleteUser)

router.put('/:id/deactivate',
    authorize('admin', 'manager'),
    deactivateUser
)

router.put('/:id/activate',
    authorize('admin', 'manager'),
    activateUser
)

router.put('/:id/metrics',
    authorize('admin', 'manager'),
    updateMetricsValidation,
    handleValidationErrors,
    updateUserMetrics
)

export default router
