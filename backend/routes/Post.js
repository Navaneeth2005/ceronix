const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const Post = require('../models/Post');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('📁 Created uploads directory:', uploadsDir);
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const originalName = file.originalname.replace(/[^a-zA-Z0-9.\-]/g, '_');
    cb(null, Date.now() + '-' + originalName);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed!'), false);
    }
  }
});

// Create a new post - PROTECTED ROUTE
router.post('/', auth, upload.single('media'), async (req, res) => {
  try {
    console.log('🔨 Creating post for user:', req.user.username);
    console.log('📦 Post data:', req.body);
    console.log('📁 File:', req.file);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Media file is required'
      });
    }

    const { title, description, hashtags, category } = req.body;
    
    if (!title || !description) {
      // Delete uploaded file if validation fails
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: 'Title and description are required'
      });
    }

    // Process hashtags - support both hashtags array and category
    let processedHashtags = [];
    if (hashtags) {
      try {
        processedHashtags = JSON.parse(hashtags);
      } catch (e) {
        processedHashtags = [];
      }
    }
    
    // Add category as hashtag if provided
    if (category && !processedHashtags.includes(`#${category}`)) {
      processedHashtags.push(`#${category}`);
    }

    const newPost = new Post({
      title,
      description,
      mediaUrl: req.file.filename,
      mediaType: req.file.mimetype.startsWith('video/') ? 'video' : 'photo',
      hashtags: processedHashtags,
      userId: req.user._id
    });

    await newPost.save();
    
    // Populate user data before sending response
    const populatedPost = await Post.findById(newPost._id)
      .populate('userId', 'username photo tagline location')
      .populate('likes', 'username photo')
      .populate('saves', 'username photo')
      .populate('comments.userId', 'username photo');

    console.log('✅ Post saved successfully:', populatedPost._id);

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post: populatedPost
    });

  } catch (error) {
    console.error('❌ Error creating post:', error);
    // Delete uploaded file if error occurs
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: 'Failed to create post',
      error: error.message
    });
  }
});

// Get all posts for feed - PROTECTED ROUTE
router.get('/feed', auth, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('userId', 'username photo tagline location')
      .populate('likes', 'username photo')
      .populate('saves', 'username photo')
      .populate('comments.userId', 'username photo')
      .sort({ createdAt: -1 });
    
    console.log(`📨 Sending ${posts.length} posts to frontend`);
    
    res.json({
      success: true,
      posts: posts
    });
  } catch (error) {
    console.error('❌ Error fetching posts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch posts',
      error: error.message
    });
  }
});

// Get user's posts - PROTECTED ROUTE
router.get('/user/:userId', auth, async (req, res) => {
  try {
    const posts = await Post.find({ userId: req.params.userId })
      .populate('userId', 'username photo tagline location')
      .populate('likes', 'username photo')
      .populate('saves', 'username photo')
      .populate('comments.userId', 'username photo')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      posts: posts
    });
  } catch (error) {
    console.error('❌ Error fetching user posts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user posts',
      error: error.message
    });
  }
});

// Like a post - PROTECTED ROUTE
router.post('/like/:postId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const userId = req.user._id;
    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== userId.toString());
    } else {
      post.likes.push(userId);
    }

    await post.save();

    // Return populated post
    const populatedPost = await Post.findById(post._id)
      .populate('userId', 'username photo tagline location')
      .populate('likes', 'username photo')
      .populate('saves', 'username photo')
      .populate('comments.userId', 'username photo');

    res.json({
      success: true,
      post: populatedPost
    });
  } catch (error) {
    console.error('❌ Error liking post:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to like post',
      error: error.message
    });
  }
});

// Comment on a post - PROTECTED ROUTE
router.post('/comment/:postId', auth, async (req, res) => {
  try {
    const { content } = req.body;
    const post = await Post.findById(req.params.postId);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const newComment = {
      userId: req.user._id,
      content: content,
      createdAt: new Date()
    };

    post.comments.push(newComment);
    await post.save();

    // Return populated post
    const populatedPost = await Post.findById(post._id)
      .populate('userId', 'username photo tagline location')
      .populate('likes', 'username photo')
      .populate('saves', 'username photo')
      .populate('comments.userId', 'username photo');

    res.json({
      success: true,
      post: populatedPost
    });
  } catch (error) {
    console.error('❌ Error commenting on post:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add comment',
      error: error.message
    });
  }
});

// Save a post - PROTECTED ROUTE
router.post('/save/:postId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const userId = req.user._id;
    const isSaved = post.saves.includes(userId);

    if (isSaved) {
      post.saves = post.saves.filter(id => id.toString() !== userId.toString());
    } else {
      post.saves.push(userId);
    }

    await post.save();

    // Return populated post
    const populatedPost = await Post.findById(post._id)
      .populate('userId', 'username photo tagline location')
      .populate('likes', 'username photo')
      .populate('saves', 'username photo')
      .populate('comments.userId', 'username photo');

    res.json({
      success: true,
      post: populatedPost
    });
  } catch (error) {
    console.error('❌ Error saving post:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save post',
      error: error.message
    });
  }
});

// Delete a post - PROTECTED ROUTE
router.delete('/:postId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if user owns the post
    if (post.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }

    // Delete media file if exists
    if (post.mediaUrl) {
      const filePath = path.join(uploadsDir, post.mediaUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Post.findByIdAndDelete(req.params.postId);

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting post:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete post',
      error: error.message
    });
  }
});

module.exports = router;