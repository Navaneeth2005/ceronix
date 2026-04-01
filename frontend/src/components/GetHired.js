import React from 'react';

const GetHired = ({ isOpen, onClose, onApplicationPosted }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Get Hired</h2>
        <p>Job application functionality coming soon...</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default GetHired;