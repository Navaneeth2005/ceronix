// backend/routes/user.js
const express = require('express');
const router = express.Router();
const User = require('../models/User'); // Import the model

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'User routes are working!' });
});

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    // This is just a test route - you'll need proper authentication later
    const user = await User.findOne({}).select('-password'); // Exclude password
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'No users found' 
      });
    }
    
    res.json({ 
      success: true,
      message: 'User profile route',
      user: user
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

// Get all users (for testing)
router.get('/', async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json({
      success: true,
      count: users.length,
      users: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

module.exports = router;