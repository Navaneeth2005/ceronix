import React from 'react';

const Messages = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Messages</h2>
        <p>Messaging functionality coming soon...</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default Messages;