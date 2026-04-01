import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import API from '../../utils/api';
import '../Admin.css';

const JobManagement = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();
  const location = useLocation();
  const { user: adminUser, logout } = useUser();

  useEffect(() => {
    fetchJobs();
  }, [currentPage, searchTerm]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await API.get(`/admin/jobs?page=${currentPage}&limit=10&search=${searchTerm}`);
      setJobs(response.data.jobs);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await API.delete(`/admin/jobs/${jobId}`);
        fetchJobs();
      } catch (error) {
        console.error('Error deleting job:', error);
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const getDaysUntilDeadline = (deadline) => {
    const now = new Date();
    const diff = new Date(deadline) - now;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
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

  if (loading && jobs.length === 0) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Loading Jobs...</p>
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
          <NavItem icon="📱" label="Content Management" path="/admin/content" active={false} />
          <NavItem icon="⚠️" label="Reported Content" path="/admin/reports" active={false} />
          <NavItem icon="💼" label="Job Management" path="/admin/jobs" active={true} />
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
          <h1>Job Management</h1>
          <p>Monitor and manage job postings on the platform</p>
        </div>

        <div className="content-toolbar">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
        </div>

        <div className="content-grid">
          {jobs.map(job => {
            const daysUntilDeadline = getDaysUntilDeadline(job.deadline);
            const deadlineColor = daysUntilDeadline <= 3 ? '#ef4444' : daysUntilDeadline <= 7 ? '#f59e0b' : '#10b981';
            
            return (
              <div key={job._id} className="content-card job-card">
                <div className="job-header">
                  <div className="job-category">
                    💼
                  </div>
                  <div className="job-meta">
                    <h4 className="job-title">{job.title}</h4>
                    <div className="job-client">
                      by {job.client?.username}
                    </div>
                  </div>
                  <span className="job-status">
                    {job.status}
                  </span>
                </div>
                
                <div className="job-body">
                  <p className="job-description">
                    {job.description.length > 120 
                      ? `${job.description.substring(0, 120)}...` 
                      : job.description
                    }
                  </p>
                </div>

                <div className="job-stats">
                  <div className="job-stat">
                    <span className="stat-label">Budget:</span>
                    <span className="stat-value">${job.budget}</span>
                  </div>
                  <div className="job-stat">
                    <span className="stat-label">Deadline:</span>
                    <span 
                      className="stat-value deadline"
                      style={{ color: deadlineColor }}
                    >
                      {daysUntilDeadline > 0 ? `${daysUntilDeadline} days` : 'Expired'}
                    </span>
                  </div>
                </div>

                <div className="job-actions">
                  <button 
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDeleteJob(job._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {jobs.length === 0 && !loading && (
          <div className="empty-state">
            <div className="empty-icon">💼</div>
            <h3>No jobs found</h3>
            <p>No jobs match your search criteria.</p>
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

export default JobManagement;