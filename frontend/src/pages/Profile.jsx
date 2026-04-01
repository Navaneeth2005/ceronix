// frontend/src/components/Profile.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Camera, MapPin, Users, Target, Sparkles, Award, Globe } from "lucide-react";
import api from "../utils/api";
import "./Profile.css";

const preferencesList = [
  "#videoEditing", "#photoEditing", "#shortFilms", "#vlogging", "#weddingPhotography",
  "#cinematography", "#colorGrading", "#visualEffects", "#graphicDesign", "#motionGraphics",
  "#animation", "#podcastEditing", "#musicVideos", "#aerialShots", "#reelsEditing", "#storytelling"
];

const lookingForList = [
  "#videoEditor", "#photoEditor", "#contentWriter", "#weddingPhotographer", "#graphicDesigner",
  "#voiceArtist", "#motionDesigner", "#cinematographer", "#socialMediaManager", "#scriptWriter",
  "#thumbnailDesigner", "#colorist", "#soundEngineer", "#videographer", "#brandingExpert", "#postProduction"
];

export default function Profile({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    preferences: [],
    lookingFor: [],
    bio: "",
    location: "",
    gender: "",
    tagline: "",
    collabGoals: "",
    photo: "",
  });
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [authChecked, setAuthChecked] = useState(false);

  // Check authentication status first
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('❌ No token found, redirecting to login');
        navigate('/login');
        return false;
      }
      console.log('✅ Token found:', token.substring(0, 20) + '...');
      setAuthChecked(true);
      return true;
    };

    if (isOpen) {
      checkAuth();
    }
  }, [isOpen, navigate]);

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    if (isOpen && authChecked) {
      const fetchUser = async () => {
        try {
          console.log("🔄 Fetching profile data...");
          const token = localStorage.getItem('token');
          console.log("Using token:", token ? token.substring(0, 20) + '...' : 'No token');
          
          const res = await api.get("/profile");
          console.log("📨 Profile response:", res.data);
          
          if (res.data?.success) {
            const user = res.data.user || {};
            console.log("✅ User data received:", user);
            setFormData({
              username: user.username || "",
              preferences: user.preferences || [],
              lookingFor: user.lookingFor || [],
              bio: user.bio || "",
              location: user.location || "",
              gender: user.gender || "",
              tagline: user.tagline || "",
              collabGoals: user.collabGoals || "",
              photo: user.photo || "",
            });
            setPreview(user.photo || "");
            setError("");
          } else {
            console.error("❌ No success in response:", res.data);
            setError(res.data?.message || "Failed to load profile data");
          }
        } catch (err) {
          console.error("❌ Fetch user error:", err);
          console.error("📨 Error response:", err.response?.data);
          console.error("📨 Error status:", err.response?.status);
          
          if (err.response?.status === 401) {
            setError("Your session has expired. Please login again.");
            // Don't redirect immediately, let user see the error
            setTimeout(() => {
              localStorage.removeItem('token');
              navigate('/login');
            }, 3000);
          } else if (err.response?.status === 404) {
            // No profile exists yet, that's okay - start with empty form
            console.log("ℹ️ No existing profile found, starting with empty form");
            setError("");
          } else {
            setError(err.response?.data?.message || "Failed to load profile data. Please try again.");
          }
        }
      };
      fetchUser();
    }
  }, [isOpen, authChecked, navigate]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPEG, PNG, GIF)");
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, photo: reader.result }));
      setPreview(reader.result);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const toggleHashtag = (field, tag) => {
    setFormData((prev) => {
      const updated = prev[field].includes(tag)
        ? prev[field].filter((t) => t !== tag)
        : [...prev[field], tag];
      return { ...prev, [field]: updated };
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check token before submitting
    const token = localStorage.getItem('token');
    if (!token) {
      setError("Please login to save your profile");
      setTimeout(() => navigate('/login'), 2000);
      return;
    }

    // Validation
    if (!formData.username.trim()) {
      setError("Please enter a username");
      return;
    }
    
    if (!formData.bio.trim()) {
      setError("Please add a bio to complete your profile");
      return;
    }

    if (formData.bio.length < 10) {
      setError("Bio should be at least 10 characters long");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      console.log("🔄 Submitting profile data...");
      console.log("Using token:", token.substring(0, 20) + '...');
      
      const res = await api.put("/profile/update", formData);
      console.log("✅ Update response:", res.data);
      
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Unknown error");
      }
      
      console.log("🎉 Profile saved successfully!");
      setSaved(true);
      
      setTimeout(() => {
        if (onClose) onClose();
        navigate("/dashboard");
      }, 1500);
      
    } catch (err) {
      console.error("❌ Submit error:", err);
      console.error("📨 Error response:", err.response?.data);
      console.error("📨 Error status:", err.response?.status);
      
      if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
        setTimeout(() => {
          localStorage.removeItem('token');
          navigate('/login');
        }, 3000);
      } else if (err.response?.status === 400) {
        setError(err.response.data?.message || "Validation error. Please check your inputs.");
      } else {
        setError(err.response?.data?.message || "Error saving profile. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Show loading while checking auth
  if (!isOpen) return null;

  if (!authChecked) {
    return (
      <div className="profile-overlay">
        <div className="profile-modal">
          <div className="auth-checking">
            <div className="spinner"></div>
            <p>Checking authentication...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-overlay">
      <div className="profile-modal">
        {/* Header */}
        <div className="profile-header">
          <div className="header-content">
            <User size={24} className="user-icon" />
            <div>
              <h2>Complete Your Profile</h2>
              <p>Showcase your creativity and connect with amazing projects</p>
            </div>
          </div>
          {onClose && (
            <button className="close-btn" onClick={onClose}>
              <span>×</span>
            </button>
          )}
        </div>

        <form className="profile-form" onSubmit={handleSubmit}>
          {error && (
            <div className={`form-error ${error.includes('session') ? 'session-error' : ''}`}>
              ⚠️ {error}
              {error.includes("session") && (
                <div className="redirect-message">
                  Redirecting to login in 3 seconds...
                </div>
              )}
            </div>
          )}

          {/* Rest of your form remains the same */}
          {/* Profile Picture */}
          <div className="form-section">
            <div className="section-header">
              <Camera size={18} />
              <span>Profile Picture</span>
            </div>
            <div className="profile-pic-upload">
              <div className="profile-pic-frame">
                {preview ? (
                  <img src={preview} alt="preview" className="profile-pic-preview" />
                ) : (
                  <div className="profile-pic-placeholder">
                    <User size={32} />
                  </div>
                )}
                <div className="upload-overlay">
                  <Camera size={20} />
                </div>
              </div>
              <label className="upload-cta">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange} 
                />
                <span>Choose Image</span>
              </label>
              <div className="upload-tips">
                <small>JPEG, PNG, GIF • Max 5MB</small>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="form-section">
            <div className="section-header">
              <User size={18} />
              <span>Basic Information</span>
            </div>
            
            <div className="form-group">
              <label>Username *</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="e.g., CreativeSoul"
                minLength={3}
                maxLength={30}
              />
              <div className="char-count">{formData.username.length}/30</div>
            </div>

            <div className="form-group">
              <label>Bio *</label>
              <textarea
                name="bio"
                rows="3"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us about your creative journey, skills, and what inspires you..."
                required
                minLength={10}
                maxLength={500}
              />
              <div className="char-count">
                {formData.bio.length}/500 • Minimum 10 characters
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>
                  <MapPin size={16} />
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="City, Country"
                  maxLength={50}
                />
                <div className="char-count">{formData.location.length}/50</div>
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>
          </div>

          {/* Content Preferences */}
          <div className="form-section">
            <div className="section-header">
              <Sparkles size={18} />
              <span>Content Preferences</span>
              <span className="selected-count">({formData.preferences.length} selected)</span>
            </div>
            <p className="section-description">What type of content do you enjoy creating?</p>
            <div className="hashtag-container">
              {preferencesList.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  className={`hashtag ${formData.preferences.includes(tag) ? "selected" : ""}`}
                  onClick={() => toggleHashtag("preferences", tag)}
                >
                  {tag}
                  {formData.preferences.includes(tag) && (
                    <div className="checkmark">✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Looking For */}
          <div className="form-section">
            <div className="section-header">
              <Target size={18} />
              <span>Looking For</span>
              <span className="selected-count">({formData.lookingFor.length} selected)</span>
            </div>
            <p className="section-description">What roles are you interested in?</p>
            <div className="hashtag-container">
              {lookingForList.map((tag) => (
                <button
                  type="button"
                  key={tag}
                  className={`hashtag ${formData.lookingFor.includes(tag) ? "selected" : ""}`}
                  onClick={() => toggleHashtag("lookingFor", tag)}
                >
                  {tag}
                  {formData.lookingFor.includes(tag) && (
                    <div className="checkmark">✓</div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Additional Details */}
          <div className="form-section">
            <div className="section-header">
              <Award size={18} />
              <span>Additional Details</span>
            </div>
            
            <div className="form-group">
              <label>Tagline</label>
              <input
                type="text"
                name="tagline"
                placeholder="Video Creator, Public Figure, Graphic Designer..."
                value={formData.tagline}
                onChange={handleChange}
                maxLength={100}
              />
              <div className="char-count">{formData.tagline.length}/100</div>
            </div>

            <div className="form-group">
              <label>Collaboration Goals</label>
              <input
                type="text"
                name="collabGoals"
                placeholder="Looking for a tech editor, brand partnerships, creative collaborations..."
                value={formData.collabGoals}
                onChange={handleChange}
                maxLength={200}
              />
              <div className="char-count">{formData.collabGoals.length}/200</div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <div className="profile-tips">
              <h4>💡 Profile Tips</h4>
              <ul>
                <li>Add a clear profile picture to build trust</li>
                <li>Be specific about your skills and preferences</li>
                <li>Complete all sections for better matching</li>
                <li>Minimum 10 characters required for bio</li>
              </ul>
            </div>
            
            <div className="action-buttons">
              <button
                type="submit"
                className={`save-btn ${loading ? "loading" : ""} ${saved ? "success" : ""}`}
                disabled={loading || saved}
              >
                {loading ? (
                  <>
                    <div className="spinner"></div>
                    Saving Profile...
                  </>
                ) : saved ? (
                  <>
                    <Sparkles size={16} />
                    Profile Saved!
                  </>
                ) : (
                  <>
                    <Users size={16} />
                    Save & Go to Dashboard
                  </>
                )}
              </button>
              
              {onClose && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancel
                </button>
              )}
            </div>
            
            {saved && (
              <div className="form-success">
                <Sparkles size={16} />
                Profile saved successfully! Redirecting to dashboard...
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}