import React, { useState, useEffect } from "react";
import { X, Trash2, Eye, Download, Filter, Search, Bookmark, Heart, MessageCircle, Calendar } from "lucide-react";
import api from "../utils/api";
import "./ManagePosts.css";

const ManagePosts = ({ isOpen, onClose }) => {
  const [savedPosts, setSavedPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [loading, setLoading] = useState(false);
  const [selectedPosts, setSelectedPosts] = useState(new Set());

  useEffect(() => {
    if (isOpen) {
      fetchSavedPosts();
    }
  }, [isOpen]);

  useEffect(() => {
    filterPosts();
  }, [savedPosts, searchTerm, filterType]);

  const fetchSavedPosts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/saved-posts/listings");
      setSavedPosts(res.data.savedPosts || []);
    } catch (err) {
      console.error("Fetch saved posts error:", err);
    } finally {
      setLoading(false);
    }
  };

  const filterPosts = () => {
    let filtered = savedPosts;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(post => 
        post.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply type filter
    if (filterType !== "all") {
      filtered = filtered.filter(post => post.type === filterType);
    }

    setFilteredPosts(filtered);
  };

  const handleUnsave = async (postId) => {
    try {
      await api.post(`/saved-posts/save/${postId}`);
      setSavedPosts(prev => prev.filter((post) => post._id !== postId));
      setSelectedPosts(prev => {
        const newSelected = new Set(prev);
        newSelected.delete(postId);
        return newSelected;
      });
    } catch (err) {
      console.error("Unsave post error:", err);
    }
  };

  const handleBulkUnsave = async () => {
    if (selectedPosts.size === 0) return;

    try {
      const unsavePromises = Array.from(selectedPosts).map(postId => 
        api.post(`/saved-posts/save/${postId}`)
      );
      
      await Promise.all(unsavePromises);
      setSavedPosts(prev => prev.filter(post => !selectedPosts.has(post._id)));
      setSelectedPosts(new Set());
    } catch (err) {
      console.error("Bulk unsave error:", err);
    }
  };

  const handleSelectAll = () => {
    if (selectedPosts.size === filteredPosts.length) {
      setSelectedPosts(new Set());
    } else {
      setSelectedPosts(new Set(filteredPosts.map(post => post._id)));
    }
  };

  const handleSelectPost = (postId) => {
    const newSelected = new Set(selectedPosts);
    if (newSelected.has(postId)) {
      newSelected.delete(postId);
    } else {
      newSelected.add(postId);
    }
    setSelectedPosts(newSelected);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="manage-posts-overlay">
      <div className="manage-posts-modal">
        {/* Header */}
        <div className="manage-posts-header">
          <div className="header-content">
            <Bookmark size={24} className="bookmark-icon" />
            <div>
              <h2>Saved Posts</h2>
              <p>Manage your collection of inspiring content</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {/* Toolbar */}
        <div className="manage-posts-toolbar">
          <div className="search-section">
            <div className="search-input-wrapper">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Search saved posts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${filterType === "all" ? "active" : ""}`}
                onClick={() => setFilterType("all")}
              >
                All Posts
              </button>
              <button 
                className={`filter-btn ${filterType === "image" ? "active" : ""}`}
                onClick={() => setFilterType("image")}
              >
                Images
              </button>
              <button 
                className={`filter-btn ${filterType === "video" ? "active" : ""}`}
                onClick={() => setFilterType("video")}
              >
                Videos
              </button>
            </div>
          </div>

          {selectedPosts.size > 0 && (
            <div className="bulk-actions">
              <span className="selected-count">
                {selectedPosts.size} selected
              </span>
              <button 
                className="bulk-unsave-btn"
                onClick={handleBulkUnsave}
              >
                <Trash2 size={16} />
                Unsave Selected
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="manage-posts-content">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading your saved posts...</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📚</div>
              <h3>No saved posts found</h3>
              <p>
                {searchTerm || filterType !== "all" 
                  ? "Try adjusting your search or filters"
                  : "Start saving posts that inspire you!"
                }
              </p>
            </div>
          ) : (
            <>
              {/* Selection Header */}
              <div className="selection-header">
                <label className="select-all-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedPosts.size === filteredPosts.length && filteredPosts.length > 0}
                    onChange={handleSelectAll}
                  />
                  <span>Select All</span>
                </label>
                <span className="posts-count">
                  {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'} found
                </span>
              </div>

              {/* Posts Grid */}
              <div className="posts-grid">
                {filteredPosts.map((post) => (
                  <div 
                    key={post._id} 
                    className={`post-card ${selectedPosts.has(post._id) ? "selected" : ""}`}
                  >
                    <div className="post-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedPosts.has(post._id)}
                        onChange={() => handleSelectPost(post._id)}
                      />
                    </div>

                    <div className="post-media">
                      {post.mediaType === "video" ? (
                        <video className="media-preview">
                          <source src={post.mediaUrl} type="video/mp4" />
                        </video>
                      ) : (
                        <img 
                          src={post.mediaUrl || "https://via.placeholder.com/300x200?text=No+Image"} 
                          alt={post.title}
                          className="media-preview"
                        />
                      )}
                      <div className="media-badge">
                        {post.mediaType === "video" ? "🎥 Video" : "🖼️ Image"}
                      </div>
                    </div>

                    <div className="post-content">
                      <h4 className="post-title">{post.title || "Untitled Post"}</h4>
                      <p className="post-description">
                        {post.description || "No description available"}
                      </p>
                      
                      <div className="post-meta">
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
                        <span className="post-date">
                          <Calendar size={14} />
                          {formatDate(post.createdAt)}
                        </span>
                      </div>

                      <div className="post-tags">
                        {(post.hashtags || []).slice(0, 3).map((tag, index) => (
                          <span key={index} className="tag">#{tag}</span>
                        ))}
                        {(post.hashtags || []).length > 3 && (
                          <span className="tag-more">+{(post.hashtags || []).length - 3} more</span>
                        )}
                      </div>
                    </div>

                    <div className="post-actions">
                      <button 
                        className="action-btn view-btn"
                        title="View post"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="action-btn unsave-btn"
                        onClick={() => handleUnsave(post._id)}
                        title="Unsave post"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="manage-posts-footer">
          <div className="footer-info">
            <p>
              💡 <strong>Pro Tip:</strong> Use saved posts to keep track of inspiration and reference material for your projects.
            </p>
          </div>
          <button className="export-btn">
            <Download size={16} />
            Export Collection
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManagePosts;