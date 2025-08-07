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
            <div style={{
              background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '20px',
              marginTop: '24px',
              textAlign: 'center'
            }}>
              <p style={{ 
                fontSize: '14px', 
                color: '#64748b', 
                margin: '0 0 12px 0',
                fontWeight: '500'
              }}>
                Already have an account?
              </p>
              <button
                type="button"
                onClick={onSwitchToLogin}
                style={{
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)'
                }}
                onMouseOver={(e) => {
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(37, 99, 235, 0.4)';
                }}
                onMouseOut={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 14px rgba(37, 99, 235, 0.3)';
                }}
              >
                Sign In to Your Account
              </button>
              <p style={{ 
                fontSize: '12px', 
                color: '#94a3b8', 
                margin: '8px 0 0 0',
                lineHeight: '1.4'
              }}>
                Access your existing account and continue your journey
              </p>
            </div>
          </div>
        </form>

        <div className="user-type-switcher" style={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          padding: '24px 32px',
          borderTop: '1px solid #e2e8f0'
        }}>
          <p style={{
            fontSize: '15px',
            color: '#475569',
            margin: '0 0 16px',
            fontWeight: '600'
          }}>
            Choose Your Account Type
          </p>
          <p style={{
            fontSize: '13px',
            color: '#64748b',
            margin: '0 0 20px',
            lineHeight: '1.5'
          }}>
            Select the type of account that best matches your role and needs
          </p>
          <div className="user-type-buttons" style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            {[
              { 
                type: 'customer', 
                label: 'Customer', 
                description: 'Browse and purchase vehicles'
              },
              { 
                type: 'salesrep', 
                label: 'Sales Rep', 
                description: 'Manage sales and clients'
              },
              { 
                type: 'manager', 
                label: 'Manager', 
                description: 'Oversee operations and team'
              }
            ].map(({ type, label, description }) => (
              <div key={type} style={{ textAlign: 'center' }}>
                <button
                  onClick={() => setUserType(type)}
                  className={`user-type-button ${userType === type ? 'active' : ''}`}
                  style={{
                    padding: '10px 16px',
                    background: userType === type ? config.color : 'white',
                    color: userType === type ? 'white' : '#64748b',
                    border: `2px solid ${userType === type ? config.color : '#e5e7eb'}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    boxShadow: userType === type ? '0 4px 14px rgba(0, 0, 0, 0.15)' : 'none',
                    minWidth: '100px'
                  }}
                >
                  {label}
                </button>
                <p style={{
                  fontSize: '11px',
                  color: '#94a3b8',
                  margin: '6px 0 0 0',
                  lineHeight: '1.3'
                }}>
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
