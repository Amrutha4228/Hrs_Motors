const API_URL = 'http://localhost:5000/api';

// Helper function to handle API responses
const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'An error occurred');
  }
  
  return data;
};

export const authAPI = {
  // Login user
  login: async (email, password) => {
    console.log('\n🌐 FRONTEND: Sending login request to backend');
    console.log('📧 Email:', email);
    console.log('🔗 API URL:', `${API_URL}/auth/login`);
    
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    
    const result = await handleResponse(response);
    
    if (result.success) {
      console.log('✅ FRONTEND: Login successful');
      console.log('👤 User:', result.user.name);
      console.log('🏷️ Role:', result.user.role);
      console.log('🎫 Token received:', result.token ? 'Yes' : 'No');
    }
    
    return result;
  },

  // Register user
  register: async (userData) => {
    console.log('\n🌐 FRONTEND: Sending registration request to backend');
    console.log('📧 Email:', userData.email);
    console.log('👤 Name:', userData.name);
    console.log('🏷️ Role:', userData.role);
    console.log('🔗 API URL:', `${API_URL}/auth/register`);
    
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    const result = await handleResponse(response);
    
    if (result.success) {
      console.log('✅ FRONTEND: Registration successful');
      console.log('👤 User:', result.user.name);
      console.log('🏷️ Role:', result.user.role);
      console.log('🎫 Token received:', result.token ? 'Yes' : 'No');
    }
    
    return result;
  },

  // Get current user
  getMe: async (token) => {
    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    return handleResponse(response);
  },

  // Update user details
  updateDetails: async (userData, token) => {
    const response = await fetch(`${API_URL}/auth/update-details`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    return handleResponse(response);
  },

  // Update password
  updatePassword: async (passwordData, token) => {
    const response = await fetch(`${API_URL}/auth/update-password`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(passwordData),
    });
    
    return handleResponse(response);
  },

  // Logout
  logout: async (token) => {
    const response = await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    return handleResponse(response);
  }
};
