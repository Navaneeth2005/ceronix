const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  budget: {
    type: Number,
    required: [true, 'Budget is required'],
    min: [1, 'Budget must be at least 1']
  },
  deadline: {
    type: Date,
    required: [true, 'Deadline is required']
  },
  projectType: {
    type: String,
    required: [true, 'Project type is required'],
    enum: [
      'Video Editing', 'Photo Editing', 'Graphic Design', 'Web Development',
      'Content Writing', 'Social Media Management', 'Branding', 'Animation',
      'Motion Graphics', 'UI/UX Design', '3D Modeling', 'Voice Over'
    ]
  },
  location: {
    type: String,
    default: 'Remote',
    enum: [
      'Remote', 'On-site', 'Hybrid', 
      'New York, NY', 'San Francisco, CA', 'Los Angeles, CA', 
      'Chicago, IL', 'Austin, TX'
    ]
  },
  hashtags: [{
    type: String,
    trim: true
  }],
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  applications: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    default: 'active',
    enum: ['active', 'closed', 'filled']
  },
  featured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for better query performance
jobSchema.index({ userId: 1 });
jobSchema.index({ projectType: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ isActive: 1 });
jobSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Job', jobSchema);