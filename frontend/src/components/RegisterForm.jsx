import React, { useState } from 'react';
import { authAPI } from '../services/authAPI';
import './RegisterForm.css';

const RegisterForm = ({ onRegister, onSwitchToLogin }) => {
  const [userType, setUserType] = useState('customer'); // Default to customer
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    company: '',
    position: '',
    department: '',
    agreeToTerms: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and number';
    }
    
    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    // Role-specific validations
    if (userType === 'manager' || userType === 'salesrep') {
      if (!formData.company.trim()) {
        newErrors.company = 'Company name is required';
      }
      if (!formData.position.trim()) {
        newErrors.position = 'Position is required';
      }
      if (userType === 'manager' && !formData.department.trim()) {
        newErrors.department = 'Department is required for managers';
      }
    }
    
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      console.log('\n📝 FRONTEND: Starting registration process');
      
      // Prepare user data for backend
      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: userType === 'salesrep' ? 'sales_rep' : userType, // Map to backend role
        department: formData.department || 'sales'
      };

      console.log('📦 FRONTEND: User data prepared:', userData);

      // Call real backend API
      const response = await authAPI.register(userData);
      
      console.log('🎉 FRONTEND: Registration API call successful');
      console.log('📦 Response:', response);
      
      // Success - call the onRegister callback with normalized role
      const registrationData = {
        user: {
          ...response.user,
          role: response.user.role === 'sales_rep' ? 'salesrep' : response.user.role // Normalize for frontend
        },
        token: response.token
      };
      
      console.log('✅ FRONTEND: Calling onRegister callback');
      console.log('👤 User Data:', registrationData.user);
      
      onRegister(registrationData);
      
    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ 
        general: error.message || 'Registration failed. Please try again.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getAvatarForUserType = (type) => {
    const avatars = {
      customer: '👤',
      manager: '👔',
      salesrep: '🤝'
    };
    return avatars[type] || '👤';
  };

  const getUserTypeConfig = () => {
    const configs = {
      customer: {
        title: 'Customer Registration',
        subtitle: 'Join HSR Motors to track your vehicle inquiries',
        color: '#2563eb',
        icon: '🚗'
      },
      manager: {
        title: 'Manager Registration',
        subtitle: 'Access management tools and analytics',
        color: '#dc2626',
        icon: '📊'
      },
      salesrep: {
        title: 'Sales Representative Registration',
        subtitle: 'Join our sales team and manage leads',
        color: '#059669',
        icon: '💼'
      }
    };
    return configs[userType] || configs.customer;
  };

  const config = getUserTypeConfig();

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header" style={{ borderTopColor: config.color }}>
          <div className="user-type-icon" style={{ backgroundColor: config.color }}>
            {config.icon}
          </div>
          <h1 className="register-title">{config.title}</h1>
          <p className="register-subtitle">{config.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {errors.general && (
            <div className="error-message general-error">
              {errors.general}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                Full Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`form-input ${errors.name ? 'error' : ''}`}
                placeholder="Enter your full name"
                autoComplete="name"
              />
              {errors.name && (
                <span className="error-message">{errors.name}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="Enter your email address"
                autoComplete="email"
              />
              {errors.email && (
                <span className="error-message">{errors.email}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="phone" className="form-label">
                Phone Number *
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`form-input ${errors.phone ? 'error' : ''}`}
                placeholder="+1 (555) 123-4567"
                autoComplete="tel"
              />
              {errors.phone && (
                <span className="error-message">{errors.phone}</span>
              )}
            </div>
          </div>

          {/* Additional fields for Manager and Sales Rep */}
          {(userType === 'manager' || userType === 'salesrep') && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="company" className="form-label">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    id="company"
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                    className={`form-input ${errors.company ? 'error' : ''}`}
                    placeholder="HSR Motors"
                    autoComplete="organization"
                  />
                  {errors.company && (
                    <span className="error-message">{errors.company}</span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="position" className="form-label">
                    Position *
                  </label>
                  <input
                    type="text"
                    id="position"
                    name="position"
                    value={formData.position}
                    onChange={handleInputChange}
                    className={`form-input ${errors.position ? 'error' : ''}`}
                    placeholder={userType === 'manager' ? 'Sales Manager' : 'Sales Representative'}
                    autoComplete="organization-title"
                  />
                  {errors.position && (
                    <span className="error-message">{errors.position}</span>
                  )}
                </div>
              </div>

              {userType === 'manager' && (
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="department" className="form-label">
                      Department *
                    </label>
                    <select
                      id="department"
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      className={`form-input ${errors.department ? 'error' : ''}`}
                    >
                      <option value="">Select Department</option>
                      <option value="sales">Sales</option>
                      <option value="marketing">Marketing</option>
                      <option value="operations">Operations</option>
                      <option value="finance">Finance</option>
                      <option value="hr">Human Resources</option>
                    </select>
                    {errors.department && (
                      <span className="error-message">{errors.department}</span>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password *
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="Create a strong password"
                autoComplete="new-password"
              />
              {errors.password && (
                <span className="error-message">{errors.password}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password *
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                placeholder="Confirm your password"
                autoComplete="new-password"
              />
              {errors.confirmPassword && (
                <span className="error-message">{errors.confirmPassword}</span>
              )}
            </div>
          </div>

          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="agreeToTerms"
                checked={formData.agreeToTerms}
                onChange={handleInputChange}
                className="checkbox-input"
              />
              <span className="checkbox-custom"></span>
              I agree to the <a href="#" className="link">Terms of Service</a> and <a href="#" className="link">Privacy Policy</a>
            </label>
            {errors.agreeToTerms && (
              <span className="error-message">{errors.agreeToTerms}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="register-button"
            style={{ backgroundColor: config.color }}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Creating Account...
              </>
            ) : (
              `Create ${userType.charAt(0).toUpperCase() + userType.slice(1)} Account`
            )}
          </button>

          <div className="register-footer">
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="link-button"
              >
                Sign In
              </button>
            </p>
          </div>
        </form>

        <div className="user-type-switcher">
          <p>Register as different user type:</p>
          <div className="user-type-buttons">
            {['customer', 'manager', 'salesrep'].map(type => (
              <button
                key={type}
                onClick={() => setUserType(type)}
                className={`user-type-button ${userType === type ? 'active' : ''}`}
                style={userType === type ? { backgroundColor: config.color } : {}}
              >
                {type === 'salesrep' ? 'Sales Rep' : type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
