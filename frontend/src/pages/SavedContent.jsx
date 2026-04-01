import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Bookmark, Image, Video, Heart, MessageCircle, Calendar, MapPin } from "lucide-react";
import { useUser } from '../context/UserContext';
import api from "../utils/api";
import "./SavedContent.css";

const SavedContent = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [savedPosts, setSavedPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  const fetchSavedPosts = async () => {
    try {
      setIsLoading(true);
      const res = await api.get("/posts/saved");
      console.log("Saved posts response:", res.data);
      if (res.data.success) {
        setSavedPosts(res.data.posts || []);
      } else {
        // Fallback to mock data for testing
        setSavedPosts(generateMockSavedPosts());
      }
    } catch (error) {
      console.error("Error fetching saved posts:", error);
      // Fallback to mock data
      setSavedPosts(generateMockSavedPosts());
    } finally {
      setIsLoading(false);
    }
  };

  // Enhanced mock data for testing
  const generateMockSavedPosts = () => {
    return [
      {
        _id: "1",
        title: "Amazing UI Design Inspiration",
        description: "Collection of beautiful UI designs for mobile apps with modern design patterns and best practices for user experience.",
        userId: {
          _id: "user1",
          username: "design_master",
          photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
          tagline: "Senior UI/UX Designer",
          location: "San Francisco, CA"
        },
        mediaType: "photo",
        mediaUrl: "/uploads/design-inspiration.jpg",
        likes: [{ _id: "user2", username: "john_doe" }, { _id: "user3", username: "jane_smith" }],
        comments: [
          { 
            _id: "comment1",
            userId: { 
              _id: "user2",
              username: "john_doe", 
              photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face" 
            }, 
            content: "Love these designs!",
            createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
          }
        ],
        saves: [{ _id: user?._id, username: user?.username }],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        hashtags: ["ui", "design", "inspiration"]
      },
      {
        _id: "2",
        title: "React Best Practices 2024",
        description: "Latest React patterns and best practices for modern web development including hooks, context, and performance optimization.",
        userId: {
          _id: "user3",
          username: "react_expert",
          photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
          tagline: "Full Stack Developer",
          location: "New York, NY"
        },
        mediaType: "photo",
        mediaUrl: "/uploads/react-guide.jpg",
        likes: [{ _id: "user1", username: "design_master" }],
        comments: [],
        saves: [{ _id: user?._id, username: user?.username }],
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        hashtags: ["react", "javascript", "webdev"]
      },
      {
        _id: "3",
        title: "Mobile App Animation Tutorial",
        description: "Step-by-step guide to creating smooth animations in mobile applications using modern animation libraries and techniques.",
        userId: {
          _id: "user4",
          username: "animation_pro",
          photo: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
          tagline: "Motion Designer",
          location: "Los Angeles, CA"
        },
        mediaType: "video",
        mediaUrl: "/uploads/animation-tutorial.mp4",
        likes: [{ _id: "user2", username: "john_doe" }, { _id: "user3", username: "react_expert" }],
        comments: [
          { 
            _id: "comment2",
            userId: { 
              _id: "user3",
              username: "react_expert", 
              photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face" 
            }, 
            content: "Great tutorial! Very helpful.",
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
          }
        ],
        saves: [{ _id: user?._id, username: user?.username }],
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        hashtags: ["animation", "mobile", "tutorial"]
      }
    ];
  };

  const handleUnsave = async (postId) => {
    try {
      await api.post(`/posts/save/${postId}`);
      setSavedPosts(prev => prev.filter(post => post._id !== postId));
    } catch (error) {
      console.error("Error unsaving post:", error);
    }
  };

  const getMediaUrl = (post) => {
    if (!post.mediaUrl) return null;
    if (post.mediaUrl.startsWith('http')) return post.mediaUrl;
    if (post.mediaUrl.startsWith('/uploads/')) return `http://localhost:5000${post.mediaUrl}`;
    return `http://localhost:5000/uploads/${post.mediaUrl}`;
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

  const PostCard = ({ post }) => {
    const isSaved = post.saves?.some(save => save._id === user?._id);

    const handlePostClick = () => {
      navigate(`/post/${post._id}`);
    };

    const handleUserClick = (e) => {
      e.stopPropagation();
      if (post.userId?._id === user?._id) {
        navigate('/profile');
      } else {
        navigate(`/user/${post.userId?._id}`);
      }
    };

    return (
      <div className="saved-post-card" onClick={handlePostClick}>
        <div className="post-content">
          <div className="post-header">
            <div className="user-info" onClick={handleUserClick}>
              <img 
                src={post.userId?.photo || `https://via.placeholder.com/40/8b5cf6/ffffff?text=${post.userId?.username?.charAt(0) || 'U'}`}
                alt={post.userId?.username}
                className="user-avatar"
              />
              <div className="user-details">
                <h4>{post.userId?.username || "Unknown User"}</h4>
                <div className="user-meta">
                  {post.userId?.tagline && <span className="tagline">{post.userId.tagline}</span>}
                  {post.userId?.location && (
                    <span className="location">
                      <MapPin size={12} />
                      {post.userId.location}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="post-meta">
              <span className="timestamp">
                <Calendar size={12} />
                {formatTime(post.createdAt)}
              </span>
            </div>
          </div>

          <div className="post-body">
            <h3 className="post-title">{post.title}</h3>
            <p className="post-description">{post.description}</p>
            
            {post.mediaUrl && (
              <div className="post-media-preview">
                {post.mediaType === 'video' ? (
                  <div className="media-container video">
                    <video src={getMediaUrl(post)} className="media-thumbnail" />
                    <div className="media-overlay">
                      <Video size={24} />
                    </div>
                  </div>
                ) : (
                  <div className="media-container image">
                    <img src={getMediaUrl(post)} alt={post.title} className="media-thumbnail" />
                    <div className="media-overlay">
                      <Image size={24} />
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {post.hashtags && post.hashtags.length > 0 && (
              <div className="post-tags">
                {post.hashtags.map((tag, index) => (
                  <span key={index} className="tag">#{tag}</span>
                ))}
              </div>
            )}
          </div>

          <div className="post-footer">
            <div className="post-stats">
              <span className="stat">
                <Heart size={14} />
                {post.likes?.length || 0}
              </span>
              <span className="stat">
                <MessageCircle size={14} />
                {post.comments?.length || 0}
              </span>
            </div>
            
            <button 
              className={`unsave-btn ${isSaved ? 'saved' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                handleUnsave(post._id);
              }}
            >
              <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="saved-content">
      <header className="saved-content-header">
        <div className="header-content">
          <button 
            className="back-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={24} />
          </button>
          <div className="header-text">
            <h1>Saved Content</h1>
            <p>Posts you've saved for later</p>
          </div>
        </div>
      </header>

      <div className="saved-content-container">
        {isLoading ? (
          <div className="loader-container">
            <div className="loader"></div>
            <p>Loading saved content...</p>
          </div>
        ) : savedPosts.length > 0 ? (
          <div className="saved-posts-grid">
            {savedPosts.map(post => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <div className="no-saved-content">
            <Bookmark size={80} className="empty-icon" />
            <h3>No saved content yet</h3>
            <p>Save posts you find interesting to see them here.</p>
            <button 
              className="browse-btn"
              onClick={() => navigate('/dashboard/feed')}
            >
              Browse Posts
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedContent;