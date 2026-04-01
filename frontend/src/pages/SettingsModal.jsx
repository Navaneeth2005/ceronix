import React, { useState, useEffect } from "react";
import { 
  X, Shield, Bell, Lock, Globe, Download, Trash2, User, 
  Mail, LogOut, Palette, Moon, Sun, Settings, MapPin, Users,
  Target, Award, Camera, Sparkles, Save, Check, AlertCircle
} from "lucide-react";
import { useUser } from "../context/UserContext";
import api from "../utils/api";
import "./SettingsModal.css";

const SettingsModal = ({ isOpen, onClose }) => {
  const { user, logout, updateUser } = useUser();
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Profile form state - correct field names that match backend
  const [profileForm, setProfileForm] = useState({
    username: "",
    bio: "",
    location: "",
    gender: "",
    tagline: "",
    collabGoals: "",
    photo: "",
    preferences: [],
    lookingFor: []
  });

  const [preview, setPreview] = useState("");
  const [hasChanges, setHasChanges] = useState(false);
  const [originalData, setOriginalData] = useState(null);

  // Available options for preferences and lookingFor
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

  // Load user data when modal opens
  useEffect(() => {
    if (isOpen && user) {
      loadUserProfile();
    }
  }, [isOpen, user]);

  useEffect(() => {
    // Check if there are changes compared to original data
    if (originalData) {
      const hasFormChanged = JSON.stringify(profileForm) !== JSON.stringify(originalData);
      setHasChanges(hasFormChanged);
    }
  }, [profileForm, originalData]);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      console.log("🔄 Loading user profile...");
      
      const res = await api.get("/profile");
      console.log("📨 Profile API Response:", res.data);
      
      if (res.data?.success) {
        const userData = res.data.user;
        console.log("✅ User data received:", userData);
        
        // Correct field names that match backend
        const formData = {
          username: userData.username || "",
          bio: userData.bio || "",
          location: userData.location || "",
          gender: userData.gender || "",
          tagline: userData.tagline || "",
          collabGoals: userData.collabGoals || "",
          photo: userData.photo || "",
          preferences: userData.preferences || [],
          lookingFor: userData.lookingFor || []
        };
        
        console.log("📝 Setting form data:", formData);
        
        setProfileForm(formData);
        setOriginalData(formData);
        setPreview(userData.photo || "");
        setHasChanges(false);
        setMessage({ type: '', text: '' });
      } else {
        throw new Error("Failed to load profile data");
      }
    } catch (error) {
      console.error("❌ Error loading profile:", error);
      console.error("📨 Error response:", error.response?.data);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to load profile data' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (field, value) => {
    console.log(`📝 Changing ${field}:`, value);
    setProfileForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      setMessage({ type: 'error', text: 'Please upload a valid image file (JPEG, PNG, GIF)' });
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be less than 5MB' });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Image = reader.result;
      console.log("📸 Image selected, base64 length:", base64Image.length);
      setProfileForm(prev => ({ ...prev, photo: base64Image }));
      setPreview(base64Image);
      setMessage({ type: 'success', text: 'Image selected successfully' });
    };
    reader.readAsDataURL(file);
  };

  const toggleHashtag = (field, tag) => {
    console.log(`🏷️ Toggling ${field}:`, tag);
    setProfileForm(prev => {
      const updated = prev[field].includes(tag)
        ? prev[field].filter((t) => t !== tag)
        : [...prev[field], tag];
      return { ...prev, [field]: updated };
    });
  };

  const handleSaveProfile = async () => {
    // Validation
    if (!profileForm.username.trim()) {
      setMessage({ type: 'error', text: 'Username is required' });
      return;
    }
    
    if (!profileForm.bio.trim()) {
      setMessage({ type: 'error', text: 'Bio is required' });
      return;
    }

    if (profileForm.bio.length < 10) {
      setMessage({ type: 'error', text: 'Bio should be at least 10 characters long' });
      return;
    }

    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      console.log("💾 Saving profile data...");
      console.log("📤 Data being sent:", profileForm);
      
      // Prepare data with correct field names that match backend
      const updateData = {
        username: profileForm.username.trim(),
        bio: profileForm.bio.trim(),
        location: profileForm.location?.trim() || "",
        gender: profileForm.gender || "",
        tagline: profileForm.tagline?.trim() || "",
        collabGoals: profileForm.collabGoals?.trim() || "",
        photo: profileForm.photo || "",
        preferences: profileForm.preferences || [],
        lookingFor: profileForm.lookingFor || []
      };

      console.log("📤 Final data to send:", updateData);
      
      const res = await api.put("/profile/update", updateData);
      console.log("📨 Save response:", res.data);
      
      if (res.data?.success) {
        console.log("✅ Profile saved successfully!");
        console.log("👤 Updated user data:", res.data.user);
        
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        
        // Update the original data to match current state
        setOriginalData(profileForm);
        setHasChanges(false);
        
        // Update user context with new data
        if (updateUser && res.data.user) {
          console.log("🔄 Updating user context...");
          updateUser(res.data.user);
        }
        
        // Reload the profile to ensure everything is in sync
        setTimeout(() => {
          loadUserProfile();
        }, 1000);

      } else {
        throw new Error(res.data?.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("❌ Error updating profile:", error);
      console.error("📨 Error details:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      
      let errorMessage = "Error updating profile. Please try again.";
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      if (error.response?.status === 400) {
        errorMessage = "Validation error: " + errorMessage;
      } else if (error.response?.status === 401) {
        errorMessage = "Session expired. Please login again.";
        setTimeout(() => {
          logout();
          onClose();
        }, 2000);
      }
      
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (originalData) {
      console.log("🔄 Resetting form to original data");
      setProfileForm(originalData);
      setPreview(originalData.photo || "");
      setHasChanges(false);
      setMessage({ type: 'info', text: 'Changes reset' });
    }
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="settings-modal-overlay">
      <div className="settings-modal">
        {/* Header */}
        <div className="settings-header">
          <div className="header-main">
            <Shield className="header-icon" />
            <div className="header-text">
              <h1>Settings</h1>
              <p>Manage your account preferences</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="settings-body">
          {/* Sidebar */}
          <div className="settings-sidebar">
            <div className="user-profile-preview">
              <div className="user-avatar">
                {preview ? (
                  <img src={preview} alt="Profile" />
                ) : user?.photo ? (
                  <img src={user.photo} alt="Profile" />
                ) : (
                  <User size={24} />
                )}
              </div>
              <div className="user-info">
                <strong>{profileForm.username || user?.username || "User"}</strong>
                <span>{user?.email || "user@example.com"}</span>
                {hasChanges && (
                  <span className="unsaved-changes">• Unsaved changes</span>
                )}
              </div>
            </div>

            <nav className="sidebar-nav">
              <button 
                className={`nav-item ${activeTab === "profile" ? "active" : ""}`}
                onClick={() => setActiveTab("profile")}
              >
                <User size={20} />
                <span>Edit Profile</span>
                {hasChanges && <div className="change-indicator"></div>}
              </button>

              <button 
                className={`nav-item ${activeTab === "privacy" ? "active" : ""}`}
                onClick={() => setActiveTab("privacy")}
              >
                <Lock size={20} />
                <span>Privacy & Security</span>
              </button>

              <button 
                className={`nav-item ${activeTab === "notifications" ? "active" : ""}`}
                onClick={() => setActiveTab("notifications")}
              >
                <Bell size={20} />
                <span>Notifications</span>
              </button>

              <button 
                className={`nav-item ${activeTab === "appearance" ? "active" : ""}`}
                onClick={() => setActiveTab("appearance")}
              >
                <Palette size={20} />
                <span>Appearance</span>
              </button>
            </nav>

            <div className="sidebar-footer">
              <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={20} />
                <span>Log Out</span>
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="settings-content">
            {loading ? (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <p>Loading your profile...</p>
              </div>
            ) : (
              <>
                {/* Profile Settings */}
                {activeTab === "profile" && (
                  <div className="settings-section">
                    <div className="section-header-with-actions">
                      <div>
                        <h2>Edit Profile</h2>
                        <p className="section-description">Update your profile information and preferences</p>
                      </div>
                      {hasChanges && (
                        <div className="change-actions">
                          <button className="reset-btn" onClick={handleReset}>
                            Reset
                          </button>
                          <span className="changes-text">Unsaved changes</span>
                        </div>
                      )}
                    </div>

                    {message.text && (
                      <div className={`message ${message.type}`}>
                        {message.type === 'success' && <Check size={16} />}
                        {message.type === 'error' && <AlertCircle size={16} />}
                        {message.text}
                      </div>
                    )}

                    <div className="profile-form">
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
                            <input 
                              type="file" 
                              accept="image/*" 
                              onChange={handleFileChange}
                              className="file-input"
                            />
                          </div>
                          <label className="upload-cta">
                            <span>Change Image</span>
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
                            value={profileForm.username}
                            onChange={(e) => handleProfileChange("username", e.target.value)}
                            required
                            placeholder="e.g., CreativeSoul"
                            minLength={3}
                            maxLength={30}
                          />
                          <div className="char-count">{profileForm.username.length}/30</div>
                        </div>

                        <div className="form-group">
                          <label>Bio *</label>
                          <textarea
                            rows="3"
                            value={profileForm.bio}
                            onChange={(e) => handleProfileChange("bio", e.target.value)}
                            placeholder="Tell us about your creative journey, skills, and what inspires you..."
                            required
                            minLength={10}
                            maxLength={500}
                          />
                          <div className="char-count">
                            {profileForm.bio.length}/500 • Minimum 10 characters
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
                              value={profileForm.location}
                              onChange={(e) => handleProfileChange("location", e.target.value)}
                              placeholder="City, Country"
                              maxLength={50}
                            />
                            <div className="char-count">{profileForm.location.length}/50</div>
                          </div>
                          <div className="form-group">
                            <label>Gender</label>
                            <select 
                              value={profileForm.gender} 
                              onChange={(e) => handleProfileChange("gender", e.target.value)}
                            >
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
                          <span className="selected-count">({profileForm.preferences.length} selected)</span>
                        </div>
                        <p className="section-description">What type of content do you enjoy creating?</p>
                        <div className="hashtag-container">
                          {preferencesList.map((tag) => (
                            <button
                              type="button"
                              key={tag}
                              className={`hashtag ${profileForm.preferences.includes(tag) ? "selected" : ""}`}
                              onClick={() => toggleHashtag("preferences", tag)}
                            >
                              {tag}
                              {profileForm.preferences.includes(tag) && (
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
                          <span className="selected-count">({profileForm.lookingFor.length} selected)</span>
                        </div>
                        <p className="section-description">What roles are you interested in?</p>
                        <div className="hashtag-container">
                          {lookingForList.map((tag) => (
                            <button
                              type="button"
                              key={tag}
                              className={`hashtag ${profileForm.lookingFor.includes(tag) ? "selected" : ""}`}
                              onClick={() => toggleHashtag("lookingFor", tag)}
                            >
                              {tag}
                              {profileForm.lookingFor.includes(tag) && (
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
                            placeholder="Video Creator, Public Figure, Graphic Designer..."
                            value={profileForm.tagline}
                            onChange={(e) => handleProfileChange("tagline", e.target.value)}
                            maxLength={100}
                          />
                          <div className="char-count">{profileForm.tagline.length}/100</div>
                        </div>

                        <div className="form-group">
                          <label>Collaboration Goals</label>
                          <input
                            type="text"
                            placeholder="Looking for a tech editor, brand partnerships, creative collaborations..."
                            value={profileForm.collabGoals}
                            onChange={(e) => handleProfileChange("collabGoals", e.target.value)}
                            maxLength={200}
                          />
                          <div className="char-count">{profileForm.collabGoals.length}/200</div>
                        </div>
                      </div>
                    </div>

                    <div className="settings-actions">
                      <button 
                        className="save-btn"
                        onClick={handleSaveProfile}
                        disabled={saving || !hasChanges}
                      >
                        <Save size={16} />
                        {saving ? "Saving..." : "Save Profile Changes"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Other tabs remain the same */}
                {activeTab === "privacy" && (
                  <div className="settings-section">
                    <h2>Privacy & Security</h2>
                    <p className="section-description">Control your privacy and security settings</p>
                    <div className="settings-grid">
                      <div className="setting-group">
                        <label>Account Privacy</label>
                        <div className="radio-group">
                          <label className="radio-option">
                            <input type="radio" name="privacy" value="public" defaultChecked />
                            <div className="radio-content">
                              <strong>Public</strong>
                              <span>Anyone can see your profile and content</span>
                            </div>
                          </label>
                          <label className="radio-option">
                            <input type="radio" name="privacy" value="private" />
                            <div className="radio-content">
                              <strong>Private</strong>
                              <span>Only approved followers can see your content</span>
                            </div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "notifications" && (
                  <div className="settings-section">
                    <h2>Notifications</h2>
                    <p className="section-description">Choose how you want to be notified</p>
                    <div className="settings-grid">
                      <div className="setting-group">
                        <label>Push Notifications</label>
                        <div className="toggle-group">
                          <label className="toggle">
                            <input type="checkbox" defaultChecked />
                            <span className="toggle-slider"></span>
                          </label>
                          <span className="toggle-label">Enabled</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "appearance" && (
                  <div className="settings-section">
                    <h2>Appearance</h2>
                    <p className="section-description">Customize how the app looks</p>
                    <div className="settings-grid">
                      <div className="setting-group">
                        <label>Theme</label>
                        <div className="theme-selector">
                          <button className="theme-option active">
                            <Sun size={20} />
                            <span>Light</span>
                          </button>
                          <button className="theme-option">
                            <Moon size={20} />
                            <span>Dark</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;