import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Calendar, DollarSign, MapPin, Briefcase, Hash } from 'lucide-react';
import { useUser } from '../context/UserContext';
import api from '../utils/api';
import './EditJob.css';

const EditJob = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    deadline: '',
    projectType: '',
    location: 'Remote',
    hashtags: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Project types from your Job model
  const projectTypes = [
    'Video Editing', 'Photo Editing', 'Graphic Design', 'Web Development',
    'Content Writing', 'Social Media Management', 'Branding', 'Animation',
    'Motion Graphics', 'UI/UX Design', '3D Modeling', 'Voice Over'
  ];

  // Locations from your Job model
  const locations = [
    'Remote', 'On-site', 'Hybrid', 
    'New York, NY', 'San Francisco, CA', 'Los Angeles, CA', 
    'Chicago, IL', 'Austin, TX'
  ];

  useEffect(() => {
    fetchJobDetails();
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      setFetchLoading(true);
      setError('');
      
      console.log('📡 Fetching job details for:', jobId);
      const res = await api.get(`/jobs/${jobId}`);
      
      if (res.data.success) {
        const job = res.data.job;
        console.log('✅ Job details:', job);
        
        // Format the date for the input field (YYYY-MM-DD)
        const deadlineDate = job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '';
        
        setFormData({
          title: job.title || '',
          description: job.description || '',
          budget: job.budget || '',
          deadline: deadlineDate,
          projectType: job.projectType || '',
          location: job.location || 'Remote',
          hashtags: job.hashtags ? job.hashtags.join(', ') : ''
        });
      } else {
        setError('Failed to load job details');
      }
    } catch (error) {
      console.error('❌ Error fetching job:', error);
      setError('Failed to load job details. Please try again.');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);
      setError('');
      setSuccess('');

      // Validation
      if (!formData.title || !formData.description || !formData.budget || !formData.deadline || !formData.projectType) {
        setError('Please fill in all required fields');
        return;
      }

      if (formData.budget < 1) {
        setError('Budget must be at least $1');
        return;
      }

      // Prepare data for API
      const submitData = {
        title: formData.title,
        description: formData.description,
        budget: parseInt(formData.budget),
        deadline: formData.deadline,
        projectType: formData.projectType,
        location: formData.location,
        hashtags: formData.hashtags 
          ? formData.hashtags.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
          : []
      };

      console.log('📡 Updating job with data:', submitData);
      
      const res = await api.put(`/jobs/${jobId}`, submitData);
      
      if (res.data.success) {
        setSuccess('Job updated successfully!');
        setTimeout(() => {
          navigate('/my-jobs');
        }, 1500);
      } else {
        setError(res.data.message || 'Failed to update job');
      }
    } catch (error) {
      console.error('❌ Error updating job:', error);
      setError(error.response?.data?.message || 'Failed to update job. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="edit-job-page">
        <header className="page-header">
          <div className="header-content">
            <button className="back-btn" onClick={() => navigate(-1)}>
              <ArrowLeft size={24} />
            </button>
            <div className="header-text">
              <h1>Edit Job</h1>
            </div>
          </div>
        </header>
        <div className="loading-container">
          <div className="loader"></div>
          <p>Loading job details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="edit-job-page">
      <header className="page-header">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={24} />
          </button>
          <div className="header-text">
            <h1>Edit Job</h1>
            <p>Update your job posting</p>
          </div>
        </div>
      </header>

      <div className="page-content">
        <div className="edit-job-container">
          {error && (
            <div className="error-message">
              <p>{error}</p>
            </div>
          )}
          
          {success && (
            <div className="success-message">
              <p>{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="edit-job-form">
            <div className="form-group">
              <label htmlFor="title">Job Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter job title"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Job Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the job requirements, responsibilities, and expectations"
                rows="5"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="budget">
                  <DollarSign size={16} />
                  Budget ($) *
                </label>
                <input
                  type="number"
                  id="budget"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  placeholder="500"
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="deadline">
                  <Calendar size={16} />
                  Deadline *
                </label>
                <input
                  type="date"
                  id="deadline"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="projectType">
                  <Briefcase size={16} />
                  Project Type *
                </label>
                <select
                  id="projectType"
                  name="projectType"
                  value={formData.projectType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select project type</option>
                  {projectTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="location">
                  <MapPin size={16} />
                  Location
                </label>
                <select
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                >
                  {locations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="hashtags">
                <Hash size={16} />
                Hashtags
              </label>
              <input
                type="text"
                id="hashtags"
                name="hashtags"
                value={formData.hashtags}
                onChange={handleChange}
                placeholder="video, editing, youtube, social media (separate with commas)"
              />
              <small>Separate tags with commas</small>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => navigate('/my-jobs')}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="save-btn"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="spinner"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Update Job
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditJob;