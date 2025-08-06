import React, { useState } from 'react';
import LoginForm from '../components/LoginForm';

const Login = ({ onLogin }) => {
  const [currentUserType, setCurrentUserType] = useState('customer');

  const handleLogin = (authData) => {
    // Store authentication data in localStorage
    localStorage.setItem('authToken', authData.token);
    localStorage.setItem('userData', JSON.stringify(authData.user));
    
    // Call the parent onLogin function
    onLogin(authData);
  };

  const handleSwitchUserType = (userType) => {
    setCurrentUserType(userType);
  };

  return (
    <LoginForm
      userType={currentUserType}
      onLogin={handleLogin}
      onSwitchType={handleSwitchUserType}
    />
  );
};

export default Login;
