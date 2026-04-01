import React, { useState, useEffect } from "react";
import { Search, Filter, MapPin, Calendar, DollarSign, Clock, Users, Star, Briefcase, Plus, Zap, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUser } from '../context/UserContext';
import api from "../utils/api";
import "./JobListings.css";

const JobListings = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    category: "",
    budgetRange: "",
    location: "",
    skills: []
  });
  const [sortBy, setSortBy] = useState("newest");
  const [error, setError] = useState("");

  const categories = [
    "All Categories",
    "Video Editing",
    "Photo Editing", 
    "Graphic Design",
    "Web Development",
    "Content Writing",
    "Social Media Management",
    "Branding",
    "Animation",
    "Motion Graphics",
    "UI/UX Design",
    "3D Modeling",
    "Voice Over"
  ];

  const budgetRanges = [
    "All Budgets",
    "Under $100",
    "$100 - $500", 
    "$500 - $1000",
    "$1000 - $5000",
    "Over $5000"
  ];

  const skillTags = [
    "Video Editor", "Photographer", "Graphic Designer", "Web Developer",
    "Content Writer", "Social Media Manager", "Branding Expert", "Animator",
    "Motion Designer", "UI/UX Designer", "3D Artist", "Voice Actor"
  ];

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    filterAndSortJobs();
  }, [searchTerm, filters, sortBy, jobs]);

  const fetchJobs = async () => {
    setIsLoading(true);
    setError("");
    try {
      console.log("🔄 Fetching jobs from backend...");
      const res = await api.get("/jobs");
      if (res.data.success) {
        console.log("✅ Jobs fetched successfully:", res.data.jobs?.length || 0);
        setJobs(res.data.jobs || []);
      } else {
        console.log("⚠️ Using mock jobs as fallback");
        setJobs(generateMockJobs());
      }
    } catch (err) {
      console.error("❌ Error fetching jobs:", err);
      setError("Failed to load jobs. Please try again.");
      setJobs(generateMockJobs());
    } finally {
      setIsLoading(false);
    }
  };

  const generateMockJobs = () => {
    return [
      {
        _id: "1",
        title: "Video Editor for YouTube Channel",
        description: "Looking for an experienced video editor to edit weekly YouTube videos. Must be proficient in Premiere Pro and After Effects.",
        budget: 500,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        projectType: "Video Editing",
        hashtags: ["videoediting", "youtube", "premierepro"],
        location: "Remote",
        userId: {
          _id: "client1",
          username: "creative_studios",
          photo: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=150&fit=crop&crop=face",
          rating: 4.8
        },
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        applications: 12,
        featured: true
      },
      {
        _id: "2",
        title: "UI/UX Designer for Mobile App",
        description: "Need a talented UI/UX designer to create stunning interfaces for our new mobile application.",
        budget: 1200,
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        projectType: "UI/UX Design",
        hashtags: ["uiux", "mobileapp", "design"],
        location: "Remote",
        userId: {
          _id: "client2",
          username: "tech_startup",
          photo: "https://images.unsplash.com/photo-1556155092-490a1ba16284?w=150&h=150&fit=crop&crop=face",
          rating: 4.9
        },
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        applications: 8,
        featured: false
      }
    ];
  };

  const filterAndSortJobs = () => {
    let filtered = [...jobs];

    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.projectType.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filters.category && filters.category !== "All Categories") {
      filtered = filtered.filter(job => job.projectType === filters.category);
    }

    if (filters.budgetRange && filters.budgetRange !== "All Budgets") {
      filtered = filtered.filter(job => {
        const budget = job.budget;
        switch (filters.budgetRange) {
          case "Under $100": return budget < 100;
          case "$100 - $500": return budget >= 100 && budget <= 500;
          case "$500 - $1000": return budget > 500 && budget <= 1000;
          case "$1000 - $5000": return budget > 1000 && budget <= 5000;
          case "Over $5000": return budget > 5000;
          default: return true;
        }
      });
    }

    if (filters.location) {
      filtered = filtered.filter(job =>
        job.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.skills.length > 0) {
      filtered = filtered.filter(job =>
        filters.skills.some(skill =>
          job.hashtags?.some(tag => tag.toLowerCase().includes(skill.toLowerCase()))
        )
      );
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt) - new Date(a.createdAt);
        case "oldest":
          return new Date(a.createdAt) - new Date(b.createdAt);
        case "budget-high":
          return b.budget - a.budget;
        case "budget-low":
          return a.budget - b.budget;
        case "deadline":
          return new Date(a.deadline) - new Date(b.deadline);
        default:
          return 0;
      }
    });

    setFilteredJobs(filtered);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const handleSkillToggle = (skill) => {
    setFilters(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const clearFilters = () => {
    setFilters({
      category: "",
      budgetRange: "",
      location: "",
      skills: []
    });
    setSearchTerm("");
    setSortBy("newest");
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

  const isMyJob = (job) => {
    return user && job.userId?._id === user._id;
  };

  const handleApplyJob = (jobId) => {
    navigate(`/apply-job/${jobId}`);
  };

  const handlePostJob = () => {
    navigate('/post-job');
  };

  const handleSaveJob = async (jobId) => {
    try {
      console.log("Saving job:", jobId);
      // Implement save functionality
    } catch (error) {
      console.error("Error saving job:", error);
    }
  };

  const JobCard = ({ job }) => {
    const isUrgent = new Date(job.deadline) - new Date() < 3 * 24 * 60 * 60 * 1000;
    const isOwner = isMyJob(job);
    
    return (
      <div className={`job-card ${job.featured ? 'featured' : ''} ${isUrgent ? 'urgent' : ''}`}>
        {job.featured && <div className="featured-badge">⭐ Featured</div>}
        {isUrgent && <div className="urgent-badge">⚡ Urgent</div>}
        
        <div className="job-header">
          <div className="employer-info">
            <img 
              src={job.userId?.photo || `https://via.placeholder.com/48/6366f1/ffffff?text=${job.userId?.username?.charAt(0) || 'C'}`}
              alt={job.userId?.username}
              className="employer-avatar"
            />
            <div className="employer-details">
              <h4>{job.userId?.username || "Unknown Client"}</h4>
              <div className="employer-rating">
                <Star size={14} fill="currentColor" />
                <span>{job.userId?.rating || 4.5}</span>
                <span className="rating-count">(24)</span>
              </div>
            </div>
          </div>
          <div className="job-meta">
            <span className="post-time">{formatTime(job.createdAt)}</span>
            <span className="applications">
              <Users size={14} />
              {job.applications || 0}
            </span>
          </div>
        </div>

        <div className="job-content">
          <h3 className="job-title">{job.title}</h3>
          <p className="job-description">{job.description}</p>
          
          <div className="job-details">
            <div className="detail-item">
              <DollarSign size={16} />
              <span>${job.budget?.toLocaleString()}</span>
            </div>
            <div className="detail-item">
              <MapPin size={16} />
              <span>{job.location}</span>
            </div>
            <div className="detail-item">
              <Calendar size={16} />
              <span className={isUrgent ? 'urgent-text' : ''}>
                {formatDeadline(job.deadline)}
              </span>
            </div>
            <div className="detail-item">
              <Briefcase size={16} />
              <span>{job.projectType}</span>
            </div>
          </div>

          {job.hashtags && job.hashtags.length > 0 && (
            <div className="job-tags">
              {job.hashtags.map((tag, index) => (
                <span key={index} className="tag">#{tag}</span>
              ))}
            </div>
          )}
        </div>

        <div className="job-actions">
          {isOwner ? (
            <button 
              className="responses-btn"
              onClick={() => navigate(`/applications/${job._id}`)}
            >
              <Users size={16} />
              View Responses ({job.applications || 0})
            </button>
          ) : (
            <>
              <button 
                className="apply-btn"
                onClick={() => handleApplyJob(job._id)}
              >
                <Zap size={16} />
                Apply Now
              </button>
              <button 
                className="save-btn"
                onClick={() => handleSaveJob(job._id)}
              >
                <Clock size={16} />
                Save
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="job-listings-page">
      {/* Hero Section */}
      <div className="jobs-hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1>Discover Your Next <span className="gradient-text">Big Project</span></h1>
            <p>Connect with top clients and find opportunities that match your skills</p>
            <div className="hero-stats">
              <div className="stat">
                <strong>{jobs.length}+</strong>
                <span>Active Jobs</span>
              </div>
              <div className="stat">
                <strong>98%</strong>
                <span>Success Rate</span>
              </div>
              <div className="stat">
                <strong>24h</strong>
                <span>Avg. Response</span>
              </div>
            </div>
          </div>
          <div className="hero-actions">
            <button 
              className="post-job-btn hero-btn"
              onClick={handlePostJob}
            >
              <Plus size={20} />
              Post a Job
            </button>
          </div>
        </div>
        <div className="hero-graphics">
          <div className="floating-card card-1">
            <Briefcase size={24} />
            <span>Design</span>
          </div>
          <div className="floating-card card-2">
            <TrendingUp size={24} />
            <span>Development</span>
          </div>
          <div className="floating-card card-3">
            <Zap size={24} />
            <span>Marketing</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          {error}
          <button onClick={fetchJobs}>Retry</button>
        </div>
      )}

      <div className="jobs-container">
        {/* Filters Sidebar */}
        <aside className="filters-sidebar">
          <div className="filters-header">
            <Filter size={20} />
            <h3>Filters</h3>
            <button className="clear-filters" onClick={clearFilters}>
              Clear All
            </button>
          </div>

          <div className="filter-group">
            <label>Search Jobs</label>
            <div className="search-input-wrapper">
              <Search size={18} />
              <input
                type="text"
                placeholder="Job title, description, or skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <label>Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Budget Range</label>
            <select
              value={filters.budgetRange}
              onChange={(e) => handleFilterChange('budgetRange', e.target.value)}
            >
              {budgetRanges.map(range => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Location</label>
            <input
              type="text"
              placeholder="City, state, or remote"
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Required Skills</label>
            <div className="skills-filter">
              {skillTags.map(skill => (
                <button
                  key={skill}
                  className={`skill-filter-tag ${filters.skills.includes(skill) ? 'selected' : ''}`}
                  onClick={() => handleSkillToggle(skill)}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          {(filters.skills.length > 0 || filters.category || filters.budgetRange || filters.location) && (
            <div className="active-filters">
              <h4>Active Filters</h4>
              <div className="active-filters-list">
                {filters.category && filters.category !== "All Categories" && (
                  <span className="active-filter">
                    {filters.category}
                    <button onClick={() => handleFilterChange('category', '')}>×</button>
                  </span>
                )}
                {filters.budgetRange && filters.budgetRange !== "All Budgets" && (
                  <span className="active-filter">
                    {filters.budgetRange}
                    <button onClick={() => handleFilterChange('budgetRange', '')}>×</button>
                  </span>
                )}
                {filters.location && (
                  <span className="active-filter">
                    {filters.location}
                    <button onClick={() => handleFilterChange('location', '')}>×</button>
                  </span>
                )}
                {filters.skills.map(skill => (
                  <span key={skill} className="active-filter">
                    {skill}
                    <button onClick={() => handleSkillToggle(skill)}>×</button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main className="jobs-main">
          <div className="jobs-header-bar">
            <div className="jobs-stats">
              <h2>Available Opportunities</h2>
              <span className="jobs-count">{filteredJobs.length} jobs found</span>
            </div>
            <div className="sort-options">
              <label>Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="budget-high">Budget: High to Low</option>
                <option value="budget-low">Budget: Low to High</option>
                <option value="deadline">Deadline</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="loader-container">
              <div className="loader"></div>
              <p>Loading amazing opportunities...</p>
            </div>
          ) : filteredJobs.length > 0 ? (
            <div className="jobs-grid">
              {filteredJobs.map(job => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          ) : (
            <div className="no-jobs-placeholder">
              <div className="placeholder-icon">
                <Briefcase size={64} />
              </div>
              <h3>No jobs found</h3>
              <p>Try adjusting your filters or search terms to find more opportunities.</p>
              <button className="clear-filters-btn" onClick={clearFilters}>
                Clear All Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default JobListings;