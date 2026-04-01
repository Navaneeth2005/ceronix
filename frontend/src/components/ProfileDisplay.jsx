import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Calendar, Mail, Edit3, Camera, Users, Briefcase, Award, MessageCircle } from 'lucide-react';
import { useUser } from '../context/UserContext';
import api from '../utils/api';
import './ProfileDisplay.css';

const ProfileDisplay = () => {
  const navigate = useNavigate();
  const { user: currentUser, updateUser } = useUser();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    postsCount: 0,
    followersCount: 0,
    followingCount: 0,
    projectsCount: 0
  });

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/profile');
      if (response.data.success) {
        const userData = response.data.user;
        setUser(userData);
        
        // Update global user context
        if (updateUser) {
          updateUser(userData);
        }
        
        // Fetch user stats
        await fetchUserStats(userData.id || userData._id);
      } else {
        setError('Failed to load profile');
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async (userId) => {
    try {
      // Fetch posts count
      const postsRes = await api.get(`/posts/user/${userId}`);
      const postsCount = postsRes.data.posts?.length || 0;
      
      // Fetch jobs count
      const jobsRes = await api.get(`/jobs/user/${userId}`);
      const projectsCount = jobsRes.data.jobs?.length || 0;
      
      setStats({
        postsCount,
        followersCount: 0, // You'll need to implement followers system
        followingCount: 0, // You'll need to implement following system
        projectsCount
      });
    } catch (err) {
      console.error('Error fetching user stats:', err);
      // Set default stats if API fails
      setStats({
        postsCount: 0,
        followersCount: 0,
        followingCount: 0,
        projectsCount: 0
      });
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  useEffect(() => {
    if (currentUser) {
      setUser(currentUser);
    }
  }, [currentUser]);

  useEffect(() => {
    const handleProfileUpdate = () => {
      console.log('🔄 Profile update detected, refreshing profile data...');
      fetchUserProfile();
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);
    window.addEventListener('storage', handleProfileUpdate);

    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
      window.removeEventListener('storage', handleProfileUpdate);
    };
  }, []);

  const handleEditProfile = () => {
    navigate('/profile?edit=true');
  };

  const handleRefreshProfile = () => {
    fetchUserProfile();
  };

  const handleMessageUser = () => {
    if (user) {
      navigate('/messages', { state: { recipient: user } });
    }
  };

  if (loading) {
    return (
      <div className="profile-display-loading">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-display-error">
        <p>{error}</p>
        <button onClick={handleRefreshProfile} className="retry-btn">
          Retry
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-display-empty">
        <User size={48} />
        <h3>No Profile Found</h3>
        <p>Please complete your profile setup</p>
        <button onClick={() => navigate('/profile')} className="create-profile-btn">
          Create Profile
        </button>
      </div>
    );
  }

  return (
    <div className="profile-display">
      <div className="profile-header-section">
        <div className="profile-cover">
          <div className="cover-gradient"></div>
        </div>
        
        <div className="profile-info-main">
          <div className="profile-avatar-section">
            <div className="profile-avatar-large">
              {user.photo ? (
                <img src={user.photo} alt={user.username} className="avatar-image" />
              ) : (
                <div className="avatar-placeholder">
                  <User size={48} />
                </div>
              )}
            </div>
            <div className="profile-actions">
              <button 
                className="edit-profile-btn" 
                onClick={handleEditProfile}
                title="Edit Profile"
              >
                <Edit3 size={16} />
                Edit Profile
              </button>
              <button 
                className="message-btn"
                onClick={handleMessageUser}
                title="Send Message"
              >
                <MessageCircle size={16} />
                Message
              </button>
            </div>
          </div>
          
          <div className="profile-details">
            <h1 className="profile-username">{user.username}</h1>
            <p className="profile-tagline">{user.tagline || 'Creative Professional'}</p>
            <p className="profile-bio">{user.bio || 'No bio provided'}</p>
            
            <div className="profile-meta">
              {user.location && (
                <div className="meta-item">
                  <MapPin size={16} />
                  <span>{user.location}</span>
                </div>
              )}
              {user.gender && (
                <div className="meta-item">
                  <Users size={16} />
                  <span>{user.gender}</span>
                </div>
              )}
              <div className="meta-item">
                <Calendar size={16} />
                <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-content">
        <div className="content-grid">
          <div className="content-section">
            <h3>
              <Award size={20} />
              Content Preferences
            </h3>
            <div className="skills-grid">
              {user.preferences && user.preferences.length > 0 ? (
                user.preferences.map((skill, index) => (
                  <span key={index} className="skill-tag">{skill}</span>
                ))
              ) : (
                <p className="no-data">No preferences added yet</p>
              )}
            </div>
          </div>

          <div className="content-section">
            <h3>
              <Briefcase size={20} />
              Looking For
            </h3>
            <div className="skills-grid">
              {user.lookingFor && user.lookingFor.length > 0 ? (
                user.lookingFor.map((item, index) => (
                  <span key={index} className="skill-tag looking-for">{item}</span>
                ))
              ) : (
                <p className="no-data">Not specified</p>
              )}
            </div>
          </div>

          {user.collabGoals && (
            <div className="content-section">
              <h3>Collaboration Goals</h3>
              <p className="collab-goals">{user.collabGoals}</p>
            </div>
          )}

          <div className="content-section">
            <h3>Contact Information</h3>
            <div className="contact-info">
              <div className="contact-item">
                <Mail size={16} />
                <span>{user.email}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-stats">
          <div className="stat-card">
            <div className="stat-number">{stats.postsCount}</div>
            <div className="stat-label">Posts</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.followersCount}</div>
            <div className="stat-label">Followers</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.followingCount}</div>
            <div className="stat-label">Following</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.projectsCount}</div>
            <div className="stat-label">Projects</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileDisplay;