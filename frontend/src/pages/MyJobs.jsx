import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Briefcase, Plus, Edit, Trash2, DollarSign, Calendar, Users, MapPin, RefreshCw } from "lucide-react";
import { useUser } from '../context/UserContext';
import api from "../utils/api";
import "./MyJobs.css";

const MyJobs = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [myJobs, setMyJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      console.log("📡 Fetching jobs posted by user:", user?._id);
      setIsLoading(true);
      setError(null);

      // CORRECTED: Use the right endpoint - /jobs/user/my-jobs
      const res = await api.get("/jobs/user/my-jobs");
      console.log("✅ Jobs API response:", res.data);
      
      if (res.data.success) {
        const jobs = res.data.jobs || [];
        console.log(`📋 Found ${jobs.length} jobs posted by user`);
        setMyJobs(jobs);
      } else {
        setError("Failed to load your jobs: " + (res.data.message || "Unknown error"));
        setMyJobs([]);
      }
    } catch (error) {
      console.error("❌ Error fetching jobs:", error);
      
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Failed to connect to server";
      setError(`Error: ${errorMessage}`);
      setMyJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm("Are you sure you want to delete this job? This action cannot be undone.")) {
      try {
        await api.delete(`/jobs/${jobId}`);
        // Remove the job from local state
        setMyJobs(prev => prev.filter(job => job._id !== jobId));
        alert("Job deleted successfully!");
      } catch (error) {
        console.error("Error deleting job:", error);
        alert("Failed to delete job. Please try again.");
      }
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'Recently';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  const formatDeadline = (timestamp) => {
    if (!timestamp) return 'No deadline';
    const deadline = new Date(timestamp);
    const now = new Date();
    const diff = deadline - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    if (days < 0) return 'Expired';
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `${days} days left`;
  };

  const JobCard = ({ job }) => {
    return (
      <div className="job-item">
        <div className="job-info">
          <div className="job-header">
            <h3>{job.title}</h3>
            <div className="job-meta">
              <span className="post-time">{formatTime(job.createdAt)}</span>
              <span 
                className="applications"
                onClick={() => job._id && navigate(`/applications/${job._id}`)}
              >
                <Users size={14} />
                {job.applications || 0} applications
              </span>
            </div>
          </div>
          
          <p className="job-description">{job.description}</p>
          
          <div className="job-details">
            {job.budget && (
              <div className="detail-item">
                <DollarSign size={16} />
                <span>${job.budget}</span>
              </div>
            )}
            {job.location && (
              <div className="detail-item">
                <MapPin size={16} />
                <span>{job.location}</span>
              </div>
            )}
            {job.deadline && (
              <div className="detail-item">
                <Calendar size={16} />
                <span>{formatDeadline(job.deadline)}</span>
              </div>
            )}
            {job.projectType && (
              <div className="detail-item">
                <Briefcase size={16} />
                <span>{job.projectType}</span>
              </div>
            )}
          </div>
          
          {job.hashtags && job.hashtags.length > 0 && (
            <div className="job-tags">
              {job.hashtags.map((tag, index) => (
                <span key={index} className="tag">#{tag}</span>
              ))}
            </div>
          )}
        </div>
        
        <div className="job-actions">
          <button 
            className="edit-btn"
            onClick={() => navigate(`/edit-job/${job._id}`)}
          >
            <Edit size={16} />
            Edit
          </button>
          <button 
            className="view-applicants-btn"
            onClick={() => navigate(`/applications/${job._id}`)}
          >
            <Users size={16} />
            Applicants
          </button>
          <button 
            className="delete-btn"
            onClick={() => handleDeleteJob(job._id)}
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="my-jobs">
      <header className="my-jobs-header">
        <div className="header-content">
          <button 
            className="back-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={24} />
          </button>
          <div className="header-text">
            <h1>My Posted Jobs</h1>
            <p>Manage all jobs you have posted</p>
            {!isLoading && (
              <div style={{fontSize: '12px', color: '#666', marginTop: '5px'}}>
                Showing {myJobs.length} jobs posted by you
              </div>
            )}
          </div>
          <button 
            className="post-job-btn"
            onClick={() => navigate('/post-job')}
          >
            <Plus size={16} />
            Post New Job
          </button>
        </div>
      </header>

      <div className="my-jobs-container">
        {/* Error Message */}
        {error && (
          <div className="error-message">
            <p><strong>Error:</strong> {error}</p>
            <button onClick={fetchMyJobs} className="retry-btn">
              <RefreshCw size={14} />
              Try Again
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="loader-container">
            <div className="loader"></div>
            <p>Loading your posted jobs...</p>
          </div>
        ) : myJobs.length > 0 ? (
          <div className="jobs-list">
            {myJobs.map(job => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        ) : (
          <div className="no-jobs">
            <Briefcase size={64} className="empty-icon" />
            <h3>No jobs posted yet</h3>
            <p>You haven't posted any jobs. Start hiring by posting your first job!</p>
            <button 
              className="post-first-job-btn"
              onClick={() => navigate('/post-job')}
            >
              <Plus size={16} />
              Post Your First Job
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyJobs;