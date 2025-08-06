import React, { useState } from 'react';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';

const Login = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);

  const handleLogin = (authData) => {
    // Store authentication data in localStorage
    localStorage.setItem('authToken', authData.token);
    localStorage.setItem('userData', JSON.stringify(authData.user));
    
    // Call the parent onLogin function
    onLogin(authData);
  };

  const handleRegister = (authData) => {
    // Store registration data and auto-login
    localStorage.setItem('authToken', authData.token);
    localStorage.setItem('userData', JSON.stringify(authData.user));
    
    // Call the parent onLogin function to log them in immediately
    onLogin(authData);
  };

  const handleSwitchToLogin = () => {
    setIsRegistering(false);
  };

  const handleSwitchToRegister = () => {
    setIsRegistering(true);
  };

  if (isRegistering) {
    return (
      <RegisterForm
        onRegister={handleRegister}
        onSwitchToLogin={handleSwitchToLogin}
      />
    );
  }

  return (
    <LoginForm
      onLogin={handleLogin}
      onSwitchToRegister={handleSwitchToRegister}
    />
  );
};

export default Login;
