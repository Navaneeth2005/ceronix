// frontend/src/components/PostList.jsx
import React from 'react';
import { Heart, MessageCircle, Bookmark, Share } from 'lucide-react';
import './PostList.css';

const PostList = ({ posts }) => {
  const handleLike = async (postId) => {
    try {
      // Add like functionality here
      console.log('Liking post:', postId);
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleSave = async (postId) => {
    try {
      // Add save functionality here
      console.log('Saving post:', postId);
    } catch (error) {
      console.error('Error saving post:', error);
    }
  };

  if (!posts || posts.length === 0) {
    return (
      <div className="no-posts">
        <div className="no-posts-content">
          <h3>No posts yet</h3>
          <p>Be the first to share your creative work!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="post-list">
      {posts.map((post) => (
        <div key={post._id} className="post-card">
          {/* Post Header */}
          <div className="post-header">
            <div className="user-info">
              <div className="user-avatar">
                {post.userId?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="user-details">
                <span className="username">@{post.userId || 'user'}</span>
                <span className="post-time">
                  {new Date(post.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Post Content */}
          <div className="post-content">
            <h3 className="post-title">{post.title}</h3>
            <p className="post-description">{post.description}</p>
          </div>

          {/* Post Media - THIS IS WHAT DISPLAYS THE IMAGES/VIDEOS */}
          {post.mediaUrl && (
            <div className="post-media">
              {post.mediaType === 'video' ? (
                <video 
                  src={`http://localhost:5000${post.mediaUrl}`}
                  controls 
                  className="media-element"
                  poster="/video-poster.jpg"
                >
                  Your browser does not support the video tag.
                </video>
              ) : (
                <img 
                  src={`http://localhost:5000${post.mediaUrl}`}
                  alt={post.title}
                  className="media-element"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    console.error('Failed to load image:', post.mediaUrl);
                  }}
                />
              )}
            </div>
          )}

          {/* Post Hashtags */}
          {post.hashtags && post.hashtags.length > 0 && (
            <div className="post-hashtags">
              {post.hashtags.map((tag, index) => (
                <span key={index} className="hashtag">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Post Actions */}
          <div className="post-actions">
            <button 
              className="action-btn like-btn"
              onClick={() => handleLike(post._id)}
            >
              <Heart size={20} />
              <span>{post.likes?.length || 0}</span>
            </button>
            
            <button className="action-btn comment-btn">
              <MessageCircle size={20} />
              <span>{post.comments?.length || 0}</span>
            </button>
            
            <button 
              className="action-btn save-btn"
              onClick={() => handleSave(post._id)}
            >
              <Bookmark size={20} />
              <span>{post.saves?.length || 0}</span>
            </button>
            
            <button className="action-btn share-btn">
              <Share size={20} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PostList;