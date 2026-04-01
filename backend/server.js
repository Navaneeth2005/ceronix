const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const postRoutes = require('./routes/post');
const jobRoutes = require('./routes/job'); // Make sure this import is correct
const applicationRoutes = require('./routes/application');
const profileRoutes = require('./routes/profile');
const adminRoutes = require('./routes/admin');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/jobs', jobRoutes); // Make sure this is included
app.use('/api/applications', applicationRoutes);
app.use('/api', profileRoutes);
app.use('/api/admin', adminRoutes);

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/creonix';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully');
  console.log(`📊 Database: ${mongoose.connection.db.databaseName}`);
})
.catch(err => {
  console.error('❌ MongoDB Connection Error:', err);
  console.log('💡 Tips:');
  console.log('1. Make sure MongoDB is running locally: mongod');
  console.log('2. Or check your MongoDB Atlas connection string');
  process.exit(1);
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Test all routes
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'All routes are working!',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users', 
      posts: '/api/posts',
      jobs: '/api/jobs',
      applications: '/api/applications',
      profile: '/api/profile',
      admin: '/api/admin',
      health: '/api/health'
    }
  });
});

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Creonix Backend API is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error Stack:', err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔗 API URL: http://localhost:${PORT}/api`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/api/health`);
  console.log(`📋 Available Routes:`);
  console.log(`   - Auth: http://localhost:${PORT}/api/auth`);
  console.log(`   - Users: http://localhost:${PORT}/api/users`);
  console.log(`   - Profile: http://localhost:${PORT}/api/profile`);
  console.log(`   - Posts: http://localhost:${PORT}/api/posts`);
  console.log(`   - Jobs: http://localhost:${PORT}/api/jobs`);
  console.log(`   - Applications: http://localhost:${PORT}/api/applications`);
  console.log(`   - Admin: http://localhost:${PORT}/api/admin`);
});