import React from 'react';

const ManagePosts = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Manage Posts</h2>
        <p>Post management functionality coming soon...</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default ManagePosts;