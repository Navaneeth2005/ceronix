import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import API from '../../utils/api';
import '../Admin.css';

const ReportedContent = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();
  const location = useLocation();
  const { user: adminUser, logout } = useUser();

  useEffect(() => {
    fetchReports();
  }, [currentPage, filterStatus]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const endpoint = filterStatus === 'all' 
        ? `/admin/reports?page=${currentPage}&limit=10`
        : `/admin/reports?page=${currentPage}&limit=10&status=${filterStatus}`;
      
      const response = await API.get(endpoint);
      setReports(response.data.reports);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveReport = async (reportId) => {
    try {
      await API.put(`/admin/reports/${reportId}/resolve`);
      fetchReports();
    } catch (error) {
      console.error('Error resolving report:', error);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      investigating: '#3b82f6',
      resolved: '#10b981',
      dismissed: '#6b7280'
    };
    return colors[status] || '#6b7280';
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

  if (loading && reports.length === 0) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Loading Reports...</p>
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
          <NavItem icon="⚠️" label="Reported Content" path="/admin/reports" active={true} />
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
          <h1>Reported Content</h1>
          <p>Review and take action on reported content</p>
        </div>

        <div className="content-toolbar">
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              All Reports
            </button>
            <button 
              className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
              onClick={() => setFilterStatus('pending')}
            >
              Pending
            </button>
            <button 
              className={`filter-btn ${filterStatus === 'resolved' ? 'active' : ''}`}
              onClick={() => setFilterStatus('resolved')}
            >
              Resolved
            </button>
          </div>
        </div>

        <div className="content-table">
          <table>
            <thead>
              <tr>
                <th>Report Type</th>
                <th>Reporter</th>
                <th>Reported User</th>
                <th>Status</th>
                <th>Reported</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(report => (
                <tr key={report._id} className="report-row">
                  <td>
                    <div className="report-type">
                      <strong>{report.type}</strong>
                      <div className="report-preview">
                        {report.content?.substring(0, 50)}...
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="user-info">
                      <img 
                        src="/default-avatar.png" 
                        alt={report.reporter?.username}
                        className="user-avatar"
                      />
                      <div>
                        <div className="username">{report.reporter?.username}</div>
                        <div className="user-email">{report.reporter?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="user-info">
                      <img 
                        src="/default-avatar.png" 
                        alt={report.reportedUser?.username}
                        className="user-avatar"
                      />
                      <div>
                        <div className="username">{report.reportedUser?.username}</div>
                        <div className="user-email">{report.reportedUser?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(report.status) }}
                    >
                      {report.status}
                    </span>
                  </td>
                  <td>
                    <div className="time-info">
                      <div>{formatDate(report.createdAt)}</div>
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      {report.status !== 'resolved' && (
                        <button 
                          className="btn btn-sm btn-success"
                          onClick={() => handleResolveReport(report._id)}
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {reports.length === 0 && !loading && (
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <h3>No reports found</h3>
            <p>No reports match your current filters.</p>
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

export default ReportedContent;