import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, User, Mail, Calendar, DollarSign, Check, X, MessageCircle } from "lucide-react";
import { useUser } from '../context/UserContext';
import api from "../utils/api";
import "./ApplicationsPage.css";

const ApplicationsPage = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const { user } = useUser();
  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: "",
    contactInfo: "",
    message: ""
  });

  useEffect(() => {
    fetchApplications();
  }, [jobId]);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const [jobRes, appsRes] = await Promise.all([
        api.get(`/jobs/${jobId}`),
        api.get(`/applications/job/${jobId}`)
      ]);

      if (jobRes.data.success) {
        setJob(jobRes.data.job);
      }

      if (appsRes.data.success) {
        setApplications(appsRes.data.applications || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = (application) => {
    setSelectedApplication(application);
    setContactForm({
      name: user?.username || "",
      contactInfo: user?.email || "",
      message: `Hi ${application.userId?.username}, I'd like to offer you the job "${job?.title}". Let's discuss the details!`
    });
    setShowContactModal(true);
  };

  const handleReject = async (applicationId) => {
    if (window.confirm("Are you sure you want to reject this application?")) {
      try {
        await api.put(`/applications/${applicationId}/reject`);
        setApplications(prev => prev.map(app => 
          app._id === applicationId ? { ...app, status: 'rejected' } : app
        ));
        alert("Application rejected successfully");
      } catch (error) {
        console.error("Error rejecting application:", error);
        alert("Failed to reject application");
      }
    }
  };

  const handleSendOffer = async (e) => {
    e.preventDefault();
    
    if (!contactForm.name || !contactForm.contactInfo || !contactForm.message) {
      alert("Please fill all fields");
      return;
    }

    try {
      await api.post(`/applications/${selectedApplication._id}/accept`, {
        contactName: contactForm.name,
        contactInfo: contactForm.contactInfo,
        message: contactForm.message
      });

      setApplications(prev => prev.map(app => 
        app._id === selectedApplication._id ? { ...app, status: 'accepted' } : app
      ));
      
      setShowContactModal(false);
      setSelectedApplication(null);
      alert("Offer sent successfully!");
    } catch (error) {
      console.error("Error sending offer:", error);
      alert("Failed to send offer");
    }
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

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'orange', text: 'Pending' },
      accepted: { color: 'green', text: 'Accepted' },
      rejected: { color: 'red', text: 'Rejected' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <span className={`status-badge ${config.color}`}>{config.text}</span>;
  };

  if (isLoading) {
    return (
      <div className="applications-loading">
        <div className="spinner"></div>
        <p>Loading applications...</p>
      </div>
    );
  }

  return (
    <div className="applications-page">
      <div className="applications-container">
        {/* Header */}
        <div className="applications-header">
          <div className="header-content">
            <button 
              className="back-btn"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={24} />
            </button>
            <div className="header-text">
              <User size={32} />
              <div>
                <h1>Applications</h1>
                <p>{job?.title} - {applications.length} applicants</p>
              </div>
            </div>
          </div>
        </div>

        {/* Applications List */}
        <div className="applications-list">
          {applications.length > 0 ? (
            applications.map(application => (
              <div key={application._id} className="application-card">
                <div className="applicant-info">
                  <img 
                    src={application.userId?.photo || `https://via.placeholder.com/60/0a66c2/ffffff?text=${application.userId?.username?.charAt(0) || 'U'}`}
                    alt={application.userId?.username}
                    className="applicant-avatar"
                  />
                  <div className="applicant-details">
                    <h3>{application.userId?.username}</h3>
                    <p className="applicant-email">{application.userId?.email}</p>
                    <div className="application-meta">
                      <span className="applied-time">
                        <Calendar size={14} />
                        Applied {formatTime(application.createdAt)}
                      </span>
                      <span className="proposed-budget">
                        <DollarSign size={14} />
                        ${application.proposedBudget}
                      </span>
                      {application.timeline && (
                        <span className="timeline">
                          {application.timeline}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="application-status">
                    {getStatusBadge(application.status)}
                  </div>
                </div>

                <div className="application-content">
                  <div className="cover-letter">
                    <h4>Cover Letter</h4>
                    <p>{application.coverLetter}</p>
                  </div>
                  
                  {application.portfolioLink && (
                    <div className="portfolio-link">
                      <a href={application.portfolioLink} target="_blank" rel="noopener noreferrer">
                        View Portfolio
                      </a>
                    </div>
                  )}

                  {application.additionalInfo && (
                    <div className="additional-info">
                      <h4>Additional Information</h4>
                      <p>{application.additionalInfo}</p>
                    </div>
                  )}
                </div>

                <div className="application-actions">
                  {application.status === 'pending' && (
                    <>
                      <button 
                        className="accept-btn"
                        onClick={() => handleAccept(application)}
                      >
                        <Check size={16} />
                        Accept
                      </button>
                      <button 
                        className="reject-btn"
                        onClick={() => handleReject(application._id)}
                      >
                        <X size={16} />
                        Reject
                      </button>
                    </>
                  )}
                  {application.status === 'accepted' && (
                    <span className="accepted-text">✓ Offer Sent</span>
                  )}
                  {application.status === 'rejected' && (
                    <span className="rejected-text">✗ Rejected</span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="no-applications">
              <User size={64} />
              <h3>No applications yet</h3>
              <p>Applications for this job will appear here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Contact Form Modal */}
      {showContactModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Send Offer to {selectedApplication?.userId?.username}</h3>
              <button 
                className="close-btn"
                onClick={() => setShowContactModal(false)}
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleSendOffer} className="contact-form">
              <div className="form-group">
                <label>Your Name *</label>
                <input
                  type="text"
                  value={contactForm.name}
                  onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Contact Information *</label>
                <input
                  type="text"
                  value={contactForm.contactInfo}
                  onChange={(e) => setContactForm(prev => ({ ...prev, contactInfo: e.target.value }))}
                  placeholder="Email or phone number"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Message *</label>
                <textarea
                  value={contactForm.message}
                  onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                  rows="6"
                  placeholder="Write your message to the applicant..."
                  required
                />
              </div>
              
              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowContactModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="send-btn"
                >
                  <MessageCircle size={16} />
                  Send Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationsPage;