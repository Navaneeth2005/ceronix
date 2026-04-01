import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Image, 
  Video, 
  Hash, 
  Upload, 
  Sparkles,
  Tag
} from "lucide-react";
import { useUser } from '../context/UserContext';
import api from "../utils/api";
import "./CreatePost.css";

const CreatePost = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    media: null,
    mediaType: "photo",
    hashtags: [],
    category: "design"
  });
  const [newHashtag, setNewHashtag] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const categories = [
    { value: "design", label: "Design", icon: "🎨" },
    { value: "photography", label: "Photography", icon: "📸" },
    { value: "development", label: "Development", icon: "💻" },
    { value: "animation", label: "Animation", icon: "🎬" },
    { value: "illustration", label: "Illustration", icon: "✏️" },
    { value: "branding", label: "Branding", icon: "🏷️" }
  ];

  const popularHashtags = [
    "#design", "#creative", "#art", "#photography", "#webdev",
    "#uiux", "#illustration", "#digitalart", "#branding", "#animation",
    "#graphicdesign", "#photoshop", "#creativecoding", "#motiongraphics"
  ];

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Handle drag events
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
    if (!file.type.match(/(image\/.*|video\/.*)/)) {
      setError('Please upload only images or videos');
      return;
    }
    
    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB');
      return;
    }

    const fileType = file.type.startsWith('video/') ? 'video' : 'photo';
    setFormData(prev => ({ 
      ...prev, 
      media: file,
      mediaType: fileType 
    }));
    setPreviewUrl(URL.createObjectURL(file));
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleMediaChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const addHashtag = () => {
    if (newHashtag.trim() && !formData.hashtags.includes(newHashtag.trim())) {
      setFormData(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, newHashtag.trim()]
      }));
      setNewHashtag("");
    }
  };

  const removeHashtag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      hashtags: prev.hashtags.filter(tag => tag !== tagToRemove)
    }));
  };

  const addPopularHashtag = (tag) => {
    if (!formData.hashtags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, tag]
      }));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addHashtag();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.title.trim()) {
      setError("Please add a title for your post");
      return;
    }

    if (!formData.media) {
      setError("Please upload media for your post");
      return;
    }

    setIsSubmitting(true);
    try {
      const postData = new FormData();
      postData.append('title', formData.title);
      postData.append('description', formData.description);
      postData.append('hashtags', JSON.stringify(formData.hashtags));
      postData.append('category', formData.category);
      
      if (formData.media) {
        postData.append('media', formData.media);
      }

      const res = await api.post("/posts/create", postData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        setSuccess("Post created successfully!");
        setTimeout(() => {
          navigate('/feed');
        }, 1500);
      } else {
        setError(res.data.message || "Error creating post");
      }
    } catch (err) {
      console.error("Error creating post:", err);
      setError("Error creating post. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerFileInput = () => {
    document.getElementById('media-upload')?.click();
  };

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!user) {
    return null; // or loading spinner
  }

  return (
    <div className="create-post-page">
      {/* Header */}
      <header className="create-post-header">
        <div className="header-content">
          <button 
            className="back-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={24} />
          </button>
          <div className="header-text">
            <h1>Create New Post</h1>
            <p>Share your creative work with the community</p>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="draft-btn"
            >
              Save Draft
            </button>
          </div>
        </div>
      </header>

      <div className="create-post-container">
        <form onSubmit={handleSubmit} className="create-post-form">
          {/* Main Content Grid */}
          <div className="form-grid">
            {/* Left Column - Media Upload */}
            <div className="form-column media-column">
              <div className="upload-section">
                <h3 className="section-title">
                  <Upload size={20} />
                  Media Content
                </h3>
                
                <div 
                  className={`media-upload-area ${dragActive ? 'drag-active' : ''} ${previewUrl ? 'has-media' : ''}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={!previewUrl ? triggerFileInput : undefined}
                >
                  <input
                    type="file"
                    id="media-upload"
                    accept="image/*,video/*"
                    onChange={handleMediaChange}
                    className="media-input"
                  />
                  
                  {previewUrl ? (
                    <div className="media-preview-container">
                      {formData.mediaType === 'video' ? (
                        <div className="video-preview">
                          <video src={previewUrl} controls className="media-preview" />
                          <div className="media-badge">
                            <Video size={16} />
                            Video
                          </div>
                        </div>
                      ) : (
                        <div className="image-preview">
                          <img src={previewUrl} alt="Preview" className="media-preview" />
                          <div className="media-badge">
                            <Image size={16} />
                            Image
                          </div>
                        </div>
                      )}
                      <button 
                        type="button" 
                        className="change-media-btn"
                        onClick={triggerFileInput}
                      >
                        Change Media
                      </button>
                    </div>
                  ) : (
                    <div className="upload-placeholder">
                      <div className="upload-icon-wrapper">
                        <Upload size={64} className="upload-icon" />
                      </div>
                      <div className="upload-text">
                        <h3>Upload Your Creative Work</h3>
                        <p>Drag & drop or click to browse files</p>
                        <span>Supports: JPG, PNG, GIF, MP4, MOV (Max 50MB)</span>
                      </div>
                      <div className="upload-features">
                        <div className="feature">
                          <Image size={18} />
                          <span>High Quality Images</span>
                        </div>
                        <div className="feature">
                          <Video size={18} />
                          <span>Video Support</span>
                        </div>
                        <div className="feature">
                          <Sparkles size={18} />
                          <span>Fast Processing</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Category Selection */}
                <div className="category-section">
                  <h4 className="subsection-title">
                    <Tag size={18} />
                    Category
                  </h4>
                  <div className="category-grid">
                    {categories.map(category => (
                      <label key={category.value} className="category-option">
                        <input
                          type="radio"
                          name="category"
                          value={category.value}
                          checked={formData.category === category.value}
                          onChange={handleChange}
                        />
                        <span className="category-label">
                          <span className="category-emoji">{category.icon}</span>
                          {category.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Form Fields */}
            <div className="form-column details-column">
              <div className="details-section">
                <h3 className="section-title">Post Details</h3>

                {error && <div className="form-error">{error}</div>}
                {success && <div className="form-success">{success}</div>}

                {/* Title */}
                <div className="form-field">
                  <label className="field-label">
                    Title
                    <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    placeholder="Give your work an engaging title..."
                    value={formData.title}
                    onChange={handleChange}
                    className="title-input"
                    required
                  />
                  <div className="char-count">{formData.title.length}/100</div>
                </div>

                {/* Description */}
                <div className="form-field">
                  <label className="field-label">
                    Description
                  </label>
                  <textarea
                    name="description"
                    placeholder="Tell the story behind your work, your process, or what inspired you..."
                    value={formData.description}
                    onChange={handleChange}
                    rows="6"
                    className="description-input"
                  />
                  <div className="char-count">{formData.description.length}/2000</div>
                </div>

                {/* Hashtags */}
                <div className="form-field">
                  <div className="field-header">
                    <label className="field-label">
                      <Hash size={18} />
                      Hashtags
                    </label>
                    <span className="selected-count">{formData.hashtags.length} selected</span>
                  </div>

                  {/* Add Hashtag Input */}
                  <div className="hashtag-input-group">
                    <input
                      type="text"
                      placeholder="Add a custom hashtag..."
                      value={newHashtag}
                      onChange={(e) => setNewHashtag(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="hashtag-input"
                    />
                    <button 
                      type="button" 
                      onClick={addHashtag}
                      className="add-hashtag-btn"
                      disabled={!newHashtag.trim()}
                    >
                      Add
                    </button>
                  </div>

                  {/* Selected Hashtags */}
                  {formData.hashtags.length > 0 && (
                    <div className="selected-hashtags-container">
                      <div className="selected-tags">
                        {formData.hashtags.map((tag, index) => (
                          <span key={index} className="hashtag-pill">
                            {tag}
                            <button 
                              type="button" 
                              onClick={() => removeHashtag(tag)}
                              className="remove-hashtag"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Popular Hashtags */}
                  <div className="popular-hashtags">
                    <h4 className="subsection-title">Popular Tags</h4>
                    <div className="hashtags-grid">
                      {popularHashtags.map((tag, index) => (
                        <button
                          key={index}
                          type="button"
                          className={`hashtag-option ${formData.hashtags.includes(tag) ? 'selected' : ''}`}
                          onClick={() => addPopularHashtag(tag)}
                        >
                          {tag}
                          {formData.hashtags.includes(tag) && (
                            <div className="checkmark">✓</div>
                          )}
                        </button>
                      ))}
                    </div>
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
                    disabled={isSubmitting || !formData.title.trim() || !formData.media}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="spinner"></div>
                        Publishing...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        Publish Post
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;