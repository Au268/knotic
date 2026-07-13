import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSuggestedUsers, followUser } from '../../api/user';

const WhoToFollow = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  const fetchSuggestions = async () => {
    try {
      setLoading(true);
      const data = await getSuggestedUsers(token);
      setSuggestions(data.data);
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
    
    // Listen for follow updates elsewhere (e.g. from the profile page) to update recommendations
    const handleFollowUpdate = () => {
      fetchSuggestions();
    };
    window.addEventListener('followUpdate', handleFollowUpdate);
    return () => {
      window.removeEventListener('followUpdate', handleFollowUpdate);
    };
  }, [token]);

  const handleFollowClick = async (userId) => {
    try {
      await followUser(token, userId);
      // Remove followed user from suggestions instantly
      setSuggestions((prev) => prev.filter((u) => u._id !== userId));
      // Dispatch event to notify profile page
      window.dispatchEvent(new Event('followUpdate'));
    } catch (err) {
      console.error('Error following user:', err);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="text-xl font-bold text-[#b8c3ff]">Who to follow</h2>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center justify-between animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1b2b3f]" />
                <div className="space-y-2">
                  <div className="h-3 w-20 bg-[#1b2b3f] rounded" />
                  <div className="h-2 w-16 bg-[#1b2b3f] rounded" />
                </div>
              </div>
              <div className="h-6 w-16 bg-[#1b2b3f] rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Do not show box if there are no recommendations left
  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-xl p-6">
      <h2 className="text-xl font-bold text-[#b8c3ff] mb-6">Who to follow</h2>
      <div className="space-y-5">
        {suggestions.map((sUser) => {
          const avatarUrl = sUser.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${sUser.username}`;
          const displayName = sUser.displayName || sUser.username;
          
          return (
            <div key={sUser._id} className="flex items-center justify-between gap-2">
              <Link to={`/profile/${sUser.username}`} className="flex items-center gap-3 hover:opacity-90 transition-opacity min-w-0">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 bg-[#0b1c30] shrink-0">
                  <img className="w-full h-full object-cover" src={avatarUrl} alt={displayName} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-[#d3e4fe] text-sm truncate">{displayName}</h4>
                  <p className="text-xs text-[#c4c5d9] truncate">@{sUser.username}</p>
                </div>
              </Link>
              <button 
                onClick={() => handleFollowClick(sUser._id)}
                className="px-4 py-1.5 bg-[#2a3a4f] text-[#b8c3ff] font-bold text-xs rounded-full hover:bg-[#b8c3ff] hover:text-[#002388] transition-all cursor-pointer shrink-0"
              >
                Follow
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WhoToFollow;