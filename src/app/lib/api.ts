// api.js - Reusable API utility
import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - Add token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Handle 401 Unauthorized - Token expired or invalid
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userRole');
        window.location.href = '/login';
      }
      
      // Handle 403 Forbidden
      if (error.response.status === 403) {
        console.error('Access forbidden');
      }
      
      // Handle 404 Not Found
      if (error.response.status === 404) {
        console.error('Resource not found');
      }
      
      // Handle 500 Server Error
      if (error.response.status === 500) {
        console.error('Server error');
      }
    } else if (error.request) {
      // Network error
      console.error('Network error - Please check your connection');
    }
    
    return Promise.reject(error);
  }
);

// Auth utilities
export const authUtils = {
  // Store auth data
  setAuth: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('userRole', user.role);
  },
  
  // Get auth data
  getAuth: () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    const userRole = localStorage.getItem('userRole');
    
    return {
      token,
      user: user ? JSON.parse(user) : null,
      userRole,
    };
  },
  
  // Clear auth data
  clearAuth: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
  },
  
  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
  
  // Get user role
  getUserRole: () => {
    return localStorage.getItem('userRole');
  },
  
  // Redirect based on role
  redirectByRole: (user) => {
    if (user.role === 'freelancer') {
      window.location.href = '/freelancer/dashboard';
    } else if (user.role === 'client') {
      window.location.href = '/client/dashboard';
    } else {
      window.location.href = '/dashboard';
    }
  },
};

// Common API call handler
export const apiHandler = async (apiCall, options = {}) => {
  const {
    onSuccess,
    onError,
    setLoading,
    setError,
    setSuccess,
    showSuccessMessage = false,
    successMessage = 'Operation successful!',
  } = options;

  try {
    if (setLoading) setLoading(true);
    if (setError) setError('');
    if (setSuccess) setSuccess('');

    const response = await apiCall();

    if (setSuccess && showSuccessMessage) {
      setSuccess(successMessage);
    }

    if (onSuccess) {
      onSuccess(response.data);
    }

    return { success: true, data: response.data };
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.response?.data?.detail ||
      error.message ||
      'An error occurred. Please try again.';

    if (setError) {
      setError(errorMessage);
    }

    if (onError) {
      onError(error);
    }

    return { success: false, error: errorMessage };
  } finally {
    if (setLoading) setLoading(false);
  }
};

export default api;