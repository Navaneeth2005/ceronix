import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../utils/api';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isBanned, setIsBanned] = useState(false);

  // Check if user is logged in on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      const bannedUsers = JSON.parse(localStorage.getItem('bannedUsers') || '[]');

      if (token && storedUser) {
        const userData = JSON.parse(storedUser);
        
        // Check if user is banned from localStorage
        if (bannedUsers.includes(userData._id)) {
          console.log('🚫 User is banned (from localStorage), showing banned modal');
          handleBannedUser();
          return { success: false, banned: true };
        }

        try {
          // Verify token with backend
          const response = await api.get('/auth/verify');
          if (response.data.success) {
            const verifiedUser = response.data.user;
            
            // Double check ban status from backend
            if (verifiedUser.isBanned || bannedUsers.includes(verifiedUser._id)) {
              console.log('🚫 User is banned, showing banned modal');
              handleBannedUser();
              return { success: false, banned: true };
            }
            
            setUser(verifiedUser);
            setIsAuthenticated(true);
            setIsBanned(false);
            localStorage.setItem('user', JSON.stringify(verifiedUser));
            
            console.log('🔐 Auth check - User role:', verifiedUser.role);
            return { success: true, user: verifiedUser };
          }
        } catch (error) {
          // If verification fails, use stored user data
          console.log('⚠️ Using stored user data due to verification error');
          setUser(userData);
          setIsAuthenticated(true);
          setIsBanned(false);
          return { success: true, user: userData };
        }
      }
      
      // If no token or user data
      setIsAuthenticated(false);
      setUser(null);
      setIsBanned(false);
      return { success: false };
      
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsAuthenticated(false);
      setUser(null);
      setIsBanned(false);
      return { success: false };
    } finally {
      setIsLoading(false);
      setAuthChecked(true);
    }
  };

  const handleBannedUser = () => {
    setIsBanned(true);
    setIsAuthenticated(false);
    setUser(null);
    // Don't clear localStorage here - we need to show the banned modal
  };

  const login = async (userData, token) => {
    try {
      const bannedUsers = JSON.parse(localStorage.getItem('bannedUsers') || '[]');
      
      // Check if user is banned before allowing login
      if (userData.isBanned || bannedUsers.includes(userData._id)) {
        handleBannedUser();
        return { success: false, message: 'Account is banned' };
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setIsAuthenticated(true);
      setIsBanned(false);
      setError(null);
      
      console.log('🔐 Login successful - User role:', userData.role);
      return { success: true };
    } catch (error) {
      const errorMsg = 'Failed to save authentication data';
      setError(errorMsg);
      return { success: false, message: errorMsg };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
    setIsBanned(false);
    setError(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  // New function to ban a user
  const banUser = (userId) => {
    const bannedUsers = JSON.parse(localStorage.getItem('bannedUsers') || '[]');
    if (!bannedUsers.includes(userId)) {
      bannedUsers.push(userId);
      localStorage.setItem('bannedUsers', JSON.stringify(bannedUsers));
    }
    
    // If the banned user is currently logged in, log them out
    if (user && user._id === userId) {
      handleBannedUser();
    }
  };

  // New function to unban a user
  const unbanUser = (userId) => {
    const bannedUsers = JSON.parse(localStorage.getItem('bannedUsers') || '[]');
    const updatedBannedUsers = bannedUsers.filter(id => id !== userId);
    localStorage.setItem('bannedUsers', JSON.stringify(updatedBannedUsers));
  };

  // New function to check if a user is banned
  const isUserBanned = (userId) => {
    const bannedUsers = JSON.parse(localStorage.getItem('bannedUsers') || '[]');
    return bannedUsers.includes(userId);
  };

  const clearError = () => setError(null);

  const value = {
    user,
    isAuthenticated,
    isLoading,
    error,
    authChecked,
    isBanned,
    login,
    logout,
    updateUser,
    banUser,
    unbanUser,
    isUserBanned,
    clearError,
    checkAuthStatus
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;