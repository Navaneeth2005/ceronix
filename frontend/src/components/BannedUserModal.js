import React from 'react';
import { useUser } from '../context/UserContext';
import './BannedUserModal.css';

const BannedUserModal = () => {
  const { logout } = useUser();

  return (
    <div className="banned-modal-overlay">
      <div className="banned-modal-content">
        <div className="banned-icon">🚫</div>
        <h2>Account Suspended</h2>
        <div className="banned-message">
          <p>Your account has been temporarily suspended due to violation of our terms of service.</p>
          <p>If you believe this is a mistake, please contact our customer support team.</p>
        </div>
        <div className="support-info">
          <h4>Contact Customer Support:</h4>
          <p>📧 Email: support@creonix.com</p>
          <p>📞 Phone: +1 (555) 123-4567</p>
          <p>🕒 Hours: Mon-Fri, 9AM-6PM EST</p>
        </div>
        <button className="logout-btn-banned" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default BannedUserModal;