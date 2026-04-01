import React, { useState, useEffect } from "react";
import { 
  X, 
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

const CreatePost = ({ isOpen, onClose, onPostCreated }) => {
  const { user } = useUser();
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
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const categories = [
    { value: "design", label: "Design", icon: "🎨" },
    { value: "photography", label: "Photography", icon: "📸" },
    { value: "development", label: "Development", icon: "💻" },
    { value: "animation", label: "Animation", icon: "🎬" },
    { value: "illustration", label: "Illustration", icon: "✏️" }
  ];

  const popularHashtags = [
    "#design", "#creative", "#art", "#photography", "#webdev",
    "#uiux", "#illustration", "#digitalart", "#branding", "#animation"
  ];

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: "",
        description: "",
        media: null,
        mediaType: "photo",
        hashtags: [],
        category: "design"
      });
      setNewHashtag("");
      setError("");
      setPreviewUrl("");
    }
  }, [isOpen]);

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
    const tag = newHashtag.trim();
    if (tag && !formData.hashtags.includes(tag)) {
      // Add # if not present
      const formattedTag = tag.startsWith('#') ? tag : `#${tag}`;
      setFormData(prev => ({
        ...prev,
        hashtags: [...prev.hashtags, formattedTag]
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
    
    if (!formData.title.trim() && !formData.description.trim()) {
      setError("Please add a title or description");
      return;
    }

    if (!formData.media) {
      setError("Please upload media for your post");
      return;
    }

    if (!user) {
      setError("Please log in to create a post");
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

      console.log("Submitting post data:", {
        title: formData.title,
        description: formData.description,
        hashtags: formData.hashtags,
        category: formData.category,
        hasMedia: !!formData.media
      });

      const res = await api.post("/posts", postData, {
        headers: { 
          'Content-Type': 'multipart/form-data'
        }
      });

      console.log("Post creation response:", res.data);

      if (res.data.success) {
        onPostCreated(res.data.post);
        handleClose();
      } else {
        setError(res.data.message || "Error creating post");
      }
    } catch (err) {
      console.error("Error creating post:", err);
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          "Error creating post. Please try again.";
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFormData({
      title: "",
      description: "",
      media: null,
      mediaType: "photo",
      hashtags: [],
      category: "design"
    });
    setNewHashtag("");
    setError("");
    setPreviewUrl("");
    onClose();
  };

  const triggerFileInput = () => {
    document.getElementById('media-upload')?.click();
  };

  if (!isOpen) return null;

  return (
    <div className="create-post-overlay">
      <div className="create-post-modal">
        {/* Header */}
        <div className="create-post-header">
          <h2>
            <Sparkles size={24} className="sparkle-icon" />
            Create Post
          </h2>
          <button className="close-btn" onClick={handleClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="create-post-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-content">
            {/* Media Upload Section */}
            <div className="form-section">
              <label className="section-label">Media</label>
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
                    <Upload size={48} className="upload-icon" />
                    <div className="upload-text">
                      <h3>Upload Photo or Video</h3>
                      <p>Drag & drop or click to browse</p>
                      <span>Supports: JPG, PNG, GIF, MP4 (Max 50MB)</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Category Selection */}
            <div className="form-section">
              <label className="section-label">
                <Tag size={18} />
                Category
              </label>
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

            {/* Title */}
            <div className="form-section">
              <label className="section-label">
                Title
                <span className="required">*</span>
              </label>
              <input
                type="text"
                name="title"
                placeholder="Add a compelling title..."
                value={formData.title}
                onChange={handleChange}
                className="title-input"
                required
              />
              <div className="char-count">{formData.title.length}/100</div>
            </div>

            {/* Description */}
            <div className="form-section">
              <label className="section-label">Description</label>
              <textarea
                name="description"
                placeholder="Share your thoughts, ideas, or project details..."
                value={formData.description}
                onChange={handleChange}
                rows="4"
                className="description-input"
              />
              <div className="char-count">{formData.description.length}/2000</div>
            </div>

            {/* Hashtags */}
            <div className="form-section">
              <div className="section-header">
                <label className="section-label">
                  <Hash size={18} />
                  Hashtags
                </label>
                <span className="selected-count">{formData.hashtags.length} selected</span>
              </div>

              {/* Add Hashtag Input */}
              <div className="hashtag-input-group">
                <input
                  type="text"
                  placeholder="Add a hashtag..."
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
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Hashtags */}
              <div className="popular-hashtags">
                <div className="popular-tags-label">Popular Tags</div>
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
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              onClick={handleClose}
              className="cancel-btn"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-btn"
              disabled={isSubmitting || (!formData.title.trim() && !formData.description.trim()) || !formData.media}
            >
              {isSubmitting ? (
                <>
                  <div className="spinner"></div>
                  Creating...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Create Post
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;