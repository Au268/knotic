import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTrendingTags } from '../../api/post';

const Trending = () => {
  const navigate = useNavigate();
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  const fetchTrends = async () => {
    try {
      const data = await getTrendingTags(token);
      if (data.data && data.data.length > 0) {
        setTrends(data.data);
      } else {
        setTrends([]);
      }
    } catch (err) {
      console.error('Error loading trends:', err);
      setTrends([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrends();
    
    // Reload when posts are created
    window.addEventListener('postCreated', fetchTrends);
    return () => {
      window.removeEventListener('postCreated', fetchTrends);
    };
  }, [token]);

  const handleTrendClick = (tag) => {
    const cleanTag = tag.startsWith('#') ? tag.slice(1) : tag;
    navigate(`/discover?tag=${encodeURIComponent(cleanTag)}`);
  };

  if (loading) {
    return (
      <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="text-xl font-bold text-[#b8c3ff]">Trending Topics</h2>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2 animate-pulse">
              <div className="h-2 w-24 bg-[#1b2b3f] rounded" />
              <div className="h-4 w-32 bg-[#1b2b3f] rounded" />
              <div className="h-2 w-16 bg-[#1b2b3f] rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-xl p-6">
      <h2 className="text-xl font-bold text-[#b8c3ff] mb-6">Trending Topics</h2>
      <div className="space-y-6">
        {trends.length === 0 ? (
          <p className="text-xs text-[#c4c5d9]/60 italic py-2">No trending topics yet. Use hashtags in your posts to start trends!</p>
        ) : (
          trends.map((trend, index) => (
            <div 
              key={index} 
              className="group cursor-pointer"
              onClick={() => handleTrendClick(trend.tag)}
            >
              <p className="text-xs text-[#c4c5d9] mb-1">{trend.category}</p>
              <h4 className="font-bold text-[#d3e4fe] group-hover:text-[#b8c3ff] transition-colors">{trend.tag}</h4>
              <p className="text-xs text-[#c4c5d9]">{trend.posts}</p>
            </div>
          ))
        )}
      </div>
      {trends.length > 0 && (
        <button 
          onClick={() => navigate('/discover')}
          className="w-full mt-6 py-2 text-[#b8c3ff] font-bold text-sm hover:bg-[#b8c3ff]/5 rounded-lg transition-colors cursor-pointer"
        >
          Show more
        </button>
      )}
    </div>
  );
}

export default Trending;