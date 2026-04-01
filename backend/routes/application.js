const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Apply for a job - PROTECTED
router.post('/apply', auth, async (req, res) => {
  try {
    const { jobId, coverLetter, proposedBudget, timeline, portfolioLink, additionalInfo } = req.body;

    // Validate required fields
    if (!jobId || !coverLetter || !proposedBudget) {
      return res.status(400).json({
        success: false,
        message: 'Job ID, cover letter, and proposed budget are required'
      });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user is trying to apply to their own job
    if (job.userId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot apply to your own job'
      });
    }

    // Check if user has already applied
    const existingApplication = await Application.findOne({
      jobId,
      applicantId: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this job'
      });
    }

    // Create new application
    const newApplication = new Application({
      jobId,
      applicantId: req.user._id,
      coverLetter,
      proposedBudget,
      timeline,
      portfolioLink,
      additionalInfo
    });

    await newApplication.save();

    // Update job applications count
    await Job.findByIdAndUpdate(jobId, {
      $inc: { applications: 1 }
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application: newApplication
    });

  } catch (error) {
    console.error('Error submitting application:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit application',
      error: error.message
    });
  }
});

// Get applications for a specific job (job owner only) - PROTECTED
router.get('/job/:jobId', auth, async (req, res) => {
  try {
    const { jobId } = req.params;

    // Check if job exists and user owns it
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view applications for this job'
      });
    }

    // Get applications with applicant details
    const applications = await Application.find({ jobId })
      .populate('applicantId', 'username email photo tagline location stats')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      applications: applications
    });

  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications',
      error: error.message
    });
  }
});

// Get user's own applications - PROTECTED
router.get('/my-applications', auth, async (req, res) => {
  try {
    const applications = await Application.find({ applicantId: req.user._id })
      .populate('jobId', 'title description budget deadline projectType location userId applications')
      .populate('jobId.userId', 'username photo rating')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      applications: applications
    });

  } catch (error) {
    console.error('Error fetching user applications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your applications',
      error: error.message
    });
  }
});

// Accept an application - PROTECTED (job owner only)
router.put('/:applicationId/accept', auth, async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { contactName, contactInfo, message } = req.body;

    // Validate required fields
    if (!contactName || !contactInfo || !message) {
      return res.status(400).json({
        success: false,
        message: 'Contact name, contact info, and message are required'
      });
    }

    // Find application and populate job details
    const application = await Application.findById(applicationId).populate('jobId');
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user owns the job
    if (application.jobId.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to accept this application'
      });
    }

    // Update application status and contact info
    application.status = 'accepted';
    application.contactInfo = {
      name: contactName,
      contactInfo: contactInfo,
      message: message
    };
    application.updatedAt = new Date();

    await application.save();

    res.json({
      success: true,
      message: 'Application accepted successfully',
      application: application
    });

  } catch (error) {
    console.error('Error accepting application:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept application',
      error: error.message
    });
  }
});

// Reject an application - PROTECTED (job owner only)
router.put('/:applicationId/reject', auth, async (req, res) => {
  try {
    const { applicationId } = req.params;

    // Find application and populate job details
    const application = await Application.findById(applicationId).populate('jobId');
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user owns the job
    if (application.jobId.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reject this application'
      });
    }

    // Update application status
    application.status = 'rejected';
    application.updatedAt = new Date();

    await application.save();

    res.json({
      success: true,
      message: 'Application rejected successfully',
      application: application
    });

  } catch (error) {
    console.error('Error rejecting application:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject application',
      error: error.message
    });
  }
});

module.exports = router;