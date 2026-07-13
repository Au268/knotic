import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getNotifications, markNotificationsRead } from '../api/notification';

const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getNotifications(token);
      setNotifications(data.data);
      
      // Mark read after fetching
      if (data.data.some(n => !n.isRead)) {
        await markNotificationsRead(token);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to retrieve notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [token]);

  return (
    <main className="pt-20 md:ml-64 px-4 lg:px-8 min-h-screen bg-[#031427] text-[#d3e4fe]">
      <div className="max-w-[700px] mx-auto space-y-6 pb-20">
        
        {/* Header Title */}
        <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-xl flex justify-between items-center">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#efefff] tracking-tight">Notifications</h1>
            <p className="text-sm text-[#c4c5d9]">Activity and interactions on your account</p>
          </div>
          <button 
            onClick={fetchNotifications}
            className="material-symbols-outlined text-[#c4c5d9] hover:text-[#b8c3ff] transition-all p-2 bg-white/5 hover:bg-white/10 rounded-full cursor-pointer"
            title="Refresh notifications"
          >
            refresh
          </button>
        </div>

        {/* Notifications Container */}
        <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="flex flex-col items-center gap-4 py-16">
              <span className="material-symbols-outlined text-4xl animate-spin text-[#b8c3ff]">sync</span>
              <p className="text-sm font-semibold text-[#c4c5d9]">Loading notifications...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-400 space-y-4">
              <span className="material-symbols-outlined text-4xl">error</span>
              <p className="text-sm">{error}</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-16 text-center space-y-4">
              <span className="material-symbols-outlined text-5xl text-[#c4c5d9]/30">notifications</span>
              <h3 className="text-lg font-bold text-[#efefff]">No notifications yet</h3>
              <p className="text-sm text-[#c4c5d9] max-w-xs mx-auto">
                When someone likes, comments, or follows your profile, it will show up here!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {notifications.map((notif) => {
                const sender = notif.sender || {};
                const senderAvatar = sender.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${sender.username}`;
                const senderName = sender.displayName || sender.username;
                const post = notif.post || {};

                return (
                  <div 
                    key={notif._id} 
                    className={`p-5 flex items-start gap-4 transition-all hover:bg-white/5 ${
                      !notif.isRead ? "bg-[#1b2b3f]/20 border-l-4 border-l-[#b8c3ff]" : ""
                    }`}
                  >
                    {/* Action Icon Indicator */}
                    <div className="mt-1.5 shrink-0">
                      {notif.type === 'like' && (
                        <span className="material-symbols-outlined text-red-400" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                      )}
                      {notif.type === 'comment' && (
                        <span className="material-symbols-outlined text-[#b8c3ff]">chat_bubble</span>
                      )}
                      {notif.type === 'follow' && (
                        <span className="material-symbols-outlined text-[#ddb7ff]">person_add</span>
                      )}
                    </div>

                    {/* Sender Avatar */}
                    <Link to={`/profile/${sender.username}`} className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-white/10 bg-[#0b1c30]">
                      <img className="w-full h-full object-cover" src={senderAvatar} alt={senderName} />
                    </Link>

                    {/* Notification content */}
                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-1.5">
                        <Link to={`/profile/${sender.username}`} className="font-extrabold text-[#efefff] text-sm hover:underline">
                          {senderName}
                        </Link>
                        <span className="text-xs text-[#c4c5d9]">
                          {notif.type === 'like' && 'liked your post'}
                          {notif.type === 'comment' && 'commented on your post'}
                          {notif.type === 'follow' && 'started following you'}
                        </span>
                        <span className="text-[10px] text-[#c4c5d9]/60 shrink-0">
                          • {formatTimeAgo(notif.createdAt)}
                        </span>
                      </div>

                      {/* Post content preview if applicable */}
                      {(notif.type === 'like' || notif.type === 'comment') && post.content && (
                        <div className="mt-2 p-3 bg-white/5 border border-white/5 rounded-xl text-xs text-[#c4c5d9] max-w-md truncate whitespace-pre-wrap">
                          {post.content}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </main>
  );
};

export default NotificationsPage;
