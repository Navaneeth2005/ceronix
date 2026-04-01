const express = require('express');
const router = express.Router();
const Job = require('../models/Job');

// Import auth middleware correctly
const authMiddleware = require('../middleware/auth');
const auth = authMiddleware.auth;

// Get all jobs - PROTECTED
router.get('/', auth, async (req, res) => {
  try {
    console.log('📥 Fetching jobs...');
    const { page = 1, limit = 10, type, location, search } = req.query;
    
    let query = { isActive: true };
    
    // Filter by project type
    if (type && type !== 'all') {
      query.projectType = type;
    }
    
    // Filter by location
    if (location && location !== 'all') {
      query.location = location;
    }
    
    // Search in title and description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { hashtags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const jobs = await Job.find(query)
      .populate('userId', 'username photo rating stats')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Job.countDocuments(query);
    
    console.log(`✅ Found ${jobs.length} jobs`);
    res.json({
      success: true,
      jobs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('❌ Error fetching jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch jobs',
      error: error.message
    });
  }
});

// Create job - PROTECTED
router.post('/create', auth, async (req, res) => {
  try {
    console.log('📥 Creating job...', req.body);
    const { title, description, budget, deadline, projectType, location, hashtags } = req.body;
    
    // Validation
    if (!title || !description || !budget || !deadline || !projectType) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields'
      });
    }
    
    const job = new Job({
      title,
      description,
      budget: parseInt(budget),
      deadline: new Date(deadline),
      projectType,
      location: location || 'Remote',
      hashtags: hashtags || [],
      userId: req.user._id
    });
    
    await job.save();
    
    // Populate user data for response
    await job.populate('userId', 'username photo rating stats');
    
    console.log('✅ Job created successfully:', job._id);
    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job: job
    });
  } catch (error) {
    console.error('❌ Error creating job:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create job',
      error: error.message
    });
  }
});

// Get single job by ID - PROTECTED
router.get('/:id', auth, async (req, res) => {
  try {
    console.log('📥 Fetching job:', req.params.id);
    const job = await Job.findById(req.params.id)
      .populate('userId', 'username photo rating stats');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    console.log('✅ Job found:', job._id);
    res.json({
      success: true,
      job: job
    });
  } catch (error) {
    console.error('❌ Error fetching job:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job',
      error: error.message
    });
  }
});

// Update job - PROTECTED
router.put('/:id', auth, async (req, res) => {
  try {
    console.log('📥 Updating job:', req.params.id);
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user owns the job
    if (job.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job'
      });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    console.log('✅ Job updated successfully:', updatedJob._id);
    res.json({
      success: true,
      message: 'Job updated successfully',
      job: updatedJob
    });
  } catch (error) {
    console.error('❌ Error updating job:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update job',
      error: error.message
    });
  }
});

// Delete job - PROTECTED
router.delete('/:id', auth, async (req, res) => {
  try {
    console.log('📥 Deleting job:', req.params.id);
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user owns the job or is admin
    if (job.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job'
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    console.log('✅ Job deleted successfully:', req.params.id);
    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting job:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete job',
      error: error.message
    });
  }
});

// Get user's jobs - PROTECTED
router.get('/user/my-jobs', auth, async (req, res) => {
  try {
    console.log('📥 Fetching user jobs for:', req.user._id);
    const jobs = await Job.find({ userId: req.user._id })
      .populate('userId', 'username photo rating stats')
      .sort({ createdAt: -1 });

    console.log(`✅ Found ${jobs.length} jobs for user`);
    res.json({
      success: true,
      jobs: jobs
    });
  } catch (error) {
    console.error('❌ Error fetching user jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your jobs',
      error: error.message
    });
  }
});

module.exports = router;