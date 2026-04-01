import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Home, Plus, Briefcase, User as UserIcon, MessageCircle, Bell, 
  Settings as SettingsIcon, MoreHorizontal, Bookmark, Heart, Share, 
  FileText, Users, Calendar, Activity, UserCheck, Sliders, Filter,
  Sparkles, Zap, TrendingUp, Rocket, MapPin
} from "lucide-react";
import { useUser } from '../context/UserContext';
import api from "../utils/api";
import "./Dashboard.css";

// Component imports
import CreatePost from "../components/CreatePost";
import JobPostForm from "../components/JobPostForm";
import GetHired from "../components/GetHired";
import Messages from "../components/Messages";
import SettingsForm from "../components/SettingsForm";
import ManagePosts from "../components/ManagePosts";

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useUser();
  
  // State management
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("feed");
  const [notificationCount, setNotificationCount] = useState(3);
  const [isMoreExpanded, setIsMoreExpanded] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [hoveredNav, setHoveredNav] = useState(null);
  const [pulseNotification, setPulseNotification] = useState(false);

  // Modal states
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showPostJob, setShowPostJob] = useState(false);
  const [showGetHired, setShowGetHired] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showManagePosts, setShowManagePosts] = useState(false);

  const userId = user?._id;

  // More options for circular menu
  const moreOptions = [
    { icon: UserIcon, label: "Saved Profiles" },
    { icon: Bookmark, label: "Saved Content" },
    { icon: Sliders, label: "Content Preferences" },
    { icon: UserCheck, label: "Hired Activity" },
  ];

  // Trigger notification pulse effect
  useEffect(() => {
    if (notificationCount > 0) {
      setPulseNotification(true);
      const timer = setTimeout(() => setPulseNotification(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [notificationCount]);

  // More menu toggle with animation
  const handleMoreToggle = () => {
    if (isMoreExpanded) {
      setIsClosing(true);
      setTimeout(() => {
        setIsClosing(false);
        setIsMoreExpanded(false);
      }, 400);
    } else {
      setIsMoreExpanded(true);
    }
  };

  // Fetch posts on component mount
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchPosts();
  }, [user, navigate]);

  // Data fetching functions
  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/posts/feed");
      if (res.data.success) {
        setPosts(res.data.posts || []);
      } else {
        setPosts(generateMockPosts());
      }
    } catch (err) {
      console.error("Error fetching posts:", err);
      setPosts(generateMockPosts());
    } finally {
      setIsLoading(false);
    }
  };

  // Generate mock posts for demonstration
  const generateMockPosts = () => {
    return [
      {
        _id: "1",
        title: "Amazing Portfolio Design",
        description: "Just launched my new portfolio website! Check it out and let me know what you think. Built with React and Node.js 🚀",
        userId: {
          _id: "user1",
          username: "sarah_designer",
          photo: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
          tagline: "Senior UI/UX Designer",
          location: "San Francisco, CA"
        },
        mediaUrl: "/uploads/portfolio-design.jpg",
        mediaType: "photo",
        likes: [{ _id: "user2", username: "john_doe" }, { _id: "user3", username: "jane_smith" }],
        comments: [
          { 
            _id: "comment1",
            userId: { 
              _id: "user2",
              username: "john_doe", 
              photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face" 
            }, 
            content: "Amazing work! Love the design.",
            createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
          }
        ],
        saves: [{ _id: "user4", username: "tech_guru" }],
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        hashtags: ["design", "portfolio", "webdev"]
      },
      {
        _id: "2",
        title: "AI Project Preview",
        description: "Working on an exciting new project using AI and machine learning. Can't wait to share more details soon! #AI #MachineLearning #Tech",
        userId: {
          _id: "user2",
          username: "alex_developer",
          photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
          tagline: "Full Stack Developer",
          location: "New York, NY"
        },
        mediaUrl: "/uploads/ai-project.jpg",
        mediaType: "photo",
        likes: [{ _id: "user1", username: "sarah_designer" }, { _id: "user3", username: "jane_smith" }, { _id: "user4", username: "tech_guru" }],
        comments: [
          { 
            _id: "comment3",
            userId: { 
              _id: "user1",
              username: "sarah_designer", 
              photo: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face" 
            }, 
            content: "Looking forward to seeing this!",
            createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString()
          }
        ],
        saves: [{ _id: "user3", username: "jane_smith" }],
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        hashtags: ["ai", "machinelearning", "tech"]
      }
    ];
  };

  // Navigation handler with animation
  const handleNavClick = (section) => {
    setActiveSection(section);
    
    if (section === "create-post") {
      setShowCreatePost(true);
    } else if (section === "post-job") {
      setShowPostJob(true);
    } else if (section === "get-hired") {
      setShowGetHired(true);
    } else if (section === "messages") {
      setShowMessages(true);
    } else if (section === "settings") {
      setShowSettings(true);
    } else if (section === "manage-posts") {
      setShowManagePosts(true);
    } else if (section === "profile") {
      navigate(`/profile`);
    }
  };

  // Post creation handler
  const handlePostCreated = (newPost) => {
    const postWithUser = {
      ...newPost,
      _id: Date.now().toString(),
      userId: { 
        _id: user._id, 
        username: user.username, 
        photo: user.photo,
        tagline: user.tagline,
        location: user.location
      },
      createdAt: new Date().toISOString(),
      likes: [],
      comments: [],
      saves: [],
      hashtags: newPost.hashtags || []
    };
    setPosts(prev => [postWithUser, ...prev]);
    setShowCreatePost(false);
    setActiveSection("feed");
  };

  // Job posting handler
  const handleJobPosted = (newJob) => {
    console.log("New job posted:", newJob);
    setShowPostJob(false);
    setActiveSection("feed");
  };

  // Application handler
  const handleApplicationPosted = () => {
    console.log("Application submitted");
    setShowGetHired(false);
    setActiveSection("feed");
  };

  // Like functionality with animation
  const handleLike = async (postId) => {
    setPosts(currentPosts =>
      currentPosts.map(post => {
        if (post._id === postId) {
          const isLiked = post.likes?.some(like => like._id === userId);
          const newLikes = isLiked 
            ? post.likes.filter(like => like._id !== userId)
            : [...(post.likes || []), { _id: userId, username: user.username }];
          return { ...post, likes: newLikes };
        }
        return post;
      })
    );

    try {
      await api.post(`/posts/like/${postId}`);
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  // Comment functionality
  const handleComment = async (postId, content) => {
    if (!content.trim()) return;

    const newComment = {
      _id: Date.now().toString(),
      userId: { 
        _id: userId, 
        username: user.username,
        photo: user.photo 
      },
      content: content,
      createdAt: new Date().toISOString()
    };

    setPosts(currentPosts =>
      currentPosts.map(post => {
        if (post._id === postId) {
          const updatedComments = [...(post.comments || []), newComment];
          return { ...post, comments: updatedComments };
        }
        return post;
      })
    );

    try {
      await api.post(`/posts/comment/${postId}`, { content });
    } catch (err) {
      console.error("Comment error:", err);
    }
  };

  // Save functionality
  const handleSave = async (postId) => {
    setPosts(currentPosts =>
      currentPosts.map(post => {
        if (post._id === postId) {
          const isSaved = post.saves?.some(save => save._id === userId);
          const newSaves = isSaved
            ? post.saves.filter(save => save._id !== userId)
            : [...(post.saves || []), { _id: userId, username: user.username }];
          return { ...post, saves: newSaves };
        }
        return post;
      })
    );

    try {
      await api.post(`/posts/save/${postId}`);
    } catch (err) {
      console.error("Save error:", err);
    }
  };

  // Delete post functionality
  const handleDeletePost = async (postId) => {
    try {
      await api.delete(`/posts/${postId}`);
      setPosts(currentPosts => currentPosts.filter(post => post._id !== postId));
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  // Format time function
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  // Enhanced PostCard Component with Animations
  const PostCard = ({ post, showDelete = false }) => {
    const [comment, setComment] = useState("");
    const [showComments, setShowComments] = useState(false);
    const [isLiking, setIsLiking] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    const isLiked = post.likes?.some(like => like._id === userId);
    const isSaved = post.saves?.some(save => save._id === userId);

    const handleSubmitComment = (e) => {
      e.preventDefault();
      if (comment.trim()) {
        handleComment(post._id, comment);
        setComment("");
      }
    };

    const handleUserClick = () => {
      if (post.userId?._id === userId) {
        navigate(`/profile`);
      } else {
        navigate(`/user/${post.userId?._id}`);
      }
    };

    const handleLikeWithAnimation = async () => {
      setIsLiking(true);
      await handleLike(post._id);
      setTimeout(() => setIsLiking(false), 600);
    };

    const handleSaveWithAnimation = async () => {
      setIsSaving(true);
      await handleSave(post._id);
      setTimeout(() => setIsSaving(false), 600);
    };

    const toggleComments = () => {
      setShowComments(!showComments);
    };

    return (
      <div className="post-card" data-aos="fade-up">
        <div className="post-header">
          <div className="user-info">
            <div 
              className="user-avatar-container" 
              onClick={handleUserClick}
              style={{cursor: 'pointer'}}
            >
              <img 
                src={post.userId?.photo || `https://via.placeholder.com/40/0a66c2/ffffff?text=${post.userId?.username?.charAt(0) || 'U'}`}
                alt={post.userId?.username}
                className="user-avatar"
                onError={(e) => {
                  e.target.src = `https://via.placeholder.com/40/0a66c2/ffffff?text=${post.userId?.username?.charAt(0) || 'U'}`;
                }}
              />
            </div>
            <div className="user-details">
              <div className="user-main">
                <h4>{post.userId?.username || "Unknown User"}</h4>
                <button className="hire-btn">Hire</button>
              </div>
              <div className="user-meta">
                {post.userId?.tagline && <span className="tagline">{post.userId.tagline}</span>}
                {post.userId?.location && (
                  <span className="location">
                    <MapPin size={12} />
                    {post.userId.location}
                  </span>
                )}
                <span className="timestamp">
                  <Calendar size={12} />
                  {formatTime(post.createdAt)}
                </span>
              </div>
            </div>
          </div>
          <div className="post-actions-header">
            {showDelete && (
              <button 
                className="delete-post-btn"
                onClick={() => handleDeletePost(post._id)}
                title="Delete post"
              >
                🗑️
              </button>
            )}
            <button className="post-options-btn">
              <MoreHorizontal size={20} />
            </button>
          </div>
        </div>

        <div className="post-content">
          {post.title && (
            <h3 className="post-title">{post.title}</h3>
          )}
          <p className="post-description">{post.description}</p>
          
          {post.mediaUrl && (
            <div className="post-media">
              {post.mediaType === 'video' ? (
                <video 
                  src={`http://localhost:5000${post.mediaUrl}`} 
                  controls 
                  className="media-video"
                />
              ) : (
                <img 
                  src={`http://localhost:5000${post.mediaUrl}`} 
                  alt="Post content"
                  className="media-image"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/600x400/f1f5f9/64748b?text=Image+Not+Found";
                  }}
                />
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
            <span>{post.likes?.length || 0} likes</span>
            <span>{post.comments?.length || 0} comments</span>
          </div>

          <div className="post-actions-bar">
            <button 
              className={`action-btn ${isLiked ? 'liked' : ''} ${isLiking ? 'animating' : ''}`}
              onClick={handleLikeWithAnimation}
              disabled={isLiking}
            >
              <div className="icon-container">
                <Heart size={20} className={`heart-icon ${isLiked ? 'filled' : ''}`} />
                {isLiking && <div className="pulse-effect"></div>}
              </div>
              <span>Like</span>
            </button>
            
            <button 
              className="action-btn"
              onClick={toggleComments}
            >
              <MessageCircle size={20} />
              <span>Comment</span>
            </button>
            
            <button className="action-btn">
              <Share size={20} />
              <span>Share</span>
            </button>
            
            <button 
              className={`action-btn save-btn ${isSaved ? 'saved' : ''} ${isSaving ? 'animating' : ''}`}
              onClick={handleSaveWithAnimation}
              disabled={isSaving}
            >
              <div className="icon-container">
                <Bookmark size={20} className={`bookmark-icon ${isSaved ? 'filled' : ''}`} />
                {isSaving && <div className="pulse-effect"></div>}
              </div>
              <span>Save</span>
            </button>
          </div>

          {/* Comments Section */}
          {(showComments || post.comments?.length > 0) && (
            <div className="comments-section">
              {/* Add Comment */}
              <form onSubmit={handleSubmitComment} className="add-comment">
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
                <div key={comment._id} className="comment" data-aos="fade-in">
                  <div className="comment-avatar">
                    <img 
                      src={comment.userId?.photo || `https://via.placeholder.com/24/0a66c2/ffffff?text=${comment.userId?.username?.charAt(0) || 'U'}`}
                      alt={comment.userId?.username}
                      onError={(e) => {
                        e.target.src = `https://via.placeholder.com/24/0a66c2/ffffff?text=${comment.userId?.username?.charAt(0) || 'U'}`;
                      }}
                    />
                  </div>
                  <div className="comment-content">
                    <div className="comment-header">
                      <strong>{comment.userId?.username}</strong>
                      <span>{formatTime(comment.createdAt)}</span>
                    </div>
                    <p>{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render content based on active section
  const renderContent = () => {
    switch (activeSection) {
      case "feed":
        return (
          <div className="posts-feed-container">
            {/* Animated Welcome Header */}
            <div className="welcome-header" data-aos="fade-down">
              <div className="welcome-content">
                <div className="welcome-text">
                  <h1>Welcome back, {user?.username}!
                    <span className="sparkle">✨</span>
                  </h1>
                  <p>Discover amazing content from creative professionals</p>
                </div>
                <div className="welcome-stats">
                  <div className="stat-card">
                    <TrendingUp size={20} />
                    <span>Trending</span>
                  </div>
                  <div className="stat-card">
                    <Rocket size={20} />
                    <span>New</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="posts-grid">
              {isLoading ? (
                <div className="loader-container">
                  <div className="loader"></div>
                  <p>Loading creative content...</p>
                </div>
              ) : posts.length > 0 ? (
                posts.map((post, index) => (
                  <PostCard 
                    key={post._id} 
                    post={post} 
                    data-aos="fade-up"
                    data-aos-delay={index * 100}
                  />
                ))
              ) : (
                <div className="no-posts-placeholder" data-aos="zoom-in">
                  <div className="placeholder-icon">
                    <Sparkles size={48} />
                  </div>
                  <h3>No posts yet</h3>
                  <p>Be the first to create a post or follow more users to see content here.</p>
                  <button 
                    className="create-first-post-btn"
                    onClick={() => handleNavClick("create-post")}
                  >
                    <Plus size={16} />
                    Create Your First Post
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      
      case "jobs":
        return (
          <div className="section-placeholder" data-aos="zoom-in">
            <div className="placeholder-icon">
              <Briefcase size={48} />
            </div>
            <h3>Job Listings</h3>
            <p>Browse available job opportunities and post your own.</p>
            <div className="placeholder-actions">
              <button 
                className="action-btn-primary"
                onClick={() => handleNavClick("post-job")}
              >
                <Plus size={16} />
                Post a Job
              </button>
              <button 
                className="action-btn-secondary"
                onClick={() => handleNavClick("get-hired")}
              >
                <Zap size={16} />
                Find Work
              </button>
            </div>
          </div>
        );
      
      case "my-posts":
        const userPosts = posts.filter(post => post.userId?._id === userId);
        return (
          <div className="posts-feed-container">
            <div className="section-header" data-aos="fade-down">
              <h2>My Posts</h2>
              <button 
                className="action-btn-primary"
                onClick={() => handleNavClick("create-post")}
              >
                <Plus size={16} />
                Create New Post
              </button>
            </div>
            {userPosts.length > 0 ? (
              <div className="posts-grid">
                {userPosts.map((post, index) => (
                  <PostCard 
                    key={post._id} 
                    post={post} 
                    showDelete={true}
                    data-aos="fade-up"
                    data-aos-delay={index * 100}
                  />
                ))}
              </div>
            ) : (
              <div className="no-posts-placeholder" data-aos="zoom-in">
                <div className="placeholder-icon">
                  <FileText size={48} />
                </div>
                <h3>No posts yet</h3>
                <p>You haven't created any posts yet.</p>
                <button 
                  className="create-first-post-btn"
                  onClick={() => handleNavClick("create-post")}
                >
                  <Plus size={16} />
                  Create Your First Post
                </button>
              </div>
            )}
          </div>
        );
      
      default:
        return (
          <div className="posts-feed-container">
            <div className="posts-grid">
              {posts.map((post, index) => (
                <PostCard 
                  key={post._id} 
                  post={post} 
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                />
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo" data-aos="fade-right">
            <span className="logo-text">Creonix</span>
            <div className="logo-glow"></div>
          </div>
          
          <div className="search-container" data-aos="fade-down" data-aos-delay="100">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search creators, services, skills..."
              className="search-input"
            />
            <Filter className="filter-icon" />
          </div>
          
          <button 
            className="get-hired-btn" 
            onClick={() => handleNavClick("get-hired")}
            data-aos="fade-left"
            data-aos-delay="200"
          >
            <Users size={16} />
            Get Hired
          </button>
          
          <div className="header-actions" data-aos="fade-left" data-aos-delay="300">
            <button 
              className={`notification-btn ${pulseNotification ? 'pulse' : ''}`}
              onClick={() => handleNavClick("messages")}
            >
              <Bell size={20} />
              {notificationCount > 0 && (
                <span className="notification-badge">{notificationCount}</span>
              )}
            </button>
            
            <div 
              className="profile-btn" 
              onClick={() => handleNavClick("profile")}
            >
              <img 
                src={user?.photo || `https://via.placeholder.com/32/0a66c2/ffffff?text=${user?.username?.charAt(0) || 'U'}`}
                alt={user?.username}
                className="profile-avatar"
              />
              <span>Profile</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="main-layout">
        {/* Left Sidebar - Fixed */}
        <aside className="left-sidebar">
          <div className="navigation-section" data-aos="fade-right">
            <h3 className="section-title">Navigation</h3>
            <nav className="nav-menu">
              {[
                { icon: Home, label: "Feed", section: "feed" },
                { icon: Plus, label: "Create Post", section: "create-post" },
                { icon: Briefcase, label: "Post Job", section: "post-job" },
                { icon: FileText, label: "My Posts", section: "my-posts" },
                { icon: Calendar, label: "Job Listings", section: "jobs" }
              ].map((item, index) => (
                <button 
                  key={item.section}
                  className={`nav-item ${activeSection === item.section ? "active" : ""} ${hoveredNav === item.section ? "hovered" : ""}`}
                  onClick={() => handleNavClick(item.section)}
                  onMouseEnter={() => setHoveredNav(item.section)}
                  onMouseLeave={() => setHoveredNav(null)}
                  data-aos="fade-right"
                  data-aos-delay={index * 100}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                  {hoveredNav === item.section && (
                    <div className="nav-hover-effect"></div>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Hire Now Card */}
          <div className="hire-now-card" data-aos="zoom-in" data-aos-delay="200">
            <div className="hire-card-content">
              <div className="hire-icon">
                <Users size={24} />
              </div>
              <h3>HIRE NOW</h3>
              <p>Premium Service</p>
              <p className="hire-description">
                Skip the queue and connect with top-rated professionals for your project needs
              </p>
              <button 
                className="start-hiring-btn"
                onClick={() => handleNavClick("get-hired")}
              >
                Start Hiring
              </button>
            </div>
            <div className="card-glow"></div>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions-section" data-aos="fade-right" data-aos-delay="300">
            <h3 className="section-title">Quick Actions</h3>
            <div className="quick-actions-grid">
              {[
                { icon: MessageCircle, label: "Messages", action: "messages", badge: notificationCount },
                { icon: Bell, label: "Manage Posts", action: "manage-posts" },
                { icon: SettingsIcon, label: "Settings", action: "settings" },
                { icon: Activity, label: "Activity", action: "activity" }
              ].map((item, index) => (
                <button 
                  key={item.action}
                  className="quick-action-item"
                  onClick={() => handleNavClick(item.action)}
                  data-aos="zoom-in"
                  data-aos-delay={index * 100}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                  {item.badge > 0 && (
                    <span className="action-badge">{item.badge}</span>
                  )}
                </button>
              ))}
            </div>

            {/* More Menu */}
            <div className="more-menu-container">
              <button
                className={`more-toggle ${isMoreExpanded ? "expanded" : ""}`}
                onClick={handleMoreToggle}
                data-aos="zoom-in"
                data-aos-delay="400"
              >
                <MoreHorizontal size={20} />
              </button>
              
              <div className={`more-options-wheel ${isMoreExpanded ? "expanded" : ""} ${isClosing ? "closing" : ""}`}>
                {moreOptions.map((item, index) => (
                  <button
                    key={index}
                    className="more-option-item"
                    style={{ "--index": index }}
                    onClick={() => console.log(`Clicked: ${item.label}`)}
                  >
                    <item.icon size={18} />
                    <span className="option-tooltip">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content - Scrollable */}
        <main className="main-content">
          {renderContent()}
        </main>

        {/* Right Sidebar - Fixed */}
        <aside className="right-sidebar">
          <div className="sidebar-widget" data-aos="fade-left" data-aos-delay="100">
            <h3>Trending Tags</h3>
            <div className="tags-list">
              {['webdesign', 'javascript', 'reactjs', 'uiux', 'freelance', 'coding', 'design', 'development'].map((tag, index) => (
                <span 
                  key={tag} 
                  className="tag"
                  data-aos="fade-left"
                  data-aos-delay={index * 50}
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
          
          <div className="sidebar-widget" data-aos="fade-left" data-aos-delay="200">
            <h3>Suggested Creators</h3>
            <div className="suggested-users">
              {[
                { 
                  name: "jane_designer", 
                  title: "UI/UX Designer", 
                  photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face" 
                },
                { 
                  name: "tech_guru", 
                  title: "Full Stack Dev", 
                  photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=32&h=32&fit=crop&crop=face" 
                }
              ].map((user, index) => (
                <div 
                  key={user.name} 
                  className="suggested-user"
                  data-aos="fade-left"
                  data-aos-delay={index * 100}
                >
                  <img src={user.photo} alt={user.name} />
                  <div className="user-info">
                    <span className="username">{user.name}</span>
                    <span className="user-title">{user.title}</span>
                  </div>
                  <button className="follow-btn">Follow</button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Modals */}
      {showCreatePost && (
        <CreatePost 
          isOpen={showCreatePost} 
          onClose={() => {
            setShowCreatePost(false);
            setActiveSection("feed");
          }} 
          onPostCreated={handlePostCreated} 
        />
      )}
      
      {showPostJob && (
        <JobPostForm 
          isOpen={showPostJob} 
          onClose={() => {
            setShowPostJob(false);
            setActiveSection("feed");
          }} 
          onJobPosted={handleJobPosted} 
        />
      )}
      
      {showGetHired && (
        <GetHired 
          isOpen={showGetHired} 
          onClose={() => {
            setShowGetHired(false);
            setActiveSection("feed");
          }}
          onApplicationPosted={handleApplicationPosted}
        />
      )}
      
      {showMessages && (
        <Messages 
          isOpen={showMessages} 
          onClose={() => {
            setShowMessages(false);
            setNotificationCount(0);
          }} 
        />
      )}
      
      {showSettings && (
        <SettingsForm 
          isOpen={showSettings} 
          onClose={() => setShowSettings(false)} 
        />
      )}
      
      {showManagePosts && (
        <ManagePosts 
          isOpen={showManagePosts} 
          onClose={() => setShowManagePosts(false)} 
        />
      )}
    </div>
  );
}

export default Dashboard;