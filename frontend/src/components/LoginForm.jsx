import React, { useState } from 'react';
import { authAPI } from '../services/authAPI';
import './LoginForm.css';

const LoginForm = ({ onLogin, onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Demo credentials for different user types (for reference)
  const demoCredentials = {
    customer: { email: 'customer@hsrmotors.com', password: 'Customer123!' },
    manager: { email: 'manager@hsrmotors.com', password: 'Sarah123!' },
    salesrep: { email: 'salesrep@hsrmotors.com', password: 'Mike123!' }
  };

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
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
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
      console.log('\n🔐 FRONTEND: Starting login process');
      console.log('📧 Email:', formData.email);
      
      // Call real backend API
      const response = await authAPI.login(formData.email, formData.password);
      
      console.log('🎉 FRONTEND: Login API call successful');
      console.log('📦 Response:', response);
      
      // Success - call the onLogin callback with normalized role
      const loginData = {
        user: {
          ...response.user,
          role: response.user.role === 'sales_rep' ? 'salesrep' : response.user.role // Normalize the role for frontend
        },
        token: response.token
      };
      
      console.log('✅ FRONTEND: Calling onLogin callback');
      console.log('👤 User Data:', loginData.user);
      
      onLogin(loginData);
      
    } catch (error) {
      console.error('Login error:', error);
      setErrors({ 
        general: error.message || 'Login failed. Please check your credentials and try again.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleDisplayName = (role) => {
    const names = {
      customer: 'Customer',
      manager: 'Manager',
      salesrep: 'Sales Representative',
      sales_rep: 'Sales Representative',
      admin: 'Administrator'
    };
    return names[role] || role;
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header" style={{ borderTopColor: '#2563eb' }}>
          <div className="user-type-icon" style={{ backgroundColor: '#2563eb' }}>
            🚗
          </div>
          <h1 className="login-title">HSR Motors</h1>
          <p className="login-subtitle">Welcome back! Please sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {errors.general && (
            <div className="error-message general-error">
              {errors.general}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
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

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            {errors.password && (
              <span className="error-message">{errors.password}</span>
            )}
          </div>

          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleInputChange}
                className="checkbox-input"
              />
              <span className="checkbox-custom"></span>
              Remember me for 30 days
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="login-button"
            style={{ backgroundColor: '#2563eb' }}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </button>

          <div className="demo-credentials">
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>
              Demo Accounts:
            </p>
            <div style={{ fontSize: '13px', color: '#64748b' }}>
              <div>👤 Customer: customer@hsrmotors.com / Customer123!</div>
              <div>🤝 Sales Rep: salesrep@hsrmotors.com / Mike123!</div>
              <div>👔 Manager: manager@hsrmotors.com / Sarah123!</div>
            </div>
          </div>

          <div className="login-footer">
            <a href="#" className="forgot-password">
              Forgot your password?
            </a>
            
            {/* Enhanced Create Account Section */}
            <div style={{
              marginTop: '24px',
              padding: '16px',
              background: 'linear-gradient(135deg, #f8fafc, #e2e8f0)',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <p style={{ 
                margin: '0 0 12px 0', 
                fontSize: '14px', 
                color: '#475569',
                fontWeight: '500'
              }}>
                New to HSR Motors?
              </p>
              <button
                type="button"
                onClick={onSwitchToRegister}
                className="create-account-button"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)'
                }}
                onMouseOver={(e) => {
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 8px rgba(16, 185, 129, 0.3)';
                }}
                onMouseOut={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 2px 4px rgba(16, 185, 129, 0.2)';
                }}
              >
                🚀 Create New Account
              </button>
              <p style={{ 
                margin: '8px 0 0 0', 
                fontSize: '12px', 
                color: '#64748b'
              }}>
                Join as Customer, Sales Rep, or Manager
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
