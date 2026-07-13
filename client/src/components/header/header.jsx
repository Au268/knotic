import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { searchUsers } from '../../api/user';

const Header = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const handleProfileUpdate = () => {
      setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    };
    window.addEventListener('profileUpdate', handleProfileUpdate);
    return () => {
      window.removeEventListener('profileUpdate', handleProfileUpdate);
    };
  }, []);

  // Debounced real-time user search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const data = await searchUsers(token, searchQuery);
        setSearchResults(data.data);
      } catch (err) {
        console.error('Search error:', err);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const currentUsername = user.username || '';
  const avatarUrl = user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUsername || 'user'}`;
  const displayName = user.displayName || user.username || 'Profile';

  return (
    <>
      {showResults && searchQuery.trim() && (
        <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setShowResults(false)} />
      )}
      <header className="fixed top-0 right-0 w-full md:w-[calc(100%-16rem)] z-40 bg-[#031427]/80 backdrop-blur-xl shadow-sm border-b border-white/10 flex justify-between items-center px-4 h-16">
        <div className="flex items-center gap-4 w-full max-w-xl">
          <div className="md:hidden">
            <span className="material-symbols-outlined text-[#b8c3ff]">menu</span>
          </div>
          <div className="relative w-full group z-50">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#c4c5d9] group-focus-within:text-[#b8c3ff] transition-colors">
              search
            </span>
            <input 
              type="text" 
              className="w-full bg-[#0b1c30] border-none rounded-full py-2 pl-10 pr-4 text-[#d3e4fe] focus:ring-2 focus:ring-[#b8c3ff] placeholder-[#c4c5d9]/50 transition-all outline-none" 
              placeholder="Explore Knotic..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
            />

            {/* Real-time Search Dropdown */}
            {showResults && (searchQuery.trim().length > 0) && (
              <div className="absolute top-12 left-0 w-full bg-[#102034]/95 backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 max-h-[300px] overflow-y-auto mt-1 animate-in fade-in slide-in-from-top-2 duration-150">
                {searchResults.length > 0 ? (
                  <div className="p-2 space-y-1">
                    {searchResults.map((sUser) => (
                      <Link
                        key={sUser._id}
                        to={`/profile/${sUser.username}`}
                        onClick={() => {
                          setShowResults(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center gap-3 p-2 hover:bg-[#1b2b3f] rounded-lg transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-white/10 bg-[#0b1c30]">
                          <img 
                            className="w-full h-full object-cover" 
                            src={sUser.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${sUser.username}`} 
                            alt={sUser.username} 
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm text-[#efefff] truncate">{sUser.displayName || sUser.username}</h4>
                          <p className="text-xs text-[#c4c5d9] truncate">@{sUser.username}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-[#c4c5d9]/60">
                    No users found matching "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={() => window.dispatchEvent(new Event('openPostModal'))}
            className="material-symbols-outlined text-[#c4c5d9] hover:text-[#b8c3ff] transition-all active:scale-95 cursor-pointer"
            title="Create post"
          >
            add_circle
          </button>
          <button className="material-symbols-outlined text-[#c4c5d9] hover:text-[#b8c3ff] transition-all active:scale-95 cursor-default">notifications_active</button>
          
          <div className="flex items-center gap-3 pl-2 border-l border-white/10">
            <Link to={`/profile/${currentUsername}`} className="flex items-center gap-3 hover:opacity-90">
              <span className="font-semibold text-sm text-[#b8c3ff] hidden lg:block truncate max-w-[120px]">
                {displayName}
              </span>
              <div className="w-8 h-8 rounded-full overflow-hidden border border-[#b8c3ff]/30 bg-[#0b1c30]">
                <img className="w-full h-full object-cover" src={avatarUrl} alt="Profile" />
              </div>
            </Link>
            
            <button 
              onClick={handleLogout}
              title="Logout"
              className="material-symbols-outlined text-[#c4c5d9] hover:text-[#ffb2b7] transition-all active:scale-95 cursor-pointer ml-1 select-none"
            >
              logout
            </button>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;