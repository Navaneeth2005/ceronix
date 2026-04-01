import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import API from '../utils/api';
import '../Admin.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useUser();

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

  const StatCard = ({ icon, value, label, change, trend }) => (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <h3>{typeof value === 'number' ? value.toLocaleString() : value}</h3>
        <p>{label}</p>
        {change && (
          <span className={`trend ${trend}`}>
            {change} {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→'}
          </span>
        )}
      </div>
      <div className="stat-glow"></div>
    </div>
  );

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        const statsResponse = await API.get('/admin/stats');
        setStats(statsResponse.data);

        const mockActivities = [
          { id: 1, user: 'john_doe', action: 'user_registered', target: 'New user registration', time: new Date(Date.now() - 5 * 60 * 1000) },
          { id: 2, user: 'jane_smith', action: 'created_post', target: 'Amazing Photography Work', time: new Date(Date.now() - 12 * 60 * 1000) },
          { id: 3, user: 'admin', action: 'banned_user', target: 'spam_account', time: new Date(Date.now() - 25 * 60 * 1000) },
          { id: 4, user: 'mike_wilson', action: 'posted_job', target: 'Video Editor Needed', time: new Date(Date.now() - 45 * 60 * 1000) },
          { id: 5, user: 'sarah_jones', action: 'job_applied', target: 'Logo Design Project', time: new Date(Date.now() - 2 * 60 * 60 * 1000) }
        ];
        setRecentActivity(mockActivities);
      } catch (error) {
        console.error('Error fetching admin data:', error);
        setStats({
          totalUsers: 0,
          totalPosts: 0,
          totalJobs: 0,
          reportedContent: 0,
          revenue: 0,
          bannedUsers: 0,
          activeUsers: 0,
          activeJobs: 0,
          totalApplications: 0
        });
        setRecentActivity([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getActionIcon = (action) => {
    const icons = {
      created_post: '📝',
      reported_content: '⚠️',
      banned_user: '🔒',
      posted_job: '💼',
      completed_project: '✅',
      user_registered: '👤',
      job_applied: '📨'
    };
    return icons[action] || '🔔';
  };

  const formatTime = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Loading Admin Dashboard...</p>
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
          <NavItem icon="📊" label="Dashboard" path="/admin" active={location.pathname === '/admin'} />
          <NavItem icon="👥" label="User Management" path="/admin/users" active={location.pathname === '/admin/users'} />
          <NavItem icon="📱" label="Content Management" path="/admin/content" active={location.pathname === '/admin/content'} />
          <NavItem icon="⚠️" label="Reported Content" path="/admin/reports" active={location.pathname === '/admin/reports'} />
          <NavItem icon="💼" label="Job Management" path="/admin/jobs" active={location.pathname === '/admin/jobs'} />
          <NavItem icon="📈" label="Analytics" path="/admin/analytics" active={location.pathname === '/admin/analytics'} />
        </nav>

        <div className="sidebar-footer">
          <div className="admin-user-info">
            <p><strong>{user?.username}</strong></p>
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
          <h1>Admin Dashboard</h1>
          <p>Welcome back, {user?.username}! Here's what's happening with your platform today.</p>
        </div>

        <div className="stats-grid">
          <StatCard 
            icon="👥" 
            value={stats.totalUsers || 0} 
            label="Total Users" 
            change="+12.5%" 
            trend="up"
          />
          <StatCard 
            icon="📱" 
            value={stats.totalPosts || 0} 
            label="Total Posts" 
            change="+8.3%" 
            trend="up"
          />
          <StatCard 
            icon="💼" 
            value={stats.totalJobs || 0} 
            label="Total Jobs" 
            change="+15.2%" 
            trend="up"
          />
          <StatCard 
            icon="⚠️" 
            value={stats.reportedContent || 0} 
            label="Pending Reports" 
            change="-5.7%" 
            trend="down"
          />
          <StatCard 
            icon="📨" 
            value={stats.totalApplications || 0} 
            label="Total Applications" 
            change="+18.3%" 
            trend="up"
          />
          <StatCard 
            icon="🔒" 
            value={stats.bannedUsers || 0} 
            label="Banned Users" 
            change="+2.1%" 
            trend="neutral"
          />
        </div>

        <div className="dashboard-content">
          <div className="quick-actions-section">
            <h3>Quick Actions</h3>
            <div className="quick-actions-grid">
              <div className="quick-action-card" onClick={() => navigate('/admin/users')}>
                <div className="action-icon">👥</div>
                <h4>Manage Users</h4>
                <p>View and manage all users</p>
              </div>
              <div className="quick-action-card" onClick={() => navigate('/admin/reports')}>
                <div className="action-icon">⚠️</div>
                <h4>Review Reports</h4>
                <p>Handle reported content</p>
              </div>
              <div className="quick-action-card" onClick={() => navigate('/admin/jobs')}>
                <div className="action-icon">💼</div>
                <h4>Manage Jobs</h4>
                <p>Monitor job postings</p>
              </div>
              <div className="quick-action-card" onClick={() => navigate('/admin/content')}>
                <div className="action-icon">📱</div>
                <h4>Content Moderation</h4>
                <p>Manage platform content</p>
              </div>
            </div>
          </div>

          <div className="recent-activity-section">
            <h3>Recent Activity</h3>
            <div className="activity-list">
              {recentActivity.length > 0 ? (
                recentActivity.map(activity => (
                  <div key={activity.id} className="activity-item">
                    <div className="activity-icon">
                      {getActionIcon(activity.action)}
                    </div>
                    <div className="activity-content">
                      <p>
                        <strong>{activity.user}</strong> {activity.action.replace('_', ' ')} 
                        <span className="activity-target"> "{activity.target}"</span>
                      </p>
                      <span className="activity-time">{formatTime(activity.time)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-activity">
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;