import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getTrendingTags, getPostsByHashtag } from '../api/post';
import FeedItems from '../components/home/FeedItems';

const DiscoverPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tagParam = searchParams.get('tag');

  const [trendingTags, setTrendingTags] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        setLoading(true);
        const data = await getTrendingTags(token);
        if (data.data && data.data.length > 0) {
          setTrendingTags(data.data);
        } else {
          setTrendingTags([]);
        }
      } catch (err) {
        console.error(err);
        setTrendingTags([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, [token]);

  useEffect(() => {
    if (tagParam) {
      const fetchTagPosts = async () => {
        try {
          setPostsLoading(true);
          setError('');
          const data = await getPostsByHashtag(tagParam, token);
          setPosts(data.data);
        } catch (err) {
          console.error(err);
          setError('Failed to fetch posts for #' + tagParam);
        } finally {
          setPostsLoading(false);
        }
      };
      fetchTagPosts();
    } else {
      setPosts([]);
    }
  }, [tagParam, token]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const cleanTag = searchQuery.trim().startsWith('#') 
      ? searchQuery.trim().slice(1) 
      : searchQuery.trim();
    setSearchParams({ tag: cleanTag });
    setSearchQuery('');
  };

  const handleTagClick = (tag) => {
    const cleanTag = tag.startsWith('#') ? tag.slice(1) : tag;
    setSearchParams({ tag: cleanTag });
  };

  const handleClearTag = () => {
    setSearchParams({});
  };

  return (
    <main className="pt-20 md:ml-64 px-4 lg:px-8 min-h-screen bg-[#031427] text-[#d3e4fe]">
      <div className="max-w-[800px] mx-auto space-y-6 pb-20">
        
        {/* Header Title */}
        <div className="flex justify-between items-center bg-[#102034]/60 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-xl">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#efefff] tracking-tight">
              {tagParam ? `#${tagParam}` : "Discover"}
            </h1>
            <p className="text-sm text-[#c4c5d9]">
              {tagParam ? `Showing posts matching #${tagParam}` : "Explore trending topics and popular hashtags"}
            </p>
          </div>
          {tagParam && (
            <button
              onClick={handleClearTag}
              className="px-4 py-2 text-xs font-bold bg-[#1b2b3f] hover:bg-[#2a3a4f] text-[#b8c3ff] rounded-full border border-white/10 transition-all cursor-pointer"
            >
              Back to Discover
            </button>
          )}
        </div>

        {/* Search Bar for Hashtags */}
        {!tagParam && (
          <form onSubmit={handleSearchSubmit} className="relative w-full group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#c4c5d9] group-focus-within:text-[#b8c3ff] transition-colors">
              tag
            </span>
            <input 
              type="text"
              placeholder="Search hashtag (e.g. Web3Gaming)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#102034]/60 border border-white/10 rounded-full py-3.5 pl-12 pr-24 text-[#d3e4fe] focus:ring-2 focus:ring-[#b8c3ff] placeholder-[#c4c5d9]/50 transition-all outline-none text-base" 
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 bg-gradient-to-r from-[#2e5bff] to-[#6f00be] text-white text-xs font-bold rounded-full hover:brightness-110 transition-all active:scale-95 cursor-pointer"
            >
              Search
            </button>
          </form>
        )}

        {/* Dynamic Tag Posts Results */}
        {tagParam ? (
          <div>
            {postsLoading ? (
              <div className="flex flex-col items-center gap-4 py-12">
                <span className="material-symbols-outlined text-4xl animate-spin text-[#b8c3ff]">sync</span>
                <p className="text-sm font-semibold text-[#c4c5d9]">Loading posts matching #{tagParam}...</p>
              </div>
            ) : error ? (
              <div className="bg-[#102034]/30 border border-white/5 rounded-xl p-8 text-center text-red-300">
                <p>{error}</p>
              </div>
            ) : (
              <FeedItems 
                posts={posts}
                onPostUpdated={(updatedPost) => {
                  setPosts(prev => prev.map(p => p._id === updatedPost._id ? updatedPost : p));
                }}
                onPostDeleted={(deletedId) => {
                  setPosts(prev => prev.filter(p => p._id !== deletedId));
                }}
              />
            )}
          </div>
        ) : (
          /* Tag List Grid View */
          <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
            <h2 className="text-lg font-bold text-[#b8c3ff]">Trending Topics</h2>
            
            {loading ? (
              <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-[#1b2b3f] rounded-xl" />
                ))}
              </div>
            ) : trendingTags.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <span className="material-symbols-outlined text-4xl text-[#c4c5d9]/30">tag</span>
                <p className="text-sm text-[#c4c5d9]/60 italic">No trending topics found yet. Use hashtags in posts to start trends!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trendingTags.map((trend, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleTagClick(trend.tag)}
                    className="p-4 bg-white/5 border border-white/5 rounded-xl cursor-pointer hover:bg-white/10 hover:border-white/10 transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] text-[#c4c5d9] uppercase tracking-wider block mb-1">
                        {trend.category || "Trending"}
                      </span>
                      <h3 className="font-extrabold text-[#efefff] group-hover:text-[#b8c3ff] transition-colors">
                        {trend.tag}
                      </h3>
                    </div>
                    <span className="text-xs text-[#c4c5d9] mt-2 block">
                      {trend.posts}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default DiscoverPage;
