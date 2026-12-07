import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Send, Loader2, X, ChevronLeft, MoreVertical, Paperclip, Smile, Mic, Image, Search, Bell } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SafeImage from '../components/ui/SafeImage';

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) {
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const formatMessageTime = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

export default function Messages() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useToast();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);
  const sidebarRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const response = await api.get('/conversations');
      setConversations((response.data.data.conversations || []).map((conversation) => ({
        ...conversation,
        other_participant: {
          name: conversation.other_user_name,
          avatar_url: conversation.other_user_avatar,
          category: conversation.other_user_role,
        },
        last_message: conversation.last_message_content ? {
          content: conversation.last_message_content,
          sender_id: conversation.last_message_sender_id,
          created_at: conversation.last_message_created_at,
        } : null,
      })));
    } catch (error) {
      notify('Failed to load conversations', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const response = await api.get(`/conversations/${conversationId}/messages`);
      setMessages(response.data.data.messages || []);
      // Mark as read
      await api.post(`/conversations/${conversationId}/read`);
      // Update unread count in conversations list
      setConversations(prev => prev.map(c =>
        c.id === conversationId ? { ...c, unread_count: 0 } : c
      ));
    } catch (error) {
      notify('Failed to load messages', 'error');
    }
  };

  useEffect(() => {
    const initialConversation = location.state?.conversation;
    if (!user || !initialConversation?.id) return;

    setActiveConversation(initialConversation);
    fetchMessages(initialConversation.id);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state?.conversation?.id, user]);

  const handleSelectConversation = (conversation) => {
    setActiveConversation(conversation);
    fetchMessages(conversation.id);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation || sending) return;

    const content = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      const response = await api.post(`/conversations/${activeConversation.id}/messages`, {
        content,
      });
      setMessages(prev => [...prev, response.data.data.message]);
    } catch (error) {
      notify('Failed to send message', 'error');
      setNewMessage(content);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const filteredConversations = conversations.filter(conv =>
    conv.other_participant?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.last_message?.content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) {
    return (
      <div className="pt-28 min-h-screen">
        <section className="container-x grid min-h-[60vh] place-items-center text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold mb-2">Please sign in</h1>
            <p className="text-muted mb-6">You need to be logged in to view your messages</p>
            <a href="/login" className="btn-primary">Sign in</a>
          </motion.div>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x h-[calc(100vh-7rem)] flex overflow-hidden">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:w-96 flex-shrink-0 flex flex-col border-r border-line bg-card hidden lg:flex"
          ref={sidebarRef}
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-line">
            <h2 className="font-semibold text-lg">Messages</h2>
            <button className="btn-ghost p-2" aria-label="New conversation">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 15l6 6M21 15v-6a2 2 0 0 0-2-2H15M17 9h-6M17 3h-6a2 2 0 0 0-2 2v6" />
              </svg>
            </button>
          </div>

          {/* Search */}
          <div className="p-4 border-b border-line">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-line bg-bg text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="popLayout">
              {loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 space-y-3"
                >
                  {Array.from({ length: 8 }, (_, i) => (
                    <motion.div
                      key={i}
                      className="h-16 rounded-xl bg-line/50 animate-pulse"
                    />
                  ))}
                </motion.div>
              ) : filteredConversations.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-8 text-center"
                >
                  <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold mb-1">
                    {searchQuery ? 'No conversations found' : 'No conversations yet'}
                  </h3>
                  <p className="text-sm text-muted mb-4">
                    {searchQuery ? 'Try a different search term' : 'Start a conversation by booking a professional'}
                  </p>
                  {!searchQuery && (
                    <Link to="/explore" className="btn-primary inline-block">
                      Explore professionals
                    </Link>
                  )}
                </motion.div>
              ) : (
                <motion.ul
                  key="list"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="divide-y divide-line/50"
                  role="list"
                >
                  {filteredConversations.map((conv, index) => (
                    <motion.li
                      key={conv.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className={`relative ${activeConversation?.id === conv.id ? 'bg-accent/5' : ''}`}
                    >
                      <button
                        onClick={() => handleSelectConversation(conv)}
                        className="w-full p-4 flex items-start gap-3 hover:bg-card transition text-left"
                        aria-current={activeConversation?.id === conv.id}
                      >
                        <div className="relative flex-shrink-0">
                          {conv.other_participant?.avatar_url ? (
                            <img
                              src={conv.other_participant.avatar_url}
                              alt={conv.other_participant.name}
                              className="w-12 h-12 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                              </svg>
                            </div>
                          )}
                          {conv.unread_count > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent text-white text-xs font-semibold flex items-center justify-center">
                              {conv.unread_count > 9 ? '9+' : conv.unread_count}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-medium truncate">{conv.other_participant?.name || 'Unknown'}</h4>
                            <span className="flex-shrink-0 text-xs text-muted whitespace-nowrap">
                              {formatTime(conv.last_message?.created_at || conv.updated_at)}
                            </span>
                          </div>
                          <p className="text-sm text-muted truncate mt-1 flex items-center gap-2">
                            {conv.last_message?.sender_id === user.id && (
                              <span className="flex items-center gap-1">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                              </span>
                            )}
                            {conv.last_message?.content || 'No messages yet'}
                          </p>
                        </div>
                      </button>
                    </motion.li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat Header */}
          <AnimatePresence mode="wait">
            {activeConversation ? (
              <motion.header
                key="chat-header"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex items-center gap-4 p-4 border-b border-line bg-card lg:sticky lg:top-0 lg:z-10"
              >
                <button
                  onClick={() => setActiveConversation(null)}
                  className="lg:hidden btn-ghost p-2"
                  aria-label="Back to conversations"
                >
                  <ChevronLeft size={20} />
                </button>
                <div className="relative flex-shrink-0">
                  {activeConversation.other_participant?.avatar_url ? (
                    <img
                      src={activeConversation.other_participant.avatar_url}
                      alt={activeConversation.other_participant.name}
                      className="w-10 h-10 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                      </svg>
                    </div>
                  )}
                  {/* Online indicator */}
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-card" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{activeConversation.other_participant?.name || 'Unknown'}</h3>
                  <p className="text-xs text-muted truncate">
                    {activeConversation.other_participant?.category || 'Professional'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="btn-ghost p-2" aria-label="Voice call"><Mic size={18} /></button>
                  <button className="btn-ghost p-2" aria-label="Video call"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg></button>
                  <button className="btn-ghost p-2" aria-label="More options"><MoreVertical size={18} /></button>
                </div>
              </motion.header>
            ) : (
              <motion.header
                key="empty-header"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center h-16 border-b border-line bg-card"
              >
                <div className="text-center text-muted">
                  <p>Select a conversation to start messaging</p>
                </div>
              </motion.header>
            )}
          </AnimatePresence>

          {/* Messages Area */}
          <AnimatePresence mode="wait">
            {activeConversation ? (
              <motion.div
                key="messages"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 overflow-y-auto p-4 space-y-4"
                role="log"
                aria-live="polite"
              >
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-muted">
                    <p className="text-center">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, index) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className={`flex gap-3 ${msg.sender_id === user.id ? 'flex-row-reverse' : ''}`}
                      >
                        {msg.sender_id !== user.id && (
                          <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                              <circle cx="9" cy="7" r="4" />
                            </svg>
                          </div>
                        )}
                        <div
                          className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                            msg.sender_id === user.id
                              ? 'bg-accent text-white rounded-tr-sm'
                              : 'bg-card border border-line rounded-tl-sm'
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                          <div
                            className={`flex items-center gap-1 mt-1 text-xs ${
                              msg.sender_id === user.id ? 'text-white/70 justify-end' : 'text-muted justify-start'
                            }`}
                          >
                            <span>{formatMessageTime(msg.created_at)}</span>
                            {msg.sender_id === user.id && (
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18 6L7 17l-5-5" />
                              </svg>
                            )}
                          </div>
                        </div>
                        {msg.sender_id === user.id && (
                          <div className="flex-shrink-0 w-8" />
                        )}
                      </motion.div>
                    ))}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty-chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex items-center justify-center bg-card"
              >
                <div className="text-center text-muted p-8">
                  <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No conversation selected</h3>
                  <p>Choose a conversation from the sidebar or start a new one</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Message Input */}
          {activeConversation && (
            <motion.form
              onSubmit={sendMessage}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 border-t border-line bg-card flex-shrink-0"
            >
              <div className="flex items-end gap-2">
                <div className="relative flex-1">
                  <div className="flex items-center gap-1 p-1 absolute bottom-full left-0 mb-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <button type="button" className="btn-ghost p-1.5" aria-label="Attach file"><Paperclip size={16} /></button>
                    <button type="button" className="btn-ghost p-1.5" aria-label="Add emoji"><Smile size={16} /></button>
                    <button type="button" className="btn-ghost p-1.5" aria-label="Attach image"><Image size={16} /></button>
                  </div>
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    rows={1}
                    className="w-full rounded-2xl border border-line bg-bg px-4 py-3 text-sm resize-none focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 max-h-32"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage(e);
                      }
                    }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="btn-primary p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                  aria-label="Send message"
                >
                  {sending ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Send size={18} />
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </div>
      </section>
    </div>
  );
}