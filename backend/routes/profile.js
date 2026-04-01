const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    console.log('🔄 Fetching profile for user:', req.user.id);
    
    // User is already attached to req by auth middleware
    const user = req.user;
    
    console.log('✅ Profile data found for:', user.username);
    
    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        preferences: user.preferences || [],
        lookingFor: user.lookingFor || [],
        bio: user.bio || '',
        location: user.location || '',
        gender: user.gender || '',
        tagline: user.tagline || '',
        collabGoals: user.collabGoals || '',
        photo: user.photo || '',
        profileCompleted: user.profileCompleted || false,
        role: user.role || 'user'
      }
    });
  } catch (error) {
    console.error('❌ Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching profile'
    });
  }
});

// Update user profile
router.put('/profile/update', auth, async (req, res) => {
  try {
    console.log('🔄 Updating profile for user:', req.user.id);
    console.log('📦 Update data received:', {
      username: req.body.username,
      bio: req.body.bio ? req.body.bio.substring(0, 50) + '...' : 'No bio',
      preferences: req.body.preferences?.length || 0,
      lookingFor: req.body.lookingFor?.length || 0
    });

    const {
      username,
      preferences,
      lookingFor,
      bio,
      location,
      gender,
      tagline,
      collabGoals,
      photo
    } = req.body;

    // Basic validation
    if (!username || !username.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Username is required'
      });
    }

    if (!bio || !bio.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Bio is required'
      });
    }

    if (bio.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Bio should be at least 10 characters long'
      });
    }

    // Check if username is taken by another user
    const existingUser = await User.findOne({ 
      username: username.trim(), 
      _id: { $ne: req.user.id } 
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Username already taken'
      });
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        username: username.trim(),
        preferences: preferences || [],
        lookingFor: lookingFor || [],
        bio: bio.trim(),
        location: location?.trim() || '',
        gender: gender || '',
        tagline: tagline?.trim() || '',
        collabGoals: collabGoals?.trim() || '',
        photo: photo || '',
        profileCompleted: true
      },
      { new: true, runValidators: true }
    ).select('-password');

    console.log('✅ Profile updated successfully:', updatedUser.username);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        preferences: updatedUser.preferences,
        lookingFor: updatedUser.lookingFor,
        bio: updatedUser.bio,
        location: updatedUser.location,
        gender: updatedUser.gender,
        tagline: updatedUser.tagline,
        collabGoals: updatedUser.collabGoals,
        photo: updatedUser.photo,
        profileCompleted: updatedUser.profileCompleted,
        role: updatedUser.role
      }
    });
  } catch (error) {
    console.error('❌ Profile update error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      console.log('Validation errors:', messages);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Username already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error updating profile: ' + error.message
    });
  }
});

// Get user profile by ID
router.get('/profile/:userId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        preferences: user.preferences || [],
        lookingFor: user.lookingFor || [],
        bio: user.bio || '',
        location: user.location || '',
        gender: user.gender || '',
        tagline: user.tagline || '',
        collabGoals: user.collabGoals || '',
        photo: user.photo || '',
        profileCompleted: user.profileCompleted || false,
        role: user.role || 'user',
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('❌ Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user profile'
    });
  }
});

// Debug route to check authentication
router.get('/debug', auth, (req, res) => {
  res.json({
    success: true,
    message: 'Authentication is working!',
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email
    }
  });
});

module.exports = router;