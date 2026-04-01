import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Briefcase, User, FileText, DollarSign, Calendar, MapPin } from "lucide-react";
import { useUser } from '../context/UserContext';
import api from "../utils/api";
import "./ApplyJob.css";

const ApplyJob = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const { user } = useUser();
  const [job, setJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [application, setApplication] = useState({
    coverLetter: "",
    proposedBudget: "",
    timeline: "",
    portfolioLink: "",
    additionalInfo: ""
  });

  useEffect(() => {
    fetchJob();
  }, [jobId]);

  const fetchJob = async () => {
    try {
      setIsLoading(true);
      const res = await api.get(`/jobs/${jobId}`);
      if (res.data.success) {
        setJob(res.data.job);
        // Set proposed budget as job budget by default
        setApplication(prev => ({
          ...prev,
          proposedBudget: res.data.job.budget
        }));
      }
    } catch (error) {
      console.error("Error fetching job:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setApplication(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!application.coverLetter.trim()) {
      alert("Please write a cover letter");
      return;
    }

    setIsSubmitting(true);
    try {
      const applicationData = {
        jobId,
        coverLetter: application.coverLetter.trim(),
        proposedBudget: parseInt(application.proposedBudget),
        timeline: application.timeline.trim(),
        portfolioLink: application.portfolioLink.trim(),
        additionalInfo: application.additionalInfo.trim()
      };

      const res = await api.post("/applications/apply", applicationData);
      
      if (res.data.success) {
        alert("Application submitted successfully!");
        navigate('/my-jobs?tab=applications');
      } else {
        alert(res.data.message || "Failed to submit application");
      }
    } catch (error) {
      console.error("Error submitting application:", error);
      alert("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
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

  if (isLoading) {
    return (
      <div className="apply-job-loading">
        <div className="spinner"></div>
        <p>Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="apply-job-error">
        <h2>Job not found</h2>
        <p>The job you're looking for doesn't exist or has been removed.</p>
        <button onClick={() => navigate('/jobs')}>Back to Jobs</button>
      </div>
    );
  }

  return (
    <div className="apply-job-page">
      <div className="apply-job-container">
        {/* Header */}
        <div className="apply-job-header">
          <div className="header-content">
            <button 
              className="back-btn"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              <ArrowLeft size={24} />
            </button>
            <div className="header-text">
              <Briefcase size={32} />
              <div>
                <h1>Apply for Job</h1>
                <p>Submit your application for this opportunity</p>
              </div>
            </div>
          </div>
        </div>

        <div className="apply-job-content">
          {/* Job Details */}
          <div className="job-details-section">
            <h3>Job Details</h3>
            <div className="job-card-preview">
              <div className="job-header">
                <h4>{job.title}</h4>
                <div className="employer-info">
                  <img 
                    src={job.userId?.photo || `https://via.placeholder.com/40/0a66c2/ffffff?text=${job.userId?.username?.charAt(0) || 'C'}`}
                    alt={job.userId?.username}
                    className="employer-avatar"
                  />
                  <span>{job.userId?.username}</span>
                </div>
              </div>
              <p className="job-description">{job.description}</p>
              <div className="job-meta">
                <div className="meta-item">
                  <DollarSign size={16} />
                  <span>${job.budget?.toLocaleString()}</span>
                </div>
                <div className="meta-item">
                  <MapPin size={16} />
                  <span>{job.location}</span>
                </div>
                <div className="meta-item">
                  <Calendar size={16} />
                  <span>{formatDeadline(job.deadline)}</span>
                </div>
                <div className="meta-item">
                  <Briefcase size={16} />
                  <span>{job.projectType}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Application Form */}
          <form className="application-form" onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Your Application</h3>
              
              {/* Cover Letter */}
              <div className="form-group">
                <label>
                  <FileText size={18} />
                  <span>Cover Letter *</span>
                </label>
                <textarea
                  name="coverLetter"
                  placeholder="Introduce yourself and explain why you're the right fit for this job..."
                  value={application.coverLetter}
                  onChange={handleChange}
                  rows="6"
                  required
                  disabled={isSubmitting}
                />
                <div className="char-count">{application.coverLetter.length}/1000</div>
              </div>

              <div className="form-row">
                {/* Proposed Budget */}
                <div className="form-group">
                  <label>
                    <DollarSign size={18} />
                    <span>Proposed Budget ($)</span>
                  </label>
                  <input
                    type="number"
                    name="proposedBudget"
                    placeholder="Enter your proposed budget"
                    value={application.proposedBudget}
                    onChange={handleChange}
                    min="1"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Timeline */}
                <div className="form-group">
                  <label>
                    <Calendar size={18} />
                    <span>Proposed Timeline</span>
                  </label>
                  <input
                    type="text"
                    name="timeline"
                    placeholder="e.g., 2 weeks, 1 month"
                    value={application.timeline}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Portfolio Link */}
              <div className="form-group">
                <label>
                  <User size={18} />
                  <span>Portfolio Link</span>
                </label>
                <input
                  type="url"
                  name="portfolioLink"
                  placeholder="https://yourportfolio.com"
                  value={application.portfolioLink}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>

              {/* Additional Information */}
              <div className="form-group">
                <label>
                  <FileText size={18} />
                  <span>Additional Information</span>
                </label>
                <textarea
                  name="additionalInfo"
                  placeholder="Any additional information you'd like to share..."
                  value={application.additionalInfo}
                  onChange={handleChange}
                  rows="3"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="cancel-btn"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner"></div>
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ApplyJob;