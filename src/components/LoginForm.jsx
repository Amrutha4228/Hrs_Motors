import React, { useState } from 'react';
import './LoginForm.css';

const LoginForm = ({ userType, onLogin, onSwitchType }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Demo credentials for different user types
  const demoCredentials = {
    customer: { email: 'customer@hsrmotors.com', password: 'customer123' },
    manager: { email: 'manager@hsrmotors.com', password: 'manager123' },
    salesrep: { email: 'salesrep@hsrmotors.com', password: 'salesrep123' }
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
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // For demo purposes, check against demo credentials
      const demo = demoCredentials[userType];
      if (formData.email === demo.email && formData.password === demo.password) {
        onLogin({
          user: {
            id: Math.random().toString(36).substr(2, 9),
            email: formData.email,
            role: userType,
            name: getUserDisplayName(userType),
            avatar: getAvatarForUserType(userType)
          },
          token: `jwt_token_${userType}_${Date.now()}`
        });
      } else {
        setErrors({ general: 'Invalid email or password. Try demo credentials.' });
      }
    } catch (error) {
      setErrors({ general: 'Login failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const getUserDisplayName = (type) => {
    const names = {
      customer: 'John Customer',
      manager: 'Sarah Manager',
      salesrep: 'Mike Sales Rep'
    };
    return names[type] || 'User';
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
        title: 'Customer Portal',
        subtitle: 'Access your vehicle inquiries and service requests',
        color: '#2563eb',
        icon: '🚗'
      },
      manager: {
        title: 'Manager Dashboard',
        subtitle: 'Manage teams, reports, and business operations',
        color: '#dc2626',
        icon: '📊'
      },
      salesrep: {
        title: 'Sales Representative',
        subtitle: 'Manage leads, customers, and sales activities',
        color: '#059669',
        icon: '💼'
      }
    };
    return configs[userType] || configs.customer;
  };

  const config = getUserTypeConfig();

  const fillDemoCredentials = () => {
    const demo = demoCredentials[userType];
    setFormData(prev => ({
      ...prev,
      email: demo.email,
      password: demo.password
    }));
    setErrors({});
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header" style={{ borderTopColor: config.color }}>
          <div className="user-type-icon" style={{ backgroundColor: config.color }}>
            {config.icon}
          </div>
          <h1 className="login-title">{config.title}</h1>
          <p className="login-subtitle">{config.subtitle}</p>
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
            style={{ backgroundColor: config.color }}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Signing In...
              </>
            ) : (
              `Sign In as ${userType.charAt(0).toUpperCase() + userType.slice(1)}`
            )}
          </button>

          <button
            type="button"
            onClick={fillDemoCredentials}
            className="demo-button"
          >
            Use Demo Credentials
          </button>

          <div className="login-footer">
            <a href="#" className="forgot-password">
              Forgot your password?
            </a>
          </div>
        </form>

        <div className="user-type-switcher">
          <p>Switch user type:</p>
          <div className="user-type-buttons">
            {['customer', 'manager', 'salesrep'].map(type => (
              <button
                key={type}
                onClick={() => onSwitchType(type)}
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

export default LoginForm;
