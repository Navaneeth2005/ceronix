import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share, Bookmark, MoreVertical, User, MapPin, Calendar } from 'lucide-react';
import api from '../utils/api';
import PostStorage from '../utils/postStorage';
import './DashboardFeed.css';

const DashboardFeed = () => {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUserProfile();
    loadPosts();
  }, []);

  const loadUserProfile = async () => {
    try {
      const res = await api.get('/profile');
      if (res.data?.success) {
        setUserProfile(res.data.user);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const loadPosts = () => {
    const savedPosts = PostStorage.getPosts();
    setPosts(savedPosts);
  };

  const handleSubmitPost = async (e) => {
    e.preventDefault();
    if (!newPost.trim() || !userProfile) return;

    setLoading(true);
    try {
      const postData = {
        content: newPost.trim(),
        username: userProfile.username,
        userPhoto: userProfile.photo,
        userTagline: userProfile.tagline,
        userLocation: userProfile.location
      };

      const savedPost = PostStorage.savePost(postData);
      if (savedPost) {
        setPosts(prev => [savedPost, ...prev]);
        setNewPost('');
      }
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = (postId) => {
    PostStorage.likePost(postId);
    loadPosts(); // Reload to get updated likes
  };

  const handleSave = (post) => {
    if (post.saved) {
      PostStorage.removeFromSavedPosts(post.id);
    } else {
      PostStorage.addToSavedPosts(post);
    }
    loadPosts(); // Reload to get updated saved status
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="dashboard-feed">
      {/* Create Post Card */}
      <div className="create-post-card">
        <div className="post-header">
          {userProfile?.photo ? (
            <img src={userProfile.photo} alt="Profile" className="user-avatar" />
          ) : (
            <div className="user-avatar placeholder">
              <User size={20} />
            </div>
          )}
          <div className="user-info">
            <strong>{userProfile?.username || 'User'}</strong>
            <span className="user-tagline">{userProfile?.tagline || 'Creative Professional'}</span>
          </div>
        </div>
        
        <form onSubmit={handleSubmitPost} className="post-form">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Share your creative journey, ideas, or latest project..."
            rows="3"
            maxLength="500"
          />
          <div className="post-actions">
            <div className="char-count">{newPost.length}/500</div>
            <button 
              type="submit" 
              disabled={!newPost.trim() || loading}
              className="post-btn"
            >
              {loading ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>

      {/* Posts Feed */}
      <div className="posts-feed">
        {posts.map(post => (
          <PostCard 
            key={post.id}
            post={post}
            onLike={handleLike}
            onSave={handleSave}
            formatTime={formatTime}
          />
        ))}
        
        {posts.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">✨</div>
            <h3>No posts yet</h3>
            <p>Be the first to share your creative journey!</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Post Card Component
const PostCard = ({ post, onLike, onSave, formatTime }) => {
  const [showOptions, setShowOptions] = useState(false);
  const [comment, setComment] = useState('');
  const [showComments, setShowComments] = useState(false);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const commentData = {
      username: 'Current User', // This would come from user context
      content: comment.trim(),
      userPhoto: '' // Add user photo if available
    };

    PostStorage.addComment(post.id, commentData);
    setComment('');
    setShowComments(true);
  };

  return (
    <div className="post-card">
      {/* Post Header */}
      <div className="post-header">
        <div className="user-info">
          {post.userPhoto ? (
            <img src={post.userPhoto} alt="Profile" className="user-avatar" />
          ) : (
            <div className="user-avatar placeholder">
              <User size={20} />
            </div>
          )}
          <div className="user-details">
            <div className="user-main">
              <strong>{post.username}</strong>
              <button className="hire-btn">Hire</button>
            </div>
            <div className="user-meta">
              {post.userTagline && <span className="tagline">{post.userTagline}</span>}
              {post.userLocation && (
                <span className="location">
                  <MapPin size={12} />
                  {post.userLocation}
                </span>
              )}
              <span className="timestamp">
                <Calendar size={12} />
                {formatTime(post.timestamp)}
              </span>
            </div>
          </div>
        </div>
        
        <div className="post-options">
          <button 
            className="options-btn"
            onClick={() => setShowOptions(!showOptions)}
          >
            <MoreVertical size={16} />
          </button>
          
          {showOptions && (
            <div className="options-menu">
              <button>Report</button>
              <button>Share</button>
              <button>Copy Link</button>
            </div>
          )}
        </div>
      </div>

      {/* Post Content */}
      <div className="post-content">
        <p>{post.content}</p>
      </div>

      {/* Post Stats */}
      <div className="post-stats">
        <span>{post.likes || 0} likes</span>
        <span>{post.comments?.length || 0} comments</span>
      </div>

      {/* Post Actions */}
      <div className="post-actions-bar">
        <button 
          className={`action-btn ${post.liked ? 'liked' : ''}`}
          onClick={() => onLike(post.id)}
        >
          <Heart size={20} />
          <span>Like</span>
        </button>
        
        <button 
          className="action-btn"
          onClick={() => setShowComments(!showComments)}
        >
          <MessageCircle size={20} />
          <span>Comment</span>
        </button>
        
        <button className="action-btn">
          <Share size={20} />
          <span>Share</span>
        </button>
        
        <button 
          className={`action-btn save-btn ${post.saved ? 'saved' : ''}`}
          onClick={() => onSave(post)}
        >
          <Bookmark size={20} />
          <span>Save</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="comments-section">
          {/* Add Comment */}
          <form onSubmit={handleCommentSubmit} className="add-comment">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              maxLength="200"
            />
            <button type="submit" disabled={!comment.trim()}>
              Post
            </button>
          </form>

          {/* Comments List */}
          {post.comments?.map(comment => (
            <div key={comment.id} className="comment">
              <div className="comment-avatar">
                {comment.userPhoto ? (
                  <img src={comment.userPhoto} alt="Profile" />
                ) : (
                  <User size={14} />
                )}
              </div>
              <div className="comment-content">
                <div className="comment-header">
                  <strong>{comment.username}</strong>
                  <span>{formatTime(comment.timestamp)}</span>
                </div>
                <p>{comment.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardFeed;