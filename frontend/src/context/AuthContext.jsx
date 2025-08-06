import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing authentication on app load
  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('userData');

    if (savedToken && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setToken(savedToken);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (authData) => {
    console.log('\n🔑 AUTH CONTEXT: User login initiated');
    console.log('👤 User:', authData.user.name);
    console.log('📧 Email:', authData.user.email);
    console.log('🏷️ Role:', authData.user.role);
    console.log('🆔 User ID:', authData.user.id);
    
    setUser(authData.user);
    setToken(authData.token);
    localStorage.setItem('authToken', authData.token);
    localStorage.setItem('userData', JSON.stringify(authData.user));
    
    console.log('✅ AUTH CONTEXT: User data stored in localStorage');
    console.log('🎫 Token stored:', authData.token ? 'Yes' : 'No');
  };

  const logout = () => {
    console.log('\n🚪 AUTH CONTEXT: User logout initiated');
    console.log('👤 Logging out user:', user?.name || 'Unknown');
    
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    
    console.log('✅ AUTH CONTEXT: User data cleared from localStorage');
  };

  const isAuthenticated = () => {
    return !!(user && token);
  };

  const hasRole = (role) => {
    return user && user.role === role;
  };

  const hasAnyRole = (roles) => {
    return user && roles.includes(user.role);
  };

  // Get user permissions based on role
  const getPermissions = () => {
    if (!user) return [];

    const permissions = {
      customer: [
        'view_own_leads',
        'create_inquiry',
        'view_own_profile',
        'update_own_profile'
      ],
      salesrep: [
        'view_leads',
        'create_lead',
        'update_lead',
        'delete_own_lead',
        'view_customers',
        'create_activity',
        'view_activities',
        'view_own_profile',
        'update_own_profile'
      ],
      manager: [
        'view_all_leads',
        'create_lead',
        'update_any_lead',
        'delete_any_lead',
        'view_all_customers',
        'create_user',
        'update_user',
        'view_reports',
        'create_activity',
        'view_all_activities',
        'manage_team',
        'view_analytics',
        'export_data'
      ]
    };

    return permissions[user.role] || [];
  };

  const hasPermission = (permission) => {
    const userPermissions = getPermissions();
    return userPermissions.includes(permission);
  };

  const value = {
    user,
    token,
    isLoading,
    login,
    logout,
    isAuthenticated,
    hasRole,
    hasAnyRole,
    hasPermission,
    getPermissions
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
