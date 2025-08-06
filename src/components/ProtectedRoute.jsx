import React from 'react';
import { useAuth } from '../context/AuthContext';
import Login from '../pages/Login';

const ProtectedRoute = ({ children, requiredRoles = [], requiredPermissions = [] }) => {
  const { isAuthenticated, hasAnyRole, hasPermission, login } = useAuth();

  // If not authenticated, show login page
  if (!isAuthenticated()) {
    return <Login onLogin={login} />;
  }

  // If specific roles are required, check them
  if (requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
    return (
      <div className="access-denied">
        <div className="access-denied-content">
          <h2>Access Denied</h2>
          <p>You don't have permission to access this page.</p>
          <p>Required roles: {requiredRoles.join(', ')}</p>
        </div>
      </div>
    );
  }

  // If specific permissions are required, check them
  if (requiredPermissions.length > 0) {
    const hasRequiredPermissions = requiredPermissions.every(permission => 
      hasPermission(permission)
    );
    
    if (!hasRequiredPermissions) {
      return (
        <div className="access-denied">
          <div className="access-denied-content">
            <h2>Access Denied</h2>
            <p>You don't have permission to access this page.</p>
            <p>Required permissions: {requiredPermissions.join(', ')}</p>
          </div>
        </div>
      );
    }
  }

  // If all checks pass, render the protected content
  return children;
};

export default ProtectedRoute;
