import express from 'express'
import { body } from 'express-validator'
import {
  register,
  login,
  getMe,
  updateDetails,
  updatePassword,
  logout,
  refreshToken
} from '../controllers/authController.js'
import { protect } from '../middleware/auth.js'
import { handleValidationErrors } from '../middleware/errorHandler.js'

const router = express.Router()

// Validation rules
const registerValidation = [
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
    .optional()
    .isIn(['admin', 'manager', 'sales_rep', 'salesrep', 'customer'])
    .withMessage('Role must be admin, manager, sales_rep, salesrep, or customer'),
  body('department')
    .optional()
    .isIn(['sales', 'marketing', 'management'])
    .withMessage('Department must be sales, marketing, or management'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number')
]

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
]

const updateDetailsValidation = [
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
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  body('department')
    .optional()
    .isIn(['sales', 'marketing', 'management'])
    .withMessage('Department must be sales, marketing, or management')
]

const updatePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
]

// Public routes
router.post('/register', registerValidation, handleValidationErrors, register)
router.post('/login', loginValidation, handleValidationErrors, login)

// Protected routes
router.get('/me', protect, getMe)
router.put('/updatedetails', protect, updateDetailsValidation, handleValidationErrors, updateDetails)
router.put('/updatepassword', protect, updatePasswordValidation, handleValidationErrors, updatePassword)
router.post('/logout', protect, logout)
router.post('/refresh', protect, refreshToken)

export default router
