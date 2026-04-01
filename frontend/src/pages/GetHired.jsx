import React, { useState, useRef, useEffect } from "react";
import { X, Upload, Video, Image, DollarSign, Hash, Loader, Rocket } from "lucide-react";
import api from "../utils/api";
import "./GetHired.css";

const allHashtags = [
  "#VideoEditor", "#Photographer", "#GraphicDesigner", "#Videographer",
  "#ContentCreator", "#MotionGraphics", "#PhotoEditing", "#Cinematography",
  "#Animation", "#VisualEffects", "#Branding", "#SocialMedia"
];

const GetHired = ({ isOpen, onClose, onApplicationPosted, jobId }) => {
  const [formData, setFormData] = useState({
    description: "",
    budget: "",
    media: null,
    mediaPreview: null,
    mediaType: null,
    hashtags: [],
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        description: "",
        budget: "",
        media: null,
        mediaPreview: null,
        mediaType: null,
        hashtags: [],
      });
      setError("");
    }
  }, [isOpen]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  };

  const handleFile = (file) => {
    if (!file.type.match(/(image\/(jpeg|png|gif)|video\/mp4)/)) {
      setError("Please upload a valid image (JPEG, PNG, GIF) or video (MP4).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("File must be less than 15MB.");
      return;
    }
    
    const preview = URL.createObjectURL(file);
    const isVideo = file.type.startsWith("video");
    setFormData({
      ...formData,
      media: file,
      mediaPreview: preview,
      mediaType: isVideo ? "video" : "photo",
    });
    setError("");
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "media") {
      const file = files[0];
      if (file) {
        handleFile(file);
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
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
    if (!formData.description.trim() || !formData.budget || !formData.media) {
      setError("Please fill all required fields and upload your portfolio work.");
      return;
    }

    setIsSubmitting(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("jobId", jobId || "default-job");
      formDataToSend.append("description", formData.description.trim());
      formDataToSend.append("budget", formData.budget);
      formDataToSend.append("media", formData.media);
      formDataToSend.append("hashtags", formData.hashtags.join(","));
      formDataToSend.append("mediaType", formData.mediaType);
      formDataToSend.append("userId", localStorage.getItem("userId") || "user123");

      const res = await api.post("/applications/create", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      if (res.data.success) {
        onApplicationPosted(res.data.application);
        onClose();
      } else {
        setError(res.data.message || "Error submitting application");
      }
    } catch (err) {
      console.error("Error submitting application:", err);
      // Mock success for demo
      const mockApplication = {
        description: formData.description,
        budget: formData.budget,
        mediaUrl: formData.mediaPreview,
        mediaType: formData.mediaType,
        hashtags: formData.hashtags,
        status: "pending"
      };
      onApplicationPosted(mockApplication);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeMedia = () => {
    setFormData({
      ...formData,
      media: null,
      mediaPreview: null,
      mediaType: null,
    });
    if (formData.mediaPreview) {
      URL.revokeObjectURL(formData.mediaPreview);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="get-hired-overlay">
      <div className="get-hired-modal">
        {/* Header */}
        <div className="get-hired-header">
          <div className="header-content">
            <Rocket size={24} className="rocket-icon" />
            <div>
              <h2>Get Hired</h2>
              <p>Showcase your skills and land amazing projects</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form className="get-hired-form" onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          {/* Portfolio Upload Section */}
          <div className="upload-section">
            <h3>Portfolio Showcase</h3>
            <p>Upload your best work to impress clients</p>
            
            <div 
              className={`upload-area ${dragActive ? 'drag-active' : ''} ${formData.mediaPreview ? 'has-media' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={!formData.mediaPreview ? triggerFileInput : undefined}
            >
              <input
                type="file"
                name="media"
                accept="image/jpeg,image/png,image/gif,video/mp4"
                ref={fileInputRef}
                onChange={handleChange}
                style={{ display: "none" }}
              />
              
              {formData.mediaPreview ? (
                <div className="media-preview-container">
                  {formData.mediaType === "photo" ? (
                    <div className="image-preview">
                      <img src={formData.mediaPreview} alt="Portfolio work" />
                      <div className="media-badge">
                        <Image size={16} />
                        Image
                      </div>
                    </div>
                  ) : (
                    <div className="video-preview">
                      <video controls src={formData.mediaPreview} />
                      <div className="media-badge">
                        <Video size={16} />
                        Video
                      </div>
                    </div>
                  )}
                  <button type="button" className="remove-media-btn" onClick={removeMedia}>
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="upload-placeholder">
                  <Upload size={48} className="upload-icon" />
                  <div className="upload-text">
                    <h4>Upload Your Work</h4>
                    <p>Drag & drop or click to upload</p>
                    <span>Supports: JPG, PNG, GIF, MP4 (Max 15MB)</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label>
              <span>Your Pitch</span>
              <span className="required">*</span>
            </label>
            <textarea
              name="description"
              placeholder="Describe why you're perfect for this opportunity. Highlight your experience, skills, and what makes you unique..."
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
            />
            <div className="char-count">{formData.description.length}/500</div>
          </div>

          {/* Budget */}
          <div className="form-group">
            <label>
              <span>Expected Budget</span>
              <span className="required">*</span>
            </label>
            <div className="budget-input-wrapper">
              <DollarSign size={20} className="dollar-icon" />
              <input
                type="number"
                name="budget"
                placeholder="Enter your expected budget"
                value={formData.budget}
                onChange={handleChange}
                min="1"
                required
              />
            </div>
          </div>

          {/* Skills & Hashtags */}
          <div className="skills-section">
            <div className="section-header">
              <Hash size={18} />
              <span>Your Skills & Specialties</span>
              <span className="selected-count">({formData.hashtags.length} selected)</span>
            </div>
            <div className="hashtags-grid">
              {allHashtags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`skill-tag ${formData.hashtags.includes(tag) ? 'selected' : ''}`}
                  onClick={() => toggleHashtag(tag)}
                >
                  {tag}
                  {formData.hashtags.includes(tag) && (
                    <div className="checkmark">✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Section */}
          <div className="submit-section">
            <div className="tips">
              <h4>💡 Pro Tips</h4>
              <ul>
                <li>Showcase your best work that matches the job requirements</li>
                <li>Be specific about your skills and experience</li>
                <li>Set a competitive but fair budget</li>
              </ul>
            </div>
            
            <div className="form-actions">
              <button
                type="button"
                onClick={onClose}
                className="cancel-btn"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`submit-btn ${isSubmitting ? 'submitting' : ''}`}
                disabled={isSubmitting || !formData.description.trim() || !formData.budget || !formData.media}
              >
                {isSubmitting ? (
                  <>
                    <Loader size={16} className="spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Rocket size={16} />
                    Submit Application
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

export default GetHired;