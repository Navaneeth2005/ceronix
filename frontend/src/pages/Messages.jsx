import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Send, Paperclip, Smile, MoreVertical, Phone, Video } from 'lucide-react';
import api from '../utils/api';
import socket from '../utils/socket';
import './Messages.css';

const Messages = ({ isOpen, onClose, userId }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchConversations();
    }
  }, [isOpen]);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation._id);
    }
  }, [activeConversation]);

  useEffect(() => {
    socket.on('receiveMessage', handleReceiveMessage);
    return () => socket.off('receiveMessage', handleReceiveMessage);
  }, []);

  const fetchConversations = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/messages/conversations');
      setConversations(res.data.conversations || []);
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const res = await api.get(`/messages/${conversationId}`);
      setMessages(res.data.messages || []);
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const handleReceiveMessage = (message) => {
    if (activeConversation && message.conversation === activeConversation._id) {
      setMessages(prev => [...prev, message]);
    }
    scrollToBottom();
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation) return;

    const messageData = {
      conversationId: activeConversation._id,
      senderId: userId,
      receiverId: activeConversation.participants.find(p => p._id !== userId)._id,
      content: newMessage.trim()
    };

    // Optimistically add message
    const tempMessage = {
      _id: Date.now().toString(),
      ...messageData,
      sender: { _id: userId },
      createdAt: new Date().toISOString(),
      isSending: true
    };
    
    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');
    scrollToBottom();

    try {
      socket.emit('sendMessage', messageData);
      
      // Remove temporary flag when sent
      setMessages(prev => 
        prev.map(msg => 
          msg._id === tempMessage._id ? { ...msg, isSending: false } : msg
        )
      );
    } catch (err) {
      console.error('Error sending message:', err);
      // Mark message as failed
      setMessages(prev => 
        prev.map(msg => 
          msg._id === tempMessage._id ? { ...msg, isSending: false, failed: true } : msg
        )
      );
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const filteredConversations = conversations.filter(conversation => {
    const otherUser = conversation.participants.find(p => p._id !== userId);
    return otherUser.username.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="messages-overlay">
      <div className="messages-modal">
        {/* Header */}
        <div className="messages-header">
          <div className="header-content">
            <h2>Messages</h2>
            <p>Connect with your team</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="messages-container">
          {/* Conversations Sidebar */}
          <div className="conversations-sidebar">
            <div className="conversations-search">
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                placeholder="Search conversations..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="conversations-list">
              {isLoading ? (
                <div className="loading-conversations">
                  <div className="spinner"></div>
                  <span>Loading conversations...</span>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="no-conversations">
                  <p>No conversations found</p>
                </div>
              ) : (
                filteredConversations.map(conversation => {
                  const otherUser = conversation.participants.find(p => p._id !== userId);
                  const lastMessage = conversation.lastMessage;
                  
                  return (
                    <div
                      key={conversation._id}
                      className={`conversation-item ${activeConversation?._id === conversation._id ? 'active' : ''}`}
                      onClick={() => setActiveConversation(conversation)}
                    >
                      <div className="user-avatar-container">
                        <div 
                          className="user-avatar"
                          style={{ 
                            backgroundImage: `url(${otherUser.photo || 'https://via.placeholder.com/40'})` 
                          }}
                        />
                        {otherUser.isOnline && <div className="online-indicator"></div>}
                      </div>
                      
                      <div className="conversation-info">
                        <div className="conversation-header">
                          <h4>{otherUser.username}</h4>
                          {lastMessage && (
                            <span className="message-time">
                              {formatTime(lastMessage.createdAt)}
                            </span>
                          )}
                        </div>
                        
                        <p className="last-message">
                          {lastMessage?.content || 'Start a conversation...'}
                        </p>
                        
                        {conversation.unreadCount > 0 && (
                          <div className="unread-badge">
                            {conversation.unreadCount}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="chat-area">
            {activeConversation ? (
              <>
                <div className="chat-header">
                  <div className="chat-user-info">
                    <div className="user-avatar-container">
                      <div 
                        className="user-avatar"
                        style={{ 
                          backgroundImage: `url(${
                            activeConversation.participants.find(p => p._id !== userId)?.photo || 
                            'https://via.placeholder.com/40'
                          })` 
                        }}
                      />
                      <div className="online-indicator"></div>
                    </div>
                    <div className="user-details">
                      <h3>{activeConversation.participants.find(p => p._id !== userId)?.username}</h3>
                      <span className="user-status">Online</span>
                    </div>
                  </div>
                  
                  <div className="chat-actions">
                    <button className="action-btn" title="Voice call">
                      <Phone size={18} />
                    </button>
                    <button className="action-btn" title="Video call">
                      <Video size={18} />
                    </button>
                    <button className="action-btn" title="More options">
                      <MoreVertical size={18} />
                    </button>
                  </div>
                </div>

                <div className="messages-list">
                  {messages.length === 0 ? (
                    <div className="no-messages">
                      <p>No messages yet. Start the conversation!</p>
                    </div>
                  ) : (
                    messages.map(message => (
                      <div
                        key={message._id}
                        className={`message ${message.sender._id === userId ? 'sent' : 'received'} ${message.isSending ? 'sending' : ''} ${message.failed ? 'failed' : ''}`}
                      >
                        <div className="message-content">
                          {message.content}
                          {message.isSending && <div className="sending-indicator"></div>}
                          {message.failed && <div className="failed-indicator">Failed to send</div>}
                        </div>
                        <span className="message-time">
                          {formatTime(message.createdAt)}
                        </span>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="message-input-form">
                  <div className="input-actions">
                    <button type="button" className="action-btn" title="Attach file">
                      <Paperclip size={20} />
                    </button>
                    <button type="button" className="action-btn" title="Add emoji">
                      <Smile size={20} />
                    </button>
                  </div>
                  
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    disabled={!activeConversation}
                  />
                  
                  <button 
                    type="submit" 
                    className="send-btn"
                    disabled={!newMessage.trim() || !activeConversation}
                  >
                    <Send size={20} />
                  </button>
                </form>
              </>
            ) : (
              <div className="no-chat-selected">
                <div className="empty-state">
                  <div className="empty-icon">💬</div>
                  <h3>Select a conversation</h3>
                  <p>Choose a conversation from the sidebar to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;