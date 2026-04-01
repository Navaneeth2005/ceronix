import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Search, Filter, Grid, List, MapPin, Calendar, 
  Users, Heart, MessageCircle, Bookmark, Share,
  TrendingUp, Clock, Zap, Sparkles
} from "lucide-react";
import { useUser } from '../context/UserContext';
import api from "../utils/api";
import "./Explore.css";

const Explore = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [searchQuery, setSearchQuery] = useState("");
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [trendingTags, setTrendingTags] = useState([]);

  useEffect(() => {
    fetchPosts();
    fetchTrendingTags();
  }, []);

  useEffect(() => {
    filterPosts();
  }, [searchQuery, posts, activeFilter]);

  const fetchPosts = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/posts/feed");
      if (response.data.success) {
        setPosts(response.data.posts || []);
      } else {
        setPosts(generateMockPosts());
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
      setPosts(generateMockPosts());
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTrendingTags = () => {
    // Mock trending tags - replace with actual API call
    const tags = [
      { tag: "webdesign", count: 1423 },
      { tag: "javascript", count: 1287 },
      { tag: "reactjs", count: 1156 },
      { tag: "uiux", count: 987 },
      { tag: "freelance", count: 856 },
      { tag: "coding", count: 743 },
      { tag: "design", count: 689 },
      { tag: "development", count: 567 }
    ];
    setTrendingTags(tags);
  };

  const filterPosts = () => {
    let filtered = [...posts];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(post => 
        post.title?.toLowerCase().includes(query) ||
        post.description?.toLowerCase().includes(query) ||
        post.userId?.username?.toLowerCase().includes(query) ||
        post.hashtags?.some(tag => tag.toLowerCase().includes(query)) ||
        post.userId?.tagline?.toLowerCase().includes(query)
      );
    }

    // Filter by active filter
    if (activeFilter === "trending") {
      filtered = filtered.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
    } else if (activeFilter === "recent") {
      filtered = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (activeFilter === "popular") {
      filtered = filtered.sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0));
    }

    setFilteredPosts(filtered);
  };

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
        hashtags: ["design", "portfolio", "webdev", "react", "javascript"]
      },
      {
        _id: "2",
        title: "Mobile App UI Design",
        description: "Working on a new fitness tracking app UI. Focus on clean design and user experience. #UI #UX #MobileDesign",
        userId: {
          _id: "user2",
          username: "ui_expert",
          photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
          tagline: "Product Designer",
          location: "New York, NY"
        },
        mediaUrl: "/uploads/mobile-app-design.jpg",
        mediaType: "photo",
        likes: [{ _id: "user1", username: "sarah_designer" }, { _id: "user3", username: "jane_smith" }, { _id: "user5", username: "design_lover" }],
        comments: [],
        saves: [{ _id: "user1", username: "sarah_designer" }, { _id: "user3", username: "jane_smith" }],
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        hashtags: ["ui", "ux", "mobiledesign", "fitness", "appdesign"]
      },
      {
        _id: "3",
        title: "JavaScript Tips & Tricks",
        description: "Sharing some advanced JavaScript patterns that every developer should know. From closures to async/await patterns. #JavaScript #WebDev #Programming",
        userId: {
          _id: "user3",
          username: "code_master",
          photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
          tagline: "Full Stack Developer",
          location: "Remote"
        },
        mediaUrl: null,
        mediaType: "text",
        likes: [{ _id: "user2", username: "ui_expert" }, { _id: "user4", username: "tech_guru" }, { _id: "user6", username: "js_fan" }],
        comments: [
          { 
            _id: "comment2",
            userId: { 
              _id: "user4",
              username: "tech_guru", 
              photo: "https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?w=32&h=32&fit=crop&crop=face" 
            }, 
            content: "Great tips! Especially about the closure patterns.",
            createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
          }
        ],
        saves: [{ _id: "user2", username: "ui_expert" }, { _id: "user5", username: "design_lover" }],
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        hashtags: ["javascript", "webdev", "programming", "coding", "tips"]
      }
    ];
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleTagClick = (tag) => {
    setSearchQuery(tag);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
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
    const isLiked = post.likes?.some(like => like._id === user?._id);
    const isSaved = post.saves?.some(save => save._id === user?._id);

    const handleUserClick = () => {
      if (post.userId?._id === user?._id) {
        navigate('/profile-display');
      } else {
        navigate(`/user/${post.userId?._id}`);
      }
    };

    return (
      <div className="explore-post-card">
        <div className="post-header">
          <div className="user-info">
            <div className="user-avatar-container" onClick={handleUserClick}>
              <img 
                src={post.userId?.photo || `https://via.placeholder.com/40/8b5cf6/ffffff?text=${post.userId?.username?.charAt(0) || 'U'}`}
                alt={post.userId?.username}
                className="user-avatar"
              />
            </div>
            <div className="user-details">
              <div className="user-main">
                <h4>{post.userId?.username || "Unknown User"}</h4>
                <span className="post-time">{formatTime(post.createdAt)}</span>
              </div>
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
        </div>

        <div className="post-content">
          {post.title && <h3 className="post-title">{post.title}</h3>}
          <p className="post-description">{post.description}</p>
          
          {post.mediaUrl && post.mediaType === 'photo' && (
            <div className="post-media">
              <img src={post.mediaUrl} alt="Post content" className="media-image" />
            </div>
          )}
          
          {post.hashtags && post.hashtags.length > 0 && (
            <div className="post-tags">
              {post.hashtags.map((tag, index) => (
                <span 
                  key={index} 
                  className="tag"
                  onClick={() => handleTagClick(tag)}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="post-footer">
          <div className="post-stats">
            <span><Heart size={14} /> {post.likes?.length || 0}</span>
            <span><MessageCircle size={14} /> {post.comments?.length || 0}</span>
            <span><Bookmark size={14} /> {post.saves?.length || 0}</span>
          </div>
        </div>
      </div>
    );
  };

  const GridView = () => (
    <div className="posts-grid">
      {filteredPosts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );

  const ListView = () => (
    <div className="posts-list">
      {filteredPosts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );

  return (
    <div className="explore-page">
      {/* Header */}
      <div className="explore-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Explore Creative Content</h1>
            <p>Discover amazing work from talented creators worldwide</p>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="search-section">
        <div className="search-container-large">
          <div className="search-input-container">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search posts, creators, hashtags, skills..."
              className="search-input-large"
            />
            {searchQuery && (
              <button className="clear-search-btn" onClick={handleClearSearch}>
                ×
              </button>
            )}
          </div>
          <button className="filter-btn">
            <Filter size={18} />
            Filters
          </button>
        </div>

        {/* Quick Filters */}
        <div className="quick-filters">
          <button 
            className={`filter-btn-quick ${activeFilter === "all" ? "active" : ""}`}
            onClick={() => setActiveFilter("all")}
          >
            <Sparkles size={16} />
            All
          </button>
          <button 
            className={`filter-btn-quick ${activeFilter === "trending" ? "active" : ""}`}
            onClick={() => setActiveFilter("trending")}
          >
            <TrendingUp size={16} />
            Trending
          </button>
          <button 
            className={`filter-btn-quick ${activeFilter === "recent" ? "active" : ""}`}
            onClick={() => setActiveFilter("recent")}
          >
            <Clock size={16} />
            Recent
          </button>
          <button 
            className={`filter-btn-quick ${activeFilter === "popular" ? "active" : ""}`}
            onClick={() => setActiveFilter("popular")}
          >
            <Zap size={16} />
            Popular
          </button>
        </div>

        {/* View Toggle */}
        <div className="view-controls">
          <button 
            className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => setViewMode("grid")}
          >
            <Grid size={18} />
          </button>
          <button 
            className={`view-btn ${viewMode === "list" ? "active" : ""}`}
            onClick={() => setViewMode("list")}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      <div className="explore-content">
        {/* Trending Tags */}
        <div className="trending-section">
          <h3>Trending Tags</h3>
          <div className="trending-tags">
            {trendingTags.map((tagObj, index) => (
              <button
                key={index}
                className="trending-tag"
                onClick={() => handleTagClick(tagObj.tag)}
              >
                <span className="tag-name">#{tagObj.tag}</span>
                <span className="tag-count">{tagObj.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Results Info */}
        <div className="results-info">
          <h2>
            {searchQuery ? `Search results for "${searchQuery}"` : "Discover Content"}
          </h2>
          <p>{filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'} found</p>
        </div>

        {/* Posts */}
        {isLoading ? (
          <div className="loader-container">
            <div className="loader"></div>
            <p>Discovering amazing content...</p>
          </div>
        ) : filteredPosts.length > 0 ? (
          viewMode === "grid" ? <GridView /> : <ListView />
        ) : (
          <div className="no-results">
            <div className="no-results-icon">
              <Search size={48} />
            </div>
            <h3>No posts found</h3>
            <p>
              {searchQuery 
                ? `No results found for "${searchQuery}". Try different keywords or browse trending tags.`
                : "No posts available at the moment. Check back later for new content!"
              }
            </p>
            {searchQuery && (
              <button className="clear-search-large" onClick={handleClearSearch}>
                Clear Search
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;