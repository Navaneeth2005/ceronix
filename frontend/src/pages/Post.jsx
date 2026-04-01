import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import UserProfileModal from './UserProfileModal';

export default function Post() {
  const [userProfile, setUserProfile] = useState(null);
  const [postContent, setPostContent] = useState('');
  const [posts, setPosts] = useState([]);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const res = await api.get('/profile');
      if (res.data?.success) {
        setUserProfile(res.data.user);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleSubmitPost = async (e) => {
    e.preventDefault();
    if (!postContent.trim()) return;

    const newPost = {
      id: Date.now(),
      content: postContent,
      username: userProfile?.username || 'Anonymous',
      userPhoto: userProfile?.photo,
      userId: userProfile?._id || 'current-user',
      timestamp: new Date().toLocaleString(),
      likes: [],
      comments: []
    };

    setPosts(prev => [newPost, ...prev]);
    setPostContent('');
  };

  const handleProfileClick = (e, userId) => {
    // Comprehensive event prevention
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent?.stopImmediatePropagation?.();
    
    // Prevent any default browser behavior
    e.nativeEvent?.preventDefault?.();
    
    console.log('🖱️ Profile clicked for user:', userId);
    setSelectedUserId(userId);
    setIsProfileModalOpen(true);
    
    // Return false as additional prevention
    return false;
  };

  // Generate avatar using SVG data URI - no external dependencies
  const generateAvatar = (name, size = 40, background = '007bff') => {
    const initials = name
      ? name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2)
      : 'U';
    
    return `data:image/svg+xml;base64,${btoa(`
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#${background}"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" 
              fill="white" font-family="Arial, sans-serif" font-size="${size * 0.4}" 
              font-weight="bold">${initials}</text>
      </svg>
    `)}`;
  };

  // Mock function to simulate different users for demo
  const getMockUserForPost = (post) => {
    const mockUsers = [
      { 
        _id: 'user1', 
        username: 'john_doe', 
        name: 'John Doe', 
        photo: null,
        color: '007bff'
      },
      { 
        _id: 'user2', 
        username: 'sarah_smith', 
        name: 'Sarah Smith', 
        photo: null,
        color: '28a745'
      },
      { 
        _id: 'user3', 
        username: 'mike_jones', 
        name: 'Mike Jones', 
        photo: null,
        color: 'dc3545'
      },
      { 
        _id: 'user4', 
        username: 'emily_wilson', 
        name: 'Emily Wilson', 
        photo: null,
        color: '6f42c1'
      }
    ];
    return mockUsers[post.id % mockUsers.length] || { 
      _id: 'demo-user', 
      username: 'Demo User', 
      name: 'Demo User',
      color: '17a2b8'
    };
  };

  // Dedicated profile area component with strong click isolation
  const ProfileArea = ({ user, children }) => {
    const handleClick = (e) => {
      handleProfileClick(e, user._id);
    };

    return (
      <div 
        onClick={handleClick}
        style={{ 
          cursor: 'pointer', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px',
          padding: '8px',
          borderRadius: '8px',
          transition: 'background-color 0.2s',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none'
        }}
        onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
      >
        {children}
      </div>
    );
  };

  return (
    <div 
      className="post-container" 
      style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}
      onClick={(e) => {
        // Prevent any click propagation from the container
        e.stopPropagation();
      }}
    >
      {/* Create Post */}
      <div className="create-post" style={{
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        border: '1px solid #e1e5e9'
      }}>
        <h3 style={{ margin: '0 0 16px 0', color: '#333' }}>Create Post</h3>
        <form onSubmit={handleSubmitPost}>
          <textarea
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            placeholder="What's on your mind?"
            rows="3"
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px',
              resize: 'vertical',
              fontFamily: 'inherit',
              marginBottom: '12px'
            }}
          />
          <button 
            type="submit" 
            disabled={!postContent.trim()}
            style={{
              background: postContent.trim() ? '#007bff' : '#6c757d',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: postContent.trim() ? 'pointer' : 'not-allowed',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            Post
          </button>
        </form>
      </div>

      {/* Display Posts */}
      <div className="posts-list">
        {/* User's created posts */}
        {posts.map(post => {
          const postUser = getMockUserForPost(post);
          
          return (
            <div key={post.id} className="post" style={{
              background: 'white',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: '1px solid #e1e5e9'
            }}>
              <div className="post-header">
                <ProfileArea user={postUser}>
                  <img 
                    src={generateAvatar(postUser.username || postUser.name, 40, postUser.color)}
                    alt="Profile"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: `2px solid #${postUser.color}`
                    }}
                  />
                  <div className="post-user-details">
                    <strong style={{ display: 'block', color: '#333', fontSize: '14px' }}>
                      {postUser.username}
                    </strong>
                    <span className="post-time" style={{ fontSize: '12px', color: '#666' }}>
                      {post.timestamp}
                    </span>
                  </div>
                </ProfileArea>
              </div>
              
              <div className="post-content" style={{ 
                margin: '12px 0', 
                padding: '0 12px',
                lineHeight: '1.5',
                color: '#333',
                fontSize: '14px'
              }}>
                {post.content}
              </div>

              {/* Post Actions */}
              <div className="post-actions" style={{ 
                display: 'flex', 
                gap: '16px', 
                padding: '12px',
                borderTop: '1px solid #e1e5e9'
              }}>
                <button style={{ 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#666',
                  fontSize: '13px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  ❤️ {post.likes?.length || 0}
                </button>
                <button style={{ 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#666',
                  fontSize: '13px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  💬 {post.comments?.length || 0}
                </button>
                <button style={{ 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#666',
                  fontSize: '13px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  🔄 Share
                </button>
              </div>
            </div>
          );
        })}

        {/* Demo posts for testing */}
        {posts.length === 0 && (
          <>
            {/* Demo Post 1 */}
            <div className="post" style={{
              background: 'white',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: '1px solid #e1e5e9'
            }}>
              <div className="post-header">
                <ProfileArea user={{ _id: 'user1', username: 'john_doe', name: 'John Doe' }}>
                  <img 
                    src={generateAvatar('John Doe', 40, '007bff')}
                    alt="John Doe"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '2px solid #007bff'
                    }}
                  />
                  <div className="post-user-details">
                    <strong style={{ display: 'block', color: '#333', fontSize: '14px' }}>
                      john_doe
                    </strong>
                    <span className="post-time" style={{ fontSize: '12px', color: '#666' }}>
                      Just now
                    </span>
                  </div>
                </ProfileArea>
              </div>
              
              <div className="post-content" style={{ 
                margin: '12px 0', 
                padding: '0 12px',
                lineHeight: '1.5',
                color: '#333',
                fontSize: '14px'
              }}>
                Just launched my new portfolio website! 🚀 So excited to share my work with everyone! #webdev #portfolio
              </div>

              <div className="post-actions" style={{ 
                display: 'flex', 
                gap: '16px', 
                padding: '12px',
                borderTop: '1px solid #e1e5e9'
              }}>
                <button style={{ 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#666',
                  fontSize: '13px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  ❤️ 12
                </button>
                <button style={{ 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#666',
                  fontSize: '13px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  💬 3
                </button>
                <button style={{ 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#666',
                  fontSize: '13px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  🔄 Share
                </button>
              </div>
            </div>

            {/* Demo Post 2 */}
            <div className="post" style={{
              background: 'white',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              border: '1px solid #e1e5e9'
            }}>
              <div className="post-header">
                <ProfileArea user={{ _id: 'user2', username: 'sarah_smith', name: 'Sarah Smith' }}>
                  <img 
                    src={generateAvatar('Sarah Smith', 40, '28a745')}
                    alt="Sarah Smith"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '2px solid #28a745'
                    }}
                  />
                  <div className="post-user-details">
                    <strong style={{ display: 'block', color: '#333', fontSize: '14px' }}>
                      sarah_smith
                    </strong>
                    <span className="post-time" style={{ fontSize: '12px', color: '#666' }}>
                      2 hours ago
                    </span>
                  </div>
                </ProfileArea>
              </div>
              
              <div className="post-content" style={{ 
                margin: '12px 0', 
                padding: '0 12px',
                lineHeight: '1.5',
                color: '#333',
                fontSize: '14px'
              }}>
                Working on an exciting new React project! Can't wait to show you what we're building. #reactjs #webdevelopment
              </div>

              <div className="post-actions" style={{ 
                display: 'flex', 
                gap: '16px', 
                padding: '12px',
                borderTop: '1px solid #e1e5e9'
              }}>
                <button style={{ 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#666',
                  fontSize: '13px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  ❤️ 8
                </button>
                <button style={{ 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#666',
                  fontSize: '13px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  💬 1
                </button>
                <button style={{ 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  color: '#666',
                  fontSize: '13px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  🔄 Share
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* User Profile Modal */}
      <UserProfileModal
        userId={selectedUserId}
        isOpen={isProfileModalOpen}
        onClose={() => {
          setIsProfileModalOpen(false);
          setSelectedUserId(null);
        }}
      />
    </div> 
  );
}