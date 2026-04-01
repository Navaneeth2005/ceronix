import React from 'react';
import { DollarSign, Calendar, Users, Star, MapPin, Briefcase, Clock } from 'lucide-react';

const JobCard = ({ job, onApply, onSave }) => {
  const handleApply = () => {
    onApply(job._id);
  };

  const handleSave = () => {
    onSave(job._id);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  const isUrgent = new Date(job.deadline) - new Date() < 3 * 24 * 60 * 60 * 1000;

  return (
    <div className={`job-card ${job.featured ? 'featured' : ''} ${isUrgent ? 'urgent' : ''}`}>
      {job.featured && <div className="featured-badge">Featured</div>}
      {isUrgent && <div className="urgent-badge">Urgent</div>}

      <div className="job-header">
        <div className="employer-info">
          <img 
            src={job.userId?.photo || `https://via.placeholder.com/40/0a66c2/ffffff?text=${job.userId?.username?.charAt(0) || 'C'}`}
            alt={job.userId?.username}
            className="employer-avatar"
          />
          <div className="employer-details">
            <h4>{job.userId?.username || "Unknown Client"}</h4>
            <div className="employer-rating">
              <Star size={14} fill="currentColor" />
              <span>{job.userId?.rating || 4.5}</span>
            </div>
          </div>
        </div>
        <div className="job-meta">
          <span className="post-time">{formatTime(job.createdAt)}</span>
          <span className="applications">
            <Users size={14} />
            {job.applications || 0}
          </span>
        </div>
      </div>

      <div className="job-content">
        <h3 className="job-title">{job.title}</h3>
        <p className="job-description">{job.description}</p>

        <div className="job-details">
          <div className="detail-item">
            <DollarSign size={16} />
            <span>${job.budget?.toLocaleString()}</span>
          </div>
          <div className="detail-item">
            <MapPin size={16} />
            <span>{job.location}</span>
          </div>
          <div className="detail-item">
            <Calendar size={16} />
            <span className={isUrgent ? 'urgent-text' : ''}>
              {formatDeadline(job.deadline)}
            </span>
          </div>
          <div className="detail-item">
            <Briefcase size={16} />
            <span>{job.projectType}</span>
          </div>
        </div>

        {job.hashtags && job.hashtags.length > 0 && (
          <div className="job-tags">
            {job.hashtags.map((tag, index) => (
              <span key={index} className="tag">#{tag}</span>
            ))}
          </div>
        )}

        <div className="job-actions">
          <button className="apply-btn" onClick={handleApply}>
            Apply Now
          </button>
          <button className="save-btn" onClick={handleSave}>
            <Clock size={16} />
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

const formatDeadline = (timestamp) => {
  const deadline = new Date(timestamp);
  const now = new Date();
  const diff = deadline - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  
  if (days < 0) return 'Expired';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `${days} days left`;
};

export default JobCard;