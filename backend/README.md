# HSR Motors Backend

A complete REST API backend for HSR Motors Lead Management System built with Node.js, Express, MongoDB, and JWT authentication.

## 🚀 Features

- **JWT Authentication** - Secure login/logout with role-based access control
- **Lead Management** - Full CRUD operations for leads with advanced filtering
- **Activity Tracking** - Track all interactions and activities with leads
- **User Management** - User roles (Admin, Manager, Sales Rep) with permissions
- **Performance Analytics** - Track sales metrics and conversion rates
- **Data Validation** - Comprehensive input validation and error handling
- **Security** - Rate limiting, CORS, helmet security headers

## 📁 Project Structure

```
backend/
├── controllers/          # Route controllers
│   ├── authController.js
│   ├── leadController.js
│   ├── activityController.js
│   └── userController.js
├── middleware/           # Custom middleware
│   ├── auth.js          # JWT authentication
│   └── errorHandler.js  # Error handling
├── models/              # Mongoose models
│   ├── User.js
│   ├── Lead.js
│   └── Activity.js
├── routes/              # Express routes
│   ├── authRoutes.js
│   ├── leadRoutes.js
│   ├── activityRoutes.js
│   └── userRoutes.js
├── utils/               # Utility functions
│   └── sampleData.js
├── .env                 # Environment variables
├── server.js           # Server entry point
└── package.json
```

## 🛠️ Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Environment Setup**
```bash
# Copy .env file and update with your settings
cp .env.example .env
```

3. **Environment Variables**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hsr_motors_leads
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

4. **Start MongoDB**
```bash
# Make sure MongoDB is running on your system
mongod
```

5. **Run the Server**
```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh token

### Leads
- `GET /api/leads` - Get all leads (with filtering, sorting, pagination)
- `POST /api/leads` - Create new lead
- `GET /api/leads/:id` - Get single lead
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead (Admin/Manager only)
- `GET /api/leads/stats` - Get lead statistics
- `PUT /api/leads/bulk-update` - Bulk update leads
- `PUT /api/leads/:id/assign` - Assign lead to user

### Activities
- `GET /api/activities` - Get all activities
- `POST /api/activities` - Create new activity
- `GET /api/activities/:id` - Get single activity
- `PUT /api/activities/:id` - Update activity
- `DELETE /api/activities/:id` - Delete activity
- `GET /api/activities/lead/:leadId` - Get activities for specific lead
- `GET /api/activities/stats` - Get activity statistics
- `POST /api/activities/:id/follow-up` - Create follow-up activity

### Users
- `GET /api/users` - Get all users (Admin/Manager only)
- `POST /api/users` - Create user (Admin only)
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)
- `GET /api/users/sales-team` - Get sales team members
- `GET /api/users/:id/stats` - Get user performance stats
- `PUT /api/users/:id/activate` - Activate user
- `PUT /api/users/:id/deactivate` - Deactivate user

## 🔐 User Roles

### Admin
- Full access to all features
- User management (create, update, delete users)
- Can access all leads and activities
- System configuration

### Manager
- Lead management oversight
- Can reassign leads
- Access to team performance metrics
- User activation/deactivation

### Sales Rep
- Manage assigned leads
- Create and update activities
- View own performance metrics
- Update own profile

## 📊 Data Models

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: ['admin', 'manager', 'sales_rep'],
  department: ['sales', 'marketing', 'management'],
  phone: String,
  avatar: String,
  isActive: Boolean,
  metrics: {
    totalLeads: Number,
    convertedLeads: Number,
    revenue: Number
  }
}
```

### Lead
```javascript
{
  name: String,
  email: String,
  phone: String,
  company: String,
  source: String,
  status: String,
  priority: String,
  interest: String,
  budget: { min: Number, max: Number, range: String },
  location: { address, city, state, zipCode, country },
  assignedTo: ObjectId (User),
  notes: String,
  tags: [String],
  estimatedValue: Number,
  score: Number,
  customFields: Map
}
```

### Activity
```javascript
{
  leadId: ObjectId (Lead),
  userId: ObjectId (User),
  type: String,
  title: String,
  description: String,
  note: String,
  outcome: String,
  duration: Number,
  scheduledAt: Date,
  completedAt: Date,
  isCompleted: Boolean,
  priority: String,
  callDetails: Object,
  emailDetails: Object,
  meetingDetails: Object
}
```

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcryptjs for secure password storage
- **Rate Limiting** - Prevent API abuse
- **Input Validation** - Comprehensive validation using express-validator
- **CORS Configuration** - Cross-origin resource sharing setup
- **Helmet** - Security headers
- **Role-based Access Control** - Different permissions for different roles

## 📈 Sample Data

The server automatically creates sample data on first run:

### Default Admin User
- **Email:** admin@hsrmotors.com
- **Password:** Admin123!

### Sample Sales Team
- Sarah Johnson (Manager) - sarah.johnson@hsrmotors.com / Sarah123!
- Mike Wilson (Sales Rep) - mike.wilson@hsrmotors.com / Mike123!
- Jennifer Lee (Sales Rep) - jennifer.lee@hsrmotors.com / Jennifer123!

## 🛡️ Error Handling

Comprehensive error handling with:
- Validation errors
- Authentication errors
- Authorization errors
- Database errors
- 404 Not Found errors
- 500 Internal Server errors

## 📱 Integration with Frontend

This backend is designed to work with the HSR Motors React frontend:
- CORS configured for frontend URL
- RESTful API design
- Consistent response format
- Comprehensive error messages

## 🚀 Deployment

For production deployment:

1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure MongoDB Atlas or production database
4. Set up proper CORS origins
5. Enable HTTPS
6. Configure rate limiting appropriately

## 📞 Support

For support and questions, contact the development team or refer to the API documentation.
