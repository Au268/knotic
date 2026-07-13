import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getConversations, getChatHistory, sendMessage } from '../api/message';
import { getUserProfile } from '../api/user';

const formatChatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const MessagesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeUserId = searchParams.get('chat'); // URL query parameter for active conversation

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const token = localStorage.getItem('token');
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  
  const chatEndRef = useRef(null);

  // Auto scroll to chat bottom
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch all inbox conversations
  const fetchInbox = async () => {
    try {
      const data = await getConversations(token);
      setConversations(data.data);
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setConversationsLoading(false);
    }
  };

  useEffect(() => {
    fetchInbox();
  }, [token]);

  // Load chat history & details of selected partner
  useEffect(() => {
    if (!activeUserId) {
      setActivePartner(null);
      setMessages([]);
      return;
    }

    const loadChatPartner = async () => {
      try {
        // Fetch user profile info first
        const uList = conversations.find(c => c.user._id === activeUserId);
        if (uList) {
          setActivePartner(uList.user);
        } else {
          // If not in conversations list yet (e.g. starting a fresh chat from profile)
          // Find user ID from database users
          const searchParamsUser = await getUserProfile(activeUserId);
          setActivePartner(searchParamsUser.data);
        }
      } catch (err) {
        console.error('Error fetching chat partner details:', err);
      }
    };

    const loadHistory = async () => {
      try {
        setMessagesLoading(true);
        const data = await getChatHistory(token, activeUserId);
        setMessages(data.data);
      } catch (err) {
        console.error('Error loading chat history:', err);
      } finally {
        setMessagesLoading(false);
      }
    };

    loadChatPartner();
    loadHistory();

    // Poll message list every 4 seconds for new incoming messages
    const pollInterval = setInterval(async () => {
      try {
        const data = await getChatHistory(token, activeUserId);
        setMessages(data.data);
      } catch (err) {
        console.error(err);
      }
    }, 4000);

    return () => clearInterval(pollInterval);
  }, [activeUserId, token]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeUserId || sending) return;

    const textToSend = messageText.trim();
    setMessageText('');
    setSending(true);

    try {
      const data = await sendMessage(token, {
        recipient: activeUserId,
        content: textToSend,
      });

      // Append locally for instant display
      setMessages((prev) => [...prev, data.data]);
      
      // Update conversations list summary
      fetchInbox();
    } catch (err) {
      console.error('Error sending message:', err);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleSelectChat = (partnerId) => {
    setSearchParams({ chat: partnerId });
  };

  return (
    <main className="pt-20 md:ml-64 px-4 lg:px-8 min-h-screen bg-[#031427] text-[#d3e4fe]">
      <div className="max-w-[1200px] mx-auto h-[calc(100vh-7.5rem)] grid grid-cols-1 lg:grid-cols-12 border border-white/10 rounded-2xl overflow-hidden bg-[#102034]/60 backdrop-blur-xl shadow-2xl">
        
        {/* Inbox Conversations List Left Panel */}
        <div className={`lg:col-span-4 border-r border-white/10 flex flex-col h-full ${activeUserId ? 'hidden lg:flex' : 'flex'}`}>
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#0a1c30]/40">
            <h2 className="text-lg font-bold text-[#b8c3ff]">Messages</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto divide-y divide-white/5">
            {conversationsLoading ? (
              <div className="flex justify-center items-center h-48">
                <span className="material-symbols-outlined text-3xl animate-spin text-[#b8c3ff]">sync</span>
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#c4c5d9]/60 italic space-y-2">
                <span className="material-symbols-outlined text-4xl text-[#c4c5d9]/20 block">mail</span>
                <span>No direct messages yet. Visit a user profile to start a conversation!</span>
              </div>
            ) : (
              conversations.map((conv) => {
                const partner = conv.user;
                const avatar = partner.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${partner.username}`;
                const name = partner.displayName || partner.username;
                const isSelected = activeUserId === partner._id;

                return (
                  <div
                    key={partner._id}
                    onClick={() => handleSelectChat(partner._id)}
                    className={`flex items-center gap-3 p-4 hover:bg-white/5 cursor-pointer transition-all ${
                      isSelected ? 'bg-white/5 border-l-4 border-l-[#b8c3ff]' : ''
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 border border-white/10 bg-[#0b1c30]">
                      <img className="w-full h-full object-cover" src={avatar} alt={name} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <h4 className="font-bold text-sm text-[#efefff] truncate">{name}</h4>
                        <span className="text-[10px] text-[#c4c5d9]/60 shrink-0">
                          {new Date(conv.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-xs text-[#c4c5d9] truncate mt-0.5">{conv.lastMessage}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Messaging Area Panel Right Panel */}
        <div className={`lg:col-span-8 flex flex-col h-full bg-[#0a1c30]/10 ${!activeUserId ? 'hidden lg:flex' : 'flex'}`}>
          {activePartner ? (
            <>
              {/* Header bar of selected partner */}
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#0a1c30]/40 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button 
                    onClick={() => setSearchParams({})}
                    className="lg:hidden material-symbols-outlined text-[#c4c5d9] hover:text-white mr-1 cursor-pointer"
                  >
                    arrow_back
                  </button>
                  <Link to={`/profile/${activePartner.username}`} className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-white/10 bg-[#0b1c30]">
                    <img 
                      className="w-full h-full object-cover" 
                      src={activePartner.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${activePartner.username}`} 
                      alt={activePartner.username} 
                    />
                  </Link>
                  <div className="min-w-0">
                    <Link to={`/profile/${activePartner.username}`} className="font-bold text-[#efefff] hover:underline truncate block">
                      {activePartner.displayName || activePartner.username}
                    </Link>
                    <p className="text-xs text-[#c4c5d9] truncate">@{activePartner.username}</p>
                  </div>
                </div>
              </div>

              {/* Message scroll dialog section */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
                {messagesLoading && messages.length === 0 ? (
                  <div className="flex justify-center items-center h-full">
                    <span className="material-symbols-outlined text-3xl animate-spin text-[#b8c3ff]">sync</span>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.sender._id.toString() === currentUser._id.toString();
                    
                    return (
                      <div 
                        key={msg._id} 
                        className={`flex flex-col max-w-[70%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                      >
                        <div 
                          className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                            isMe 
                              ? 'bg-gradient-to-r from-[#2e5bff] to-[#6f00be] text-white rounded-tr-none' 
                              : 'bg-white/5 border border-white/5 text-[#d3e4fe] rounded-tl-none'
                          }`}
                        >
                          <p className="break-words whitespace-pre-wrap">{msg.content}</p>
                        </div>
                        <span className="text-[10px] text-[#c4c5d9]/50 mt-1 pl-1 pr-1">
                          {formatChatTime(msg.createdAt)}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              {/* DM Input Form */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10 bg-[#0a1c30]/20 flex gap-3 shrink-0">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  disabled={sending}
                  className="flex-1 bg-[#0b1c30] border border-white/10 rounded-full px-5 py-3 text-sm text-[#d3e4fe] placeholder-[#c4c5d9]/30 outline-none focus:border-[#b8c3ff] transition-all"
                />
                <button
                  type="submit"
                  disabled={sending || !messageText.trim()}
                  className="w-11 h-11 bg-[#b8c3ff] hover:brightness-110 text-[#002388] rounded-full flex items-center justify-center transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-xl">send</span>
                </button>
              </form>
            </>
          ) : (
            /* Empty State dialog when no conversation is selected */
            <div className="flex-1 flex flex-col justify-center items-center p-8 text-center space-y-4">
              <span className="material-symbols-outlined text-6xl text-[#c4c5d9]/20">forum</span>
              <h3 className="text-xl font-bold text-[#efefff]">Your Inbox</h3>
              <p className="text-sm text-[#c4c5d9] max-w-sm">
                Select a conversation from the sidebar or visit a user's profile to start a direct message thread.
              </p>
            </div>
          )}
        </div>

      </div>
    </main>
  );
};

export default MessagesPage;
