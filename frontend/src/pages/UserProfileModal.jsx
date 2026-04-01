import React, { useState, useEffect } from 'react';
import { X, Mail, MapPin, Calendar, Briefcase, Link, Instagram, Twitter, Heart, MessageCircle } from 'lucide-react';
import api from '../utils/api';
import './UserProfileModal.css';

const UserProfileModal = ({ userId, isOpen, onClose }) => {
  const [user, setUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');

  // Generate avatar using SVG data URI - no external dependencies
  const generateAvatar = (name, size = 100, background = '007bff') => {
    const initials = name
      ? name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2)
      : 'U';
    
    return `data:image/svg+xml;base64,${btoa(`
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#${background}"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" 
              fill="white" font-family="Arial, sans-serif" font-size="${size * 0.4}" 
              font-weight="bold">${initials}</text>
      </svg>
    `)}`;
  };

  // Generate post placeholder
  const getPostImage = (post, index) => {
    if (post?.image) {
      return post.image;
    }
    // Create colorful placeholder based on index
    const colors = ['007bff', '28a745', 'dc3545', 'ffc107', '6f42c1', '17a2b8'];
    const color = colors[index % colors.length];
    // Use SVG data URI instead of external service
    return `data:image/svg+xml;base64,${btoa(`
      <svg width="300" height="300" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#${color}"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" 
              fill="white" font-family="Arial, sans-serif" font-size="16" font-weight="bold">
          Post ${index + 1}
        </text>
      </svg>
    `)}`;
  };

  // Get user display name
  const getUserDisplayName = (user) => {
    return user?.name || user?.username || 'User';
  };

  useEffect(() => {
    if (isOpen && userId) {
      fetchUserProfile();
      fetchUserPosts();
    } else {
      // Reset when modal closes
      setUser(null);
      setUserPosts([]);
    }
  }, [isOpen, userId]);

  const fetchUserProfile = async () => {
    try {
      console.log('Fetching user profile for:', userId);
      const res = await api.get(`/users/${userId}`);
      if (res.data.success) {
        setUser(res.data.user);
      } else {
        // Create demo user if API fails
        createDemoUser();
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // Create demo user when API fails
      createDemoUser();
    }
  };

  const createDemoUser = () => {
    const demoUser = {
      _id: userId,
      name: 'Demo User',
      username: 'demouser',
      email: 'demo@example.com',
      createdAt: new Date().toISOString(),
      profile: {
        bio: 'This is a demo user profile showing how the profile modal works!',
        location: 'New York, NY',
        profession: 'Software Developer',
        skills: ['JavaScript', 'React', 'Node.js', 'UI/UX Design'],
        experience: '5+ years of web development experience with focus on React applications',
        education: 'Bachelor of Computer Science',
        followers: 127,
        following: 89,
        website: 'https://example.com',
        socialLinks: {
          twitter: 'https://twitter.com/demouser',
          instagram: 'https://instagram.com/demouser'
        }
      }
    };
    setUser(demoUser);
  };

  const fetchUserPosts = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching posts for user:', userId);
      const res = await api.get(`/posts/user/${userId}`);
      if (res.data.success) {
        setUserPosts(res.data.posts || []);
      } else {
        // Create demo posts if API fails
        createDemoPosts();
      }
    } catch (error) {
      console.error('Error fetching user posts:', error);
      // Create demo posts when API fails
      createDemoPosts();
    } finally {
      setIsLoading(false);
    }
  };

  const createDemoPosts = () => {
    const demoPosts = [
      { 
        _id: '1', 
        image: null, 
        content: 'Just launched my new portfolio website! 🚀 So excited to share my work with everyone!', 
        likes: [1, 2, 3], 
        comments: [1, 2] 
      },
      { 
        _id: '2', 
        image: null, 
        content: 'Working on an exciting new React project! Can\'t wait to show you what we\'re building.', 
        likes: [1, 2], 
        comments: [1] 
      },
      { 
        _id: '3', 
        image: null, 
        content: 'Beautiful sunset from my home office today 🌅 Perfect coding weather!', 
        likes: [1, 2, 3, 4], 
        comments: [] 
      },
      { 
        _id: '4', 
        image: null, 
        content: 'Just learned some amazing new JavaScript techniques! Always learning something new.', 
        likes: [1], 
        comments: [1, 2, 3] 
      },
      { 
        _id: '5', 
        image: null, 
        content: 'Coffee and code - the perfect combination ☕ What\'s your favorite coding beverage?', 
        likes: [], 
        comments: [] 
      },
      { 
        _id: '6', 
        image: null, 
        content: 'Sharing some design inspiration I found today! Great UI/UX examples.', 
        likes: [1, 2], 
        comments: [1] 
      }
    ];
    setUserPosts(demoPosts);
  };

  // Close modal when clicking overlay or escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="user-profile-modal">
      <div className="modal-overlay" onClick={onClose}></div>
      
      <div className="modal-content">
        {/* Header */}
        <div className="modal-header">
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
          <h2>Profile</h2>
        </div>

        {/* Profile Section */}
        <div className="profile-section">
          {user ? (
            <>
              <div className="profile-header">
                <div className="profile-image">
                  <img 
                    src={generateAvatar(getUserDisplayName(user))}
                    alt={getUserDisplayName(user)}
                  />
                </div>
                
                <div className="profile-stats">
                  <div className="stat">
                    <span className="stat-number">{userPosts.length}</span>
                    <span className="stat-label">Posts</span>
                  </div>
                  <div className="stat">
                    <span className="stat-number">{user.profile?.followers || 0}</span>
                    <span className="stat-label">Followers</span>
                  </div>
                  <div className="stat">
                    <span className="stat-number">{user.profile?.following || 0}</span>
                    <span className="stat-label">Following</span>
                  </div>
                </div>
              </div>

              <div className="profile-info">
                <h3 className="profile-name">{getUserDisplayName(user)}</h3>
                {user.username && (
                  <p className="profile-username">@{user.username}</p>
                )}
                <p className="profile-bio">{user.profile?.bio || 'No bio yet'}</p>
                
                <div className="profile-details">
                  {user.profile?.location && (
                    <div className="detail-item">
                      <MapPin size={16} />
                      <span>{user.profile.location}</span>
                    </div>
                  )}
                  
                  {user.profile?.profession && (
                    <div className="detail-item">
                      <Briefcase size={16} />
                      <span>{user.profile.profession}</span>
                    </div>
                  )}
                  
                  <div className="detail-item">
                    <Calendar size={16} />
                    <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Social Links */}
                {(user.profile?.website || user.profile?.socialLinks) && (
                  <div className="social-links">
                    {user.profile?.website && (
                      <a href={user.profile.website} target="_blank" rel="noopener noreferrer" className="social-link">
                        <Link size={16} />
                        Website
                      </a>
                    )}
                    {user.profile?.socialLinks?.instagram && (
                      <a href={user.profile.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="social-link">
                        <Instagram size={16} />
                        Instagram
                      </a>
                    )}
                    {user.profile?.socialLinks?.twitter && (
                      <a href={user.profile.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="social-link">
                        <Twitter size={16} />
                        Twitter
                      </a>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="loading-profile">
              <div className="loader"></div>
              <p>Loading profile...</p>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          <button 
            className={`tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            Posts
          </button>
          <button 
            className={`tab-btn ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            About
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'posts' ? (
            <div className="posts-grid">
              {isLoading ? (
                <div className="loading-posts">
                  <div className="loader"></div>
                  <p>Loading posts...</p>
                </div>
              ) : userPosts.length > 0 ? (
                userPosts.map((post, index) => (
                  <div key={post._id} className="post-thumbnail">
                    <img 
                      src={getPostImage(post, index)} 
                      alt={`Post by ${getUserDisplayName(user)}`}
                    />
                    <div className="post-overlay">
                      <div className="post-stats">
                        <span><Heart size={14} /> {post.likes?.length || 0}</span>
                        <span><MessageCircle size={14} /> {post.comments?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-posts">
                  <p>No posts yet</p>
                </div>
              )}
            </div>
          ) : (
            <div className="about-tab">
              {user && (
                <div className="about-content">
                  <div className="about-section">
                    <h4>Skills & Expertise</h4>
                    <div className="skills-list">
                      {user.profile?.skills?.length > 0 ? (
                        user.profile.skills.map((skill, index) => (
                          <span key={index} className="skill-tag">{skill}</span>
                        ))
                      ) : (
                        <p>No skills added yet</p>
                      )}
                    </div>
                  </div>

                  <div className="about-section">
                    <h4>Experience</h4>
                    <p>{user.profile?.experience || 'No experience added yet'}</p>
                  </div>

                  <div className="about-section">
                    <h4>Education</h4>
                    <p>{user.profile?.education || 'No education added yet'}</p>
                  </div>

                  <div className="contact-section">
                    <button className="contact-btn">
                      <Mail size={16} />
                      Send Message
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfileModal;