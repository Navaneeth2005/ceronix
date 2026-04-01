import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  X, Shield, Bell, Lock, Globe, Download, Trash2, User, 
  Mail, LogOut, Palette, Moon, Sun, Settings as SettingsIcon,
  ArrowLeft
} from "lucide-react";
import { useUser } from "../context/UserContext";
import api from "../utils/api";
import "./Settings.css";

const Settings = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  
  const [settings, setSettings] = useState({
    username: user?.username || "",
    email: user?.email || "",
    accountPrivacy: "public",
    profileVisibility: true,
    twoFactorAuth: false,
    pushNotifications: true,
    emailNotifications: true,
    theme: "dark",
    autoSave: true,
    dataSaving: false
  });

  useEffect(() => {
    if (user) {
      setSettings(prev => ({
        ...prev,
        username: user.username || "",
        email: user.email || ""
      }));
    }
  }, [user]);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
    
    if (key === 'theme') {
      document.documentElement.setAttribute('data-theme', value);
    }
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log("Settings saved:", settings);
      alert("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Error saving settings");
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = () => {
    alert("Data export feature coming soon!");
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      alert("Account deletion feature coming soon!");
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="settings-page">
      {/* Header */}
      <header className="settings-header">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          <div className="header-main">
            <Shield className="header-icon" />
            <div className="header-text">
              <h1>Settings</h1>
              <p>Manage your account preferences</p>
            </div>
          </div>
        </div>
      </header>

      <div className="settings-body">
        {/* Sidebar */}
        <div className="settings-sidebar">
          <div className="user-profile-preview">
            <div className="user-avatar">
              {user?.photo ? (
                <img src={user.photo} alt="Profile" />
              ) : (
                <User size={24} />
              )}
            </div>
            <div className="user-info">
              <strong>{user?.username || "User"}</strong>
              <span>{user?.email || "user@example.com"}</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            <button 
              className={`nav-item ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              <User size={20} />
              <span>Profile</span>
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
          {/* Profile Settings */}
          {activeTab === "profile" && (
            <div className="settings-section">
              <h2>Profile Settings</h2>
              <p className="section-description">Manage your public profile information</p>

              <div className="settings-grid">
                <div className="setting-group">
                  <label>Username</label>
                  <input
                    type="text"
                    value={settings.username}
                    onChange={(e) => handleSettingChange("username", e.target.value)}
                    placeholder="Enter your username"
                  />
                </div>

                <div className="setting-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleSettingChange("email", e.target.value)}
                    placeholder="Enter your email"
                  />
                </div>

                <div className="profile-actions">
                  <button 
                    className="action-btn primary"
                    onClick={() => navigate('/profile-display')}
                  >
                    <User size={16} />
                    View My Profile
                  </button>
                  <button 
                    className="action-btn secondary"
                    onClick={() => navigate('/profile')}
                  >
                    <SettingsIcon size={16} />
                    Edit Profile
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Privacy & Security */}
          {activeTab === "privacy" && (
            <div className="settings-section">
              <h2>Privacy & Security</h2>
              <p className="section-description">Control your privacy and security settings</p>

              <div className="settings-grid">
                <div className="setting-group">
                  <label>Account Privacy</label>
                  <div className="radio-group">
                    <label className="radio-option">
                      <input
                        type="radio"
                        name="privacy"
                        value="public"
                        checked={settings.accountPrivacy === "public"}
                        onChange={(e) => handleSettingChange("accountPrivacy", e.target.value)}
                      />
                      <div className="radio-content">
                        <strong>Public</strong>
                        <span>Anyone can see your profile and content</span>
                      </div>
                    </label>
                    <label className="radio-option">
                      <input
                        type="radio"
                        name="privacy"
                        value="private"
                        checked={settings.accountPrivacy === "private"}
                        onChange={(e) => handleSettingChange("accountPrivacy", e.target.value)}
                      />
                      <div className="radio-content">
                        <strong>Private</strong>
                        <span>Only approved followers can see your content</span>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="setting-group">
                  <label>Two-Factor Authentication</label>
                  <div className="toggle-group">
                    <label className="toggle">
                      <input
                        type="checkbox"
                        checked={settings.twoFactorAuth}
                        onChange={(e) => handleSettingChange("twoFactorAuth", e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className="toggle-label">
                      {settings.twoFactorAuth ? "2FA Enabled" : "2FA Disabled"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <div className="settings-section">
              <h2>Notifications</h2>
              <p className="section-description">Choose how you want to be notified</p>

              <div className="settings-grid">
                <div className="setting-group">
                  <label>Push Notifications</label>
                  <div className="toggle-group">
                    <label className="toggle">
                      <input
                        type="checkbox"
                        checked={settings.pushNotifications}
                        onChange={(e) => handleSettingChange("pushNotifications", e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className="toggle-label">
                      {settings.pushNotifications ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>

                <div className="setting-group">
                  <label>Email Notifications</label>
                  <div className="toggle-group">
                    <label className="toggle">
                      <input
                        type="checkbox"
                        checked={settings.emailNotifications}
                        onChange={(e) => handleSettingChange("emailNotifications", e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className="toggle-label">
                      {settings.emailNotifications ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Appearance */}
          {activeTab === "appearance" && (
            <div className="settings-section">
              <h2>Appearance</h2>
              <p className="section-description">Customize how the app looks</p>

              <div className="settings-grid">
                <div className="setting-group">
                  <label>Theme</label>
                  <div className="theme-selector">
                    <button 
                      className={`theme-option ${settings.theme === "light" ? "active" : ""}`}
                      onClick={() => handleSettingChange("theme", "light")}
                    >
                      <Sun size={20} />
                      <span>Light</span>
                    </button>
                    <button 
                      className={`theme-option ${settings.theme === "dark" ? "active" : ""}`}
                      onClick={() => handleSettingChange("theme", "dark")}
                    >
                      <Moon size={20} />
                      <span>Dark</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="settings-actions">
            <button 
              className="save-btn"
              onClick={handleSaveSettings}
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;