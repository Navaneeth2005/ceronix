import React from 'react';

const SettingsForm = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Settings</h2>
        <p>Settings functionality coming soon...</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default SettingsForm;