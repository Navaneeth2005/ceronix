import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Home, Plus, Briefcase, User as UserIcon, MessageCircle, Bell, 
  Settings as SettingsIcon, Bookmark, Heart, Share, Eye, MessageSquare,
  FileText, Users, Calendar, MapPin, DollarSign, Menu, LogOut, X,
  Zap, TrendingUp, Sparkles, Filter, ChevronRight, Crown, Moon, Sun
} from "lucide-react";
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import { Button, Card, Badge, Avatar, Spinner, Input } from '../components/ModernComponents';
import api from "../utils/api";
import "./Dashboard.css";

// Components
import CreatePost from "../components/CreatePost";
import GetHired from "../components/GetHired";
import Messages from "../components/Messages";
import SettingsModal from "./SettingsModal";
import ManagePosts from "../components/ManagePosts";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const [activeSection, setActiveSection] = useState("feed");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, staggerChildren: 0.1 } }
  };

  useEffect(() => {
    // Redirect logic and data fetching here (keeping your original logic)
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/posts/feed");
      setPosts(res.data.posts || []);
    } catch (err) {
      setPosts(generateMockPosts()); // Fallback to your mock generator
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="dashboard-root">
      {/* --- Top Navigation Bar --- */}
      <nav className="top-nav">
        <div className="nav-left">
          <div className="brand">
            <div className="brand-icon"><Zap size={20} fill="currentColor" /></div>
            <span className="brand-name">Creonix</span>
          </div>
          <div className="search-wrapper">
            <Search size={18} />
            <input type="text" placeholder="Search creators, projects..." />
            <kbd>⌘K</kbd>
          </div>
        </div>

        <div className="nav-right">
          <button className="btn-icon"><Bell size={20} /><span className="dot" /></button>
          <button className="btn-icon" onClick={() => setActiveSection("messages")}><MessageCircle size={20} /></button>
          <div className="user-profile-trigger" onClick={() => navigate('/profile-display')}>
             <img src={user?.photo || "https://ui-avatars.com/api/?name=" + user?.username} alt="avatar" />
             <div className="user-meta-header">
               <span className="user-name">{user?.username}</span>
               <span className="user-status">Pro Member</span>
             </div>
          </div>
        </div>
      </nav>

      <div className="layout-body">
        {/* --- Sidebar --- */}
        <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
          <div className="sidebar-content">
            <div className="nav-group">
              <label>Main Menu</label>
              <SidebarItem icon={<Home />} label="Feed" active={activeSection === 'feed'} onClick={() => setActiveSection('feed')} />
              <SidebarItem icon={<Briefcase />} label="Job Board" active={activeSection === 'jobs'} onClick={() => setActiveSection('jobs')} />
              <SidebarItem icon={<Users />} label="Community" />
            </div>

            <div className="nav-group">
              <label>Personal</label>
              <SidebarItem icon={<FileText />} label="My Work" active={activeSection === 'my-posts'} onClick={() => setActiveSection('my-posts')} />
              <SidebarItem icon={<Bookmark />} label="Saved" />
              <SidebarItem icon={<MessageCircle />} label="Messages" onClick={() => setActiveSection('messages')} />
            </div>

            <div className="sidebar-card">
              <Sparkles size={20} className="sparkle-icon" />
              <p>Want to get hired faster?</p>
              <button className="btn-upgrade">Complete Profile</button>
            </div>
          </div>

          <div className="sidebar-footer">
            <SidebarItem icon={<LogOut />} label="Logout" onClick={logout} className="logout-item" />
          </div>
        </aside>

        {/* --- Main Content Area --- */}
        <main className="content-area">
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeSection}
              initial="hidden"
              animate="visible"
              variants={containerVariants}
              className="content-container"
            >
              {activeSection === "feed" && (
                <>
                  <div className="page-header">
                    <div>
                      <h1>Good morning, {user?.username}</h1>
                      <p>Here’s what’s happening in the creative world today.</p>
                    </div>
                    <button className="btn-create" onClick={() => setActiveSection("create-post")}>
                      <Plus size={18} /> New Project
                    </button>
                  </div>

                  <div className="feed-grid">
                    {posts.map(post => <ProjectCard key={post._id} post={post} />)}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* --- Right Sidebar (Trending) --- */}
        <aside className="right-rail">
           <div className="rail-widget">
             <h3>Trending Topics</h3>
             <div className="topic-list">
               {['#UIUX', '#Motion', '#React', '#Freelance'].map(tag => (
                 <div key={tag} className="topic-item">
                   <span>{tag}</span>
                   <TrendingUp size={14} />
                 </div>
               ))}
             </div>
           </div>
        </aside>
      </div>
    </div>
  );
};

// Sub-components for cleaner JSX
const SidebarItem = ({ icon, label, active, onClick, className = "" }) => (
  <button className={`nav-btn ${active ? 'active' : ''} ${className}`} onClick={onClick}>
    {icon}
    <span>{label}</span>
    {active && <motion.div layoutId="pill" className="active-pill" />}
  </button>
);

const ProjectCard = ({ post }) => (
  <motion.div variants={{hidden: {opacity: 0}, visible: {opacity: 1}}} className="project-card">
    <div className="card-media">
      <img src={post.mediaUrl} alt="work" />
      <div className="card-overlay">
        <button className="btn-blur"><Heart size={18} /></button>
        <button className="btn-blur"><Bookmark size={18} /></button>
      </div>
    </div>
    <div className="card-body">
      <div className="card-user">
        <img src={post.userId?.photo} alt="user" />
        <div>
          <h4>{post.title}</h4>
          <span>{post.userId?.username}</span>
        </div>
      </div>
      <div className="card-stats">
        <span><Heart size={14} /> {post.likes?.length || 0}</span>
        <span><MessageCircle size={14} /> {post.comments?.length || 0}</span>
      </div>
    </div>
  </motion.div>
);

export default Dashboard;