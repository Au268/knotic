import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUsername = user.username || '';

  const navItems = [
    { label: 'Home', path: '/', icon: 'home' },
    { label: 'Discover', path: '/discover', icon: 'explore' },
    { label: 'Notifications', path: '/notifications', icon: 'notifications' },
    { label: 'Messages', path: '/messages', icon: 'mail' },
    { label: 'Profile', path: `/profile/${currentUsername}`, icon: 'person' },
    { label: 'Settings', path: '/settings', icon: 'settings' },
  ];

  return (
    <>
      {/* Desktop Aside Sidebar */}
      <aside className="hidden md:flex flex-col h-screen w-64 fixed left-0 top-0 bg-[#031427]/80 backdrop-blur-xl border-r border-white/10 shadow-sm py-6 px-4 z-50">
        <div className="mb-10 px-2">
          <Link to="/" className="hover:opacity-90">
            <h1 className="text-2xl font-bold text-[#b8c3ff] dark:text-[#b8c3ff]">Knotic Digital</h1>
            <p className="text-sm text-[#c4c5d9]/70">Stay Connected</p>
          </Link>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path || 
              (item.path !== '/' && location.pathname.startsWith(item.path));
            
            return (
              <Link 
                key={index} 
                to={item.path} 
                className={`flex items-center gap-4 py-3 px-4 rounded-xl transition-all active:scale-95 ${
                  isActive 
                    ? "text-[#b8c3ff] font-bold border-r-2 border-[#b8c3ff] bg-[#1b2b3f]" 
                    : "text-[#c4c5d9] hover:text-[#b8c3ff] hover:bg-[#1b2b3f]"
                }`}
              >
                <span 
                  className="material-symbols-outlined" 
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        
        <button 
          onClick={() => window.dispatchEvent(new Event('openPostModal'))}
          className="w-full py-4 rounded-full bg-gradient-to-r from-[#2e5bff] to-[#6f00be] text-white font-bold shadow-lg shadow-[#2e5bff]/20 active:scale-95 transition-transform mt-auto cursor-pointer"
        >
          Create Post
        </button>
      </aside>

      {/* FAB (Mobile Only) */}
      <button 
        onClick={() => window.dispatchEvent(new Event('openPostModal'))}
        className="md:hidden fixed bottom-24 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-[#2e5bff] to-[#6f00be] text-white flex items-center justify-center shadow-2xl z-50 active:scale-90 transition-transform cursor-pointer"
      >
        <span className="material-symbols-outlined text-2xl">edit</span>
      </button>

      {/* BottomNavBar (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full h-16 bg-[#031427]/60 backdrop-blur-2xl border-t border-white/10 flex justify-around items-center z-50 px-4">
        {navItems.filter(item => item.label !== 'Settings' && item.label !== 'Discover').map((item, idx) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path));
            
          return (
            <Link 
              key={idx} 
              to={item.path} 
              className={`flex flex-col items-center ${isActive ? 'text-[#b8c3ff]' : 'text-[#c4c5d9]'}`}
            >
              <span 
                className="material-symbols-outlined text-2xl"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {item.icon}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export default Sidebar;