class PostStorage {
  static STORAGE_KEY = 'creonix_posts';
  static SAVED_POSTS_KEY = 'creonix_saved_posts';

  // Get all posts
  static getPosts() {
    try {
      const posts = localStorage.getItem(this.STORAGE_KEY);
      return posts ? JSON.parse(posts) : [];
    } catch (error) {
      console.error('Error getting posts:', error);
      return [];
    }
  }

  // Save a post with proper user data
  static savePost(post, currentUser) {
    try {
      const posts = this.getPosts();
      const newPost = {
        id: Date.now() + Math.random(),
        content: post.content,
        username: currentUser?.username || 'User',
        userPhoto: currentUser?.photo || '',
        userTagline: currentUser?.tagline || '',
        userLocation: currentUser?.location || '',
        timestamp: new Date().toISOString(),
        likes: 0,
        comments: [],
        saved: false,
        userId: currentUser?.id || 'unknown'
      };
      
      posts.unshift(newPost);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(posts));
      return newPost;
    } catch (error) {
      console.error('Error saving post:', error);
      return null;
    }
  }

  // Get posts by specific user
  static getUserPosts(username) {
    const posts = this.getPosts();
    return posts.filter(post => post.username === username);
  }

  // Get saved posts
  static getSavedPosts() {
    try {
      const saved = localStorage.getItem(this.SAVED_POSTS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error getting saved posts:', error);
      return [];
    }
  }

  // Save a post to saved posts
  static addToSavedPosts(post) {
    try {
      const savedPosts = this.getSavedPosts();
      if (!savedPosts.find(p => p.id === post.id)) {
        savedPosts.unshift({ ...post, saved: true });
        localStorage.setItem(this.SAVED_POSTS_KEY, JSON.stringify(savedPosts));
        
        // Update the main posts array to mark as saved
        const allPosts = this.getPosts();
        const updatedPosts = allPosts.map(p => 
          p.id === post.id ? { ...p, saved: true } : p
        );
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedPosts));
      }
      return true;
    } catch (error) {
      console.error('Error saving post:', error);
      return false;
    }
  }

  // Remove from saved posts
  static removeFromSavedPosts(postId) {
    try {
      const savedPosts = this.getSavedPosts();
      const filtered = savedPosts.filter(p => p.id !== postId);
      localStorage.setItem(this.SAVED_POSTS_KEY, JSON.stringify(filtered));
      
      // Update the main posts array
      const allPosts = this.getPosts();
      const updatedPosts = allPosts.map(p => 
        p.id === postId ? { ...p, saved: false } : p
      );
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedPosts));
      
      return true;
    } catch (error) {
      console.error('Error removing saved post:', error);
      return false;
    }
  }

  // Like a post
  static likePost(postId) {
    try {
      const posts = this.getPosts();
      const updatedPosts = posts.map(post => 
        post.id === postId ? { ...post, likes: (post.likes || 0) + 1 } : post
      );
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedPosts));
      return true;
    } catch (error) {
      console.error('Error liking post:', error);
      return false;
    }
  }

  // Add comment to post
  static addComment(postId, comment, currentUser) {
    try {
      const posts = this.getPosts();
      const updatedPosts = posts.map(post => {
        if (post.id === postId) {
          const newComment = {
            id: Date.now(),
            username: currentUser?.username || 'User',
            userPhoto: currentUser?.photo || '',
            content: comment,
            timestamp: new Date().toISOString()
          };
          return {
            ...post,
            comments: [...(post.comments || []), newComment]
          };
        }
        return post;
      });
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedPosts));
      return true;
    } catch (error) {
      console.error('Error adding comment:', error);
      return false;
    }
  }
}

export default PostStorage;