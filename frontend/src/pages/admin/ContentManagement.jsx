import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import API from '../../utils/api';
import '../Admin.css';

const ContentManagement = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();
  const location = useLocation();
  const { user: adminUser, logout } = useUser();

  useEffect(() => {
    fetchPosts();
  }, [currentPage, searchTerm]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await API.get(`/admin/posts?page=${currentPage}&limit=10&search=${searchTerm}`);
      setPosts(response.data.posts);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await API.delete(`/admin/posts/${postId}`);
        fetchPosts();
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const NavItem = ({ icon, label, path, active }) => (
    <button 
      className={`nav-btn ${active ? 'active' : ''}`}
      onClick={() => navigate(path)}
    >
      <span className="nav-icon">{icon}</span>
      <span className="nav-label">{label}</span>
      {active && <div className="active-indicator"></div>}
    </button>
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading && posts.length === 0) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Loading Content...</p>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon">⚡</div>
            <div className="logo-text">
              <h2>Creonix</h2>
              <p>Admin Panel</p>
            </div>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <NavItem icon="📊" label="Dashboard" path="/admin" active={false} />
          <NavItem icon="👥" label="User Management" path="/admin/users" active={false} />
          <NavItem icon="📱" label="Content Management" path="/admin/content" active={true} />
          <NavItem icon="⚠️" label="Reported Content" path="/admin/reports" active={false} />
          <NavItem icon="💼" label="Job Management" path="/admin/jobs" active={false} />
          <NavItem icon="📈" label="Analytics" path="/admin/analytics" active={false} />
        </nav>

        <div className="sidebar-footer">
          <div className="admin-user-info">
            <p><strong>{adminUser?.username}</strong></p>
            <p className="user-role">Administrator</p>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <span className="logout-icon">🚪</span>
            Logout
          </button>
        </div>
      </div>

      <div className="admin-main">
        <div className="page-header">
          <h1>Content Management</h1>
          <p>Manage and moderate all platform content</p>
        </div>

        <div className="content-toolbar">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
        </div>

        <div className="content-grid">
          {posts.map(post => (
            <div key={post._id} className="content-card">
              <div className="content-header">
                <div className="content-type">
                  {post.type === 'photo' ? '📷' : post.type === 'video' ? '🎬' : '📄'}
                </div>
                <div className="content-meta">
                  <h4 className="content-title">{post.title}</h4>
                  <p className="content-author">by {post.author?.username}</p>
                </div>
              </div>
              
              <div className="content-body">
                <p className="content-description">
                  {post.description.length > 120 
                    ? `${post.description.substring(0, 120)}...` 
                    : post.description
                  }
                </p>
              </div>

              <div className="content-stats">
                <div className="stat">
                  <span className="stat-icon">👍</span>
                  <span>{post.likes || 0}</span>
                </div>
                <div className="stat">
                  <span className="stat-icon">💬</span>
                  <span>{post.comments || 0}</span>
                </div>
                <div className="stat">
                  <span className="stat-icon">👁️</span>
                  <span>{post.views || 0}</span>
                </div>
                <div className="stat">
                  <span className="stat-icon">📅</span>
                  <span>{formatDate(post.createdAt)}</span>
                </div>
              </div>

              <div className="content-actions">
                <button 
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDeletePost(post._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {posts.length === 0 && !loading && (
          <div className="empty-state">
            <div className="empty-icon">📱</div>
            <h3>No posts found</h3>
            <p>No posts match your search criteria.</p>
          </div>
        )}

        <div className="pagination">
          <button 
            className="btn btn-sm" 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previous
          </button>
          <span>Page {currentPage} of {totalPages}</span>
          <button 
            className="btn btn-sm" 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContentManagement;