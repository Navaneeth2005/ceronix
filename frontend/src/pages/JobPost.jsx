import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, DollarSign, Calendar, Tag, Briefcase, FileText, Target, Rocket, MapPin, ArrowLeft } from "lucide-react";
import { useUser } from '../context/UserContext';
import api from "../utils/api";
import "./JobPost.css";

const projectTypes = [
  "Video Editing", "Photo Editing", "Graphic Design", "Web Development",
  "Content Writing", "Social Media Management", "Branding", "Animation",
  "Motion Graphics", "UI/UX Design", "3D Modeling", "Voice Over"
];

const skillHashtags = [
  "#VideoEditor", "#Photographer", "#GraphicDesigner", "#WebDeveloper",
  "#ContentWriter", "#SocialMediaManager", "#BrandingExpert", "#Animator",
  "#MotionDesigner", "#UIUXDesigner", "#3DArtist", "#VoiceActor"
];

const JobPost = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    budget: "",
    deadline: "",
    projectType: "",
    location: "Remote",
    hashtags: [],
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Reset form when component mounts
    setFormData({
      title: "",
      description: "",
      budget: "",
      deadline: "",
      projectType: "",
      location: "Remote",
      hashtags: [],
    });
    setError("");
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const toggleHashtag = (tag) => {
    setFormData((prev) => ({
      ...prev,
      hashtags: prev.hashtags.includes(tag)
        ? prev.hashtags.filter((t) => t !== tag)
        : [...prev.hashtags, tag],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim() || !formData.description.trim() || !formData.budget || !formData.deadline || !formData.projectType) {
      setError("Please fill all required fields.");
      return;
    }

    if (formData.budget < 1) {
      setError("Budget must be at least ₹1");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const jobData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        budget: parseInt(formData.budget),
        deadline: new Date(formData.deadline).toISOString(),
        projectType: formData.projectType,
        location: formData.location,
        hashtags: formData.hashtags
      };

      console.log("📤 Submitting job data:", jobData);

      const res = await api.post("/jobs/create", jobData);
      
      if (res.data.success) {
        console.log("✅ Job created successfully:", res.data.job);
        // Redirect to My Jobs page after successful post
        navigate('/my-jobs');
      } else {
        setError(res.data.message || "Error creating job");
      }
    } catch (err) {
      console.error("❌ Error in handleSubmit:", err);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || "Error creating job. Please try again.";
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <div className="job-post-page">
      <div className="job-post-container">
        {/* Header */}
        <div className="job-post-header">
          <div className="header-content">
            <button 
              className="back-btn"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              <ArrowLeft size={24} />
            </button>
            <div className="header-text">
              <Briefcase size={32} className="briefcase-icon" />
              <div>
                <h1>Post a Job</h1>
                <p>Find the perfect creative for your project</p>
              </div>
            </div>
          </div>
        </div>

        <form className="job-post-form" onSubmit={handleSubmit}>
          {error && (
            <div className="form-error">
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* Job Title */}
          <div className="form-group">
            <label>
              <FileText size={18} />
              <span>Job Title</span>
              <span className="required">*</span>
            </label>
            <input
              type="text"
              name="title"
              placeholder="e.g., Video Editor for YouTube Channel"
              value={formData.title}
              onChange={handleChange}
              required
              disabled={isSubmitting}
            />
          </div>

          {/* Job Description */}
          <div className="form-group">
            <label>
              <FileText size={18} />
              <span>Job Description</span>
              <span className="required">*</span>
            </label>
            <textarea
              name="description"
              placeholder="Describe the project requirements, goals, and any specific skills needed..."
              value={formData.description}
              onChange={handleChange}
              rows="6"
              required
              disabled={isSubmitting}
            />
            <div className="char-count">{formData.description.length}/1000</div>
          </div>

          <div className="form-row">
            {/* Budget */}
            <div className="form-group">
              <label>
                <DollarSign size={18} />
                <span>Budget (₹)</span>
                <span className="required">*</span>
              </label>
              <div className="budget-input-wrapper">
                <DollarSign size={20} className="dollar-icon" />
                <input
                  type="number"
                  name="budget"
                  placeholder="Enter budget"
                  value={formData.budget}
                  onChange={handleChange}
                  min="1"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Deadline */}
            <div className="form-group">
              <label>
                <Calendar size={18} />
                <span>Deadline</span>
                <span className="required">*</span>
              </label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                min={getMinDate()}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="form-row">
            {/* Project Type */}
            <div className="form-group">
              <label>
                <Target size={18} />
                <span>Project Type</span>
                <span className="required">*</span>
              </label>
              <select
                name="projectType"
                value={formData.projectType}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              >
                <option value="">Select project type</option>
                {projectTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div className="form-group">
              <label>
                <MapPin size={18} />
                <span>Location</span>
              </label>
              <select
                name="location"
                value={formData.location}
                onChange={handleChange}
                disabled={isSubmitting}
              >
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="New York, NY">New York, NY</option>
                <option value="San Francisco, CA">San Francisco, CA</option>
                <option value="Los Angeles, CA">Los Angeles, CA</option>
                <option value="Chicago, IL">Chicago, IL</option>
                <option value="Austin, TX">Austin, TX</option>
              </select>
            </div>
          </div>

          {/* Required Skills */}
          <div className="skills-section">
            <div className="section-header">
              <Tag size={18} />
              <span>Required Skills</span>
              <span className="selected-count">({formData.hashtags.length} selected)</span>
            </div>
            <div className="skills-grid">
              {skillHashtags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`skill-tag ${formData.hashtags.includes(tag) ? 'selected' : ''}`}
                  onClick={() => !isSubmitting && toggleHashtag(tag)}
                  disabled={isSubmitting}
                >
                  {tag}
                  {formData.hashtags.includes(tag) && (
                    <div className="checkmark">✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <div className="posting-tips">
              <h4>💡 Tips for Better Results</h4>
              <ul>
                <li>Be specific about project requirements</li>
                <li>Set a realistic budget for quality work</li>
                <li>Choose relevant skills to attract the right talent</li>
                <li>Clear deadlines help applicants plan their work</li>
              </ul>
            </div>
            
            <div className="action-buttons">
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
                className={`submit-btn ${isSubmitting ? 'submitting' : ''}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner"></div>
                    Posting Job...
                  </>
                ) : (
                  <>
                    <Rocket size={16} />
                    Post Job
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobPost;