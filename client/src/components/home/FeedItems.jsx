import { useState } from 'react';
import { Link } from 'react-router-dom';
import { likePost, commentOnPost, deletePost } from '../../api/post';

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
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const FeedItems = ({ posts, onPostUpdated, onPostDeleted }) => {
  const token = localStorage.getItem('token');
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  
  const [openComments, setOpenComments] = useState({});
  const [commentText, setCommentText] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [deleteLoading, setDeleteLoading] = useState({});

  const handleLike = async (postId) => {
    try {
      const data = await likePost(token, postId);
      if (onPostUpdated) {
        onPostUpdated(data.data);
      }
    } catch (err) {
      console.error('Error liking post:', err);
    }
  };

  const toggleComments = (postId) => {
    setOpenComments(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const handleCommentChange = (postId, value) => {
    setCommentText(prev => ({
      ...prev,
      [postId]: value
    }));
  };

  const handleCommentSubmit = async (e, postId) => {
    e.preventDefault();
    const content = commentText[postId];
    if (!content || !content.trim()) return;

    setCommentLoading(prev => ({ ...prev, [postId]: true }));
    try {
      const data = await commentOnPost(token, postId, content.trim());
      if (onPostUpdated) {
        onPostUpdated(data.data);
      }
      setCommentText(prev => ({ ...prev, [postId]: '' }));
    } catch (err) {
      console.error('Error commenting:', err);
    } finally {
      setCommentLoading(prev => ({ ...prev, [postId]: false }));
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    setDeleteLoading(prev => ({ ...prev, [postId]: true }));
    try {
      await deletePost(token, postId);
      if (onPostDeleted) {
        onPostDeleted(postId);
      }
    } catch (err) {
      console.error('Error deleting post:', err);
      alert(err.message || 'Failed to delete post');
    } finally {
      setDeleteLoading(prev => ({ ...prev, [postId]: false }));
    }
  };

  if (!posts || posts.length === 0) {
    return (
      <div className="bg-[#102034]/30 border border-white/5 rounded-xl p-12 text-center space-y-4">
        <span className="material-symbols-outlined text-4xl text-[#c4c5d9]/40">forum</span>
        <h3 className="text-lg font-bold text-[#efefff]">No posts in feed</h3>
        <p className="text-sm text-[#c4c5d9] max-w-sm mx-auto">
          No one has posted anything yet. Be the first to share a post!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {posts.map((post) => {
        const isLikedByMe = post.likes.includes(currentUser._id);
        const isOwnPost = post.user?._id === currentUser._id;
        const author = post.user || {};
        const avatarSrc = author.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${author.username || 'user'}`;
        const displayName = author.displayName || author.username || 'User';

        return (
          <article 
            key={post._id} 
            className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden transition-all duration-500 shadow-md hover:shadow-lg"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <Link to={`/profile/${author.username}`} className="flex items-center gap-3 hover:opacity-90 transition-opacity">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-white/20">
                    <img className="w-full h-full object-cover" src={avatarSrc} alt={displayName} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#d3e4fe]">{displayName}</h3>
                    <p className="text-xs text-[#c4c5d9]">
                      @{author.username} • {formatTimeAgo(post.createdAt)}
                    </p>
                  </div>
                </Link>
                
                {/* Delete button for post owner */}
                {isOwnPost && (
                  <button 
                    onClick={() => handleDelete(post._id)}
                    disabled={deleteLoading[post._id]}
                    className="material-symbols-outlined text-[#c4c5d9] hover:text-red-400 hover:bg-white/5 p-1.5 rounded-full transition-all disabled:opacity-50 cursor-pointer"
                    title="Delete post"
                  >
                    {deleteLoading[post._id] ? 'sync' : 'delete'}
                  </button>
                )}
              </div>
              
              {post.content && (
                <p className="mb-4 text-[#d3e4fe] leading-relaxed whitespace-pre-wrap">{post.content}</p>
              )}
            </div>
            
            {post.image && (
              <div className="aspect-video w-full overflow-hidden group relative bg-[#0a1c30]">
                <img 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                  src={post.image} 
                  alt="Post content" 
                />
              </div>
            )}
            
            <div className="p-4 flex flex-col border-t border-white/5">
              {/* Interaction row */}
              <div className="flex items-center justify-between">
                <div className="flex gap-6">
                  {/* Like Button */}
                  <button 
                    onClick={() => handleLike(post._id)}
                    className={`flex items-center gap-2 transition-colors cursor-pointer ${
                      isLikedByMe ? 'text-red-400' : 'text-[#c4c5d9] hover:text-red-400'
                    }`}
                  >
                    <span 
                      className="material-symbols-outlined" 
                      style={{ fontVariationSettings: isLikedByMe ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      favorite
                    </span>
                    <span className="text-sm font-semibold">{post.likes.length}</span>
                  </button>

                  {/* Comment Toggle Button */}
                  <button 
                    onClick={() => toggleComments(post._id)}
                    className={`flex items-center gap-2 transition-colors cursor-pointer ${
                      openComments[post._id] ? 'text-[#b8c3ff]' : 'text-[#c4c5d9] hover:text-[#b8c3ff]'
                    }`}
                  >
                    <span className="material-symbols-outlined">chat_bubble</span>
                    <span className="text-sm font-semibold">{post.comments.length}</span>
                  </button>
                </div>
              </div>

              {/* Comments Section (Collapsible) */}
              {openComments[post._id] && (
                <div className="mt-4 pt-4 border-t border-white/5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                  {/* Comments List */}
                  {post.comments && post.comments.length > 0 ? (
                    <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                      {post.comments.map((comment) => {
                        const commentAuthor = comment.user || {};
                        const commentAvatar = commentAuthor.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${commentAuthor.username || 'user'}`;
                        const commentDisplayName = commentAuthor.displayName || commentAuthor.username || 'User';

                        return (
                          <div key={comment._id} className="flex gap-3 bg-white/5 p-3 rounded-lg border border-white/5">
                            <Link to={`/profile/${commentAuthor.username}`} className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-white/10">
                              <img className="w-full h-full object-cover" src={commentAvatar} alt={commentDisplayName} />
                            </Link>
                            <div className="flex-1 space-y-1">
                              <div className="flex justify-between items-center">
                                <Link to={`/profile/${commentAuthor.username}`} className="font-bold text-xs text-[#efefff] hover:underline">
                                  {commentDisplayName}
                                </Link>
                                <span className="text-[10px] text-[#c4c5d9]">
                                  {formatTimeAgo(comment.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm text-[#d3e4fe] break-words whitespace-pre-wrap">{comment.content}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-[#c4c5d9]/60 italic pl-1 py-2">No comments yet. Be the first to share your thoughts!</p>
                  )}

                  {/* Add Comment Input */}
                  <form onSubmit={(e) => handleCommentSubmit(e, post._id)} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-white/10">
                      <img 
                        className="w-full h-full object-cover" 
                        src={currentUser.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.username}`} 
                        alt="My profile" 
                      />
                    </div>
                    <div className="flex-1 flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Write a comment..." 
                        value={commentText[post._id] || ''}
                        onChange={(e) => handleCommentChange(post._id, e.target.value)}
                        disabled={commentLoading[post._id]}
                        className="flex-1 bg-[#0b1c30] border border-white/10 rounded-full px-4 py-1.5 text-xs text-[#d3e4fe] placeholder-[#c4c5d9]/30 outline-none focus:border-[#b8c3ff] transition-all"
                      />
                      <button 
                        type="submit"
                        disabled={commentLoading[post._id] || !commentText[post._id]?.trim()}
                        className="px-4 py-1.5 bg-[#b8c3ff] text-[#002388] text-xs font-bold rounded-full hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
                      >
                        {commentLoading[post._id] ? 'Posting...' : 'Reply'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default FeedItems;