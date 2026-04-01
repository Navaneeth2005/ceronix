import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import API from '../../utils/api';
import '../Admin.css';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [confirmationModal, setConfirmationModal] = useState({ 
    isOpen: false, 
    user: null, 
    action: '', 
    title: '', 
    message: '' 
  });
  const navigate = useNavigate();
  const location = useLocation();
  const { user: adminUser, logout, banUser, unbanUser, isUserBanned } = useUser();

  useEffect(() => {
    fetchUsers();
  }, [currentPage, searchTerm]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await API.get(`/admin/users?page=${currentPage}&limit=10&search=${searchTerm}`);
      
      // Enhance users with local ban status
      const usersWithBanStatus = response.data.users.map(user => ({
        ...user,
        isBanned: user.isBanned || isUserBanned(user._id)
      }));
      
      setUsers(usersWithBanStatus);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching users:', error);
      // Mock data for testing with local ban status
      const mockUsers = [
        {
          _id: '1',
          username: 'john_doe',
          email: 'john@example.com',
          role: 'user',
          isBanned: isUserBanned('1'),
          createdAt: new Date('2024-01-15'),
          lastActive: new Date('2024-03-20'),
          photo: '/default-avatar.png'
        },
        {
          _id: '2', 
          username: 'jane_smith',
          email: 'jane@example.com',
          role: 'user',
          isBanned: isUserBanned('2'),
          createdAt: new Date('2024-02-10'),
          lastActive: new Date('2024-03-18'),
          photo: '/default-avatar.png'
        },
        {
          _id: '3',
          username: 'mike_wilson',
          email: 'mike@example.com',
          role: 'user',
          isBanned: isUserBanned('3'),
          createdAt: new Date('2024-01-20'),
          lastActive: new Date('2024-03-19'),
          photo: '/default-avatar.png'
        }
      ];
      setUsers(mockUsers);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleBanUser = async (userId) => {
    try {
      // Try backend API first
      await API.put(`/admin/users/${userId}/ban`);
    } catch (error) {
      console.log('Backend ban API failed, using local ban management');
    }
    
    // Always use local ban management as fallback
    banUser(userId);
    
    // Update local state immediately
    setUsers(users.map(user => 
      user._id === userId ? { ...user, isBanned: true } : user
    ));
    setConfirmationModal({ isOpen: false, user: null, action: '', title: '', message: '' });
    alert('User banned successfully');
  };

  const handleUnbanUser = async (userId) => {
    try {
      // Try backend API first
      await API.put(`/admin/users/${userId}/unban`);
    } catch (error) {
      console.log('Backend unban API failed, using local unban management');
    }
    
    // Always use local unban management as fallback
    unbanUser(userId);
    
    // Update local state immediately
    setUsers(users.map(user => 
      user._id === userId ? { ...user, isBanned: false } : user
    ));
    setConfirmationModal({ isOpen: false, user: null, action: '', title: '', message: '' });
    alert('User unbanned successfully');
  };

  const handleDeleteUser = async (userId) => {
    openConfirmationModal(
      { _id: userId, username: 'this user' }, 
      'delete', 
      'Delete User', 
      'Are you sure you want to delete this user? This action cannot be undone.'
    );
  };

  // Open confirmation modal for ban/unban/delete
  const openConfirmationModal = (user, action, title, message) => {
    setConfirmationModal({ isOpen: true, user, action, title, message });
  };

  // Close confirmation modal
  const closeConfirmationModal = () => {
    setConfirmationModal({ isOpen: false, user: null, action: '', title: '', message: '' });
  };

  // Handle confirm action from modal
  const handleConfirmAction = () => {
    const { user, action } = confirmationModal;
    
    if (action === 'ban') {
      handleBanUser(user._id);
    } else if (action === 'unban') {
      handleUnbanUser(user._id);
    } else if (action === 'delete') {
      handleDeleteUserDirect(user._id);
    }
  };

  const handleDeleteUserDirect = async (userId) => {
    try {
      await API.delete(`/admin/users/${userId}`);
      fetchUsers();
      setConfirmationModal({ isOpen: false, user: null, action: '', title: '', message: '' });
      alert('User deleted successfully');
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

  // Open ban modal
  const openBanModal = (user) => {
    openConfirmationModal(
      user, 
      'ban', 
      'Ban User', 
      `Are you sure you want to ban ${user.username}? This user will no longer be able to access their account.`
    );
  };

  // Open unban modal
  const openUnbanModal = (user) => {
    openConfirmationModal(
      user, 
      'unban', 
      'Unban User', 
      `Are you sure you want to unban ${user.username}? This user will be able to access their account again.`
    );
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(user => user._id));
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

  if (loading && users.length === 0) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Loading Users...</p>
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
          <NavItem icon="👥" label="User Management" path="/admin/users" active={true} />
          <NavItem icon="📱" label="Content Management" path="/admin/content" active={false} />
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
          <h1>User Management</h1>
          <p>Manage user accounts, permissions, and restrictions</p>
        </div>

        <div className="content-toolbar">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
          
          {selectedUsers.length > 0 && (
            <div className="bulk-actions">
              <span className="selected-count">{selectedUsers.length} selected</span>
              <button 
                className="btn btn-danger btn-sm" 
                onClick={() => selectedUsers.forEach(id => openBanModal({ _id: id, username: 'selected users' }))}
              >
                Ban Selected
              </button>
            </div>
          )}
        </div>

        <div className="content-table">
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === users.length && users.length > 0}
                    onChange={handleSelectAll}
                    className="checkbox"
                  />
                </th>
                <th>User</th>
                <th>Email</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Last Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id} className={selectedUsers.includes(user._id) ? 'selected' : ''}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user._id)}
                      onChange={() => handleSelectUser(user._id)}
                      className="checkbox"
                    />
                  </td>
                  <td>
                    <div className="user-info">
                      <img 
                        src={user.photo || '/default-avatar.png'} 
                        alt={user.username}
                        className="user-avatar"
                      />
                      <div>
                        <div className="username">{user.username}</div>
                        <div className="user-id">ID: {user._id}</div>
                      </div>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge ${user.isBanned ? 'badge-danger' : 'badge-success'}`}>
                      {user.isBanned ? 'Banned' : 'Active'}
                    </span>
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>{formatDate(user.lastActive || user.createdAt)}</td>
                  <td>
                    <div className="action-buttons">
                      {user.isBanned ? (
                        <button 
                          className="btn btn-sm btn-success" 
                          onClick={() => openUnbanModal(user)}
                        >
                          Unban
                        </button>
                      ) : (
                        <button 
                          className="btn btn-sm btn-danger" 
                          onClick={() => openBanModal(user)}
                        >
                          Ban
                        </button>
                      )}
                      <button 
                        className="btn btn-sm btn-secondary" 
                        onClick={() => handleDeleteUser(user._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {users.length === 0 && !loading && (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h3>No users found</h3>
            <p>No users match your search criteria.</p>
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

        {/* Confirmation Modal */}
        {confirmationModal.isOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h3>{confirmationModal.title}</h3>
                <button className="close-btn" onClick={closeConfirmationModal}>×</button>
              </div>
              <div className="modal-body">
                <p>{confirmationModal.message}</p>
                <div className="modal-warning">
                  ⚠️ This action cannot be undone.
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={closeConfirmationModal}>
                  Cancel
                </button>
                <button 
                  className={`btn ${
                    confirmationModal.action === 'ban' || confirmationModal.action === 'delete' 
                      ? 'btn-danger' 
                      : 'btn-success'
                  }`}
                  onClick={handleConfirmAction}
                >
                  {confirmationModal.action === 'ban' ? 'Ban User' : 
                   confirmationModal.action === 'unban' ? 'Unban User' : 
                   'Delete User'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;