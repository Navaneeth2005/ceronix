const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Post = require('../models/Post');
const Job = require('../models/Job');

// Get user stats
router.get('/user/:userId', auth, async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Get posts count
    const postsCount = await Post.countDocuments({ userId: userId });
    
    // Get jobs count
    const jobsCount = await Job.countDocuments({ userId: userId });
    
    // Get applications count for user's jobs
    const userJobs = await Job.find({ userId: userId });
    const totalApplications = userJobs.reduce((sum, job) => sum + (job.applications || 0), 0);
    
    res.json({
      success: true,
      stats: {
        postsCount,
        jobsCount,
        totalApplications,
        followersCount: 0, // Implement followers system
        followingCount: 0  // Implement following system
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user statistics'
    });
  }
});

module.exports = router;