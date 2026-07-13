import { useState, useEffect } from 'react';
import StatusInput from "../components/home/StatusInput";
import FeedItems from "../components/home/FeedItems";
import Trending from "../components/home/Trending";
import WhoToFollow from "../components/home/WhoToFollow";
import { getPosts } from '../api/post';

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const token = localStorage.getItem('token');

  const fetchFeed = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getPosts(token);
      setPosts(data.data);
    } catch (err) {
      console.error('Error fetching feed:', err);
      setError(err.message || 'Failed to fetch the feed posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handlePostUpdated = (updatedPost) => {
    setPosts(prev => prev.map(post => post._id === updatedPost._id ? updatedPost : post));
  };

  const handlePostDeleted = (deletedPostId) => {
    setPosts(prev => prev.filter(post => post._id !== deletedPostId));
  };

  return (
    <main className="pt-20 md:ml-64 px-4 lg:px-8 min-h-screen bg-[#031427] text-[#d3e4fe]">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8">
        
        {/* Central Feed Section */}
        <div className="lg:col-span-8 space-y-8 pb-10">
          <StatusInput onPostCreated={fetchFeed} />

          {loading ? (
            <div className="flex flex-col items-center gap-4 py-12">
              <span className="material-symbols-outlined text-4xl animate-spin text-[#b8c3ff]">sync</span>
              <p className="text-sm font-semibold text-[#c4c5d9]">Feed items load ho rahe hain...</p>
            </div>
          ) : error ? (
            <div className="bg-[#102034]/60 border border-red-500/20 backdrop-blur-xl p-8 rounded-xl text-center space-y-4">
              <span className="material-symbols-outlined text-4xl text-red-400">error</span>
              <h3 className="text-lg font-bold text-red-200">Arre Re! Feed retrieval failed</h3>
              <p className="text-[#c4c5d9] text-sm">{error}</p>
              <button 
                onClick={fetchFeed}
                className="px-6 py-2 rounded-full bg-gradient-to-r from-[#2e5bff] to-[#6f00be] text-white font-bold text-xs hover:brightness-110 active:scale-95 transition-transform"
              >
                Try Again
              </button>
            </div>
          ) : (
            <FeedItems 
              posts={posts} 
              onPostUpdated={handlePostUpdated}
              onPostDeleted={handlePostDeleted}
            />
          )}
        </div>

        {/* Right Sidebar Section */}
        <div className="hidden lg:block lg:col-span-4 space-y-4">
          <Trending />
          <WhoToFollow />
        </div>

      </div>
    </main>
  );
}

export default HomePage;