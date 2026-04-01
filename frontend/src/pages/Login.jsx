import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // Added Link import
import { useUser } from '../context/UserContext';
import API from '../utils/api';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useUser();
  
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    console.log('🔍 Login page - Auth status:', isAuthenticated);
    if (isAuthenticated) {
      console.log('🔄 User already authenticated, redirecting from login page');
      // Let the App component handle the redirect based on role
      return;
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ 
      ...prev, 
      [name]: value 
    }));
    if (error) setError('');
  };

  const validateForm = () => {
    if (!form.email || !form.password) {
      setError('Please fill in all fields');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('🔄 Attempting login...');
      console.log('📧 Email:', form.email);
      
      const response = await API.post('/auth/login', {
        email: form.email.trim(),
        password: form.password
      });

      console.log('✅ Login response received:', response.data);

      if (response.data.success) {
        const { token, user } = response.data;
        
        // Use context login function
        const loginResult = await login(user, token);
        
        if (loginResult.success) {
          setSuccess('Login successful! Redirecting...');
          console.log('🎉 Login successful, user role:', user.role);
          
          // Use hard redirect to avoid React Router race conditions
          setTimeout(() => {
            if (user.role === 'admin') {
              console.log('📍 Redirecting admin to admin panel');
              window.location.href = '/admin';
            } else {
              console.log('📍 Redirecting user to dashboard');
              window.location.href = '/dashboard';
            }
          }, 1000);
        } else {
          setError(loginResult.message);
        }
      } else {
        throw new Error(response.data.message || 'Login failed');
      }

    } catch (err) {
      console.error('❌ Login error:', err);
      
      let errorMessage = 'Login failed. Please try again.';
      
      if (err.response?.data) {
        errorMessage = err.response.data.message || errorMessage;
      } else if (err.request) {
        errorMessage = 'Unable to connect to server. Please check your internet connection.';
      } else {
        errorMessage = err.message || 'An unexpected error occurred';
      }
      
      setError(errorMessage);
      
      // Clear password on error
      setForm(prev => ({ ...prev, password: '' }));
      
    } finally {
      setLoading(false);
    }
  };

  // Demo credentials helper
  const fillDemoCredentials = () => {
    setForm({
      email: 'demo@creonix.com',
      password: 'demo123'
    });
    setError('');
    setSuccess('Demo credentials filled. You can now click Sign In to test.');
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Welcome Back</h2>
            <p>Sign in to your Creonix account</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>

            <div className="input-group">
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                required
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="error-message">
                <strong>Error:</strong> {error}
              </div>
            )}

            {success && (
              <div className="success-message">
                {success}
              </div>
            )}

            <button 
              type="submit" 
              className={`auth-btn ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </button>

            {/* Demo credentials button - remove in production */}
            <button 
              type="button"
              className="demo-btn"
              onClick={fillDemoCredentials}
              disabled={loading}
            >
              Fill Demo Credentials
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Don't have an account? <Link to="/signup">Sign up</Link>
            </p>
            <p className="forgot-password">
              <Link to="/forgot-password">Forgot your password?</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;