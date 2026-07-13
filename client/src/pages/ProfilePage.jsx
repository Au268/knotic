import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUserProfile, updateUserProfile, uploadImage, followUser } from "../api/user";
import { getUserPosts, getUserLikedPosts, getUserCommentedPosts } from "../api/post";
import FeedItems from "../components/home/FeedItems";

const ProfilePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Current user info
  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isOwnProfile = currentUser.username?.toLowerCase() === username?.toLowerCase();

  // Edit profile state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    displayName: "",
    bio: "",
    avatar: "",
    coverImage: "",
    location: "",
    website: "",
  });
  const [updateStatus, setUpdateStatus] = useState("idle"); // 'idle' | 'loading' | 'success'
  const [updateError, setUpdateError] = useState("");
  
  // Tab state
  const [activeTab, setActiveTab] = useState("posts"); // 'posts' | 'replies' | 'likes'

  // Post states
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState("");

  // Image uploading states
  const [uploadingStates, setUploadingStates] = useState({
    avatar: false,
    coverImage: false,
  });

  const handleImageUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUpdateError("File size exceeds 5MB limit.");
      return;
    }

    setUploadingStates((prev) => ({ ...prev, [type]: true }));
    setUpdateError("");

    try {
      const data = await uploadImage(token, file);
      setEditForm((prev) => ({ ...prev, [type]: data.data.url }));
    } catch (err) {
      console.error("Upload error:", err);
      setUpdateError(err.message || "Failed to upload image. Make sure credentials are configured.");
    } finally {
      setUploadingStates((prev) => ({ ...prev, [type]: false }));
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError("");
      try {
        // Fetch profile
        const data = await getUserProfile(username);
        setProfile(data.data);
        
        // Initialize edit form
        setEditForm({
          displayName: data.data.displayName || data.data.username,
          bio: data.data.bio || "",
          avatar: data.data.avatar || "",
          coverImage: data.data.coverImage || "",
          location: data.data.location || "",
          website: data.data.website || "",
        });
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to load user profile");
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      fetchProfile();
    }
  }, [username]);

  const fetchTabPosts = async () => {
    setPostsLoading(true);
    setPostsError("");
    try {
      let data;
      if (activeTab === "posts") {
        data = await getUserPosts(username, token);
      } else if (activeTab === "likes") {
        data = await getUserLikedPosts(username, token);
      } else if (activeTab === "replies") {
        data = await getUserCommentedPosts(username, token);
      }
      setPosts(data.data);
    } catch (err) {
      console.error("Error fetching tab posts:", err);
      setPostsError(err.message || "Failed to load posts");
    } finally {
      setPostsLoading(false);
    }
  };

  useEffect(() => {
    if (username) {
      fetchTabPosts();
    }
  }, [activeTab, username]);

  useEffect(() => {
    const handlePostCreated = () => {
      if (activeTab === "posts") {
        fetchTabPosts();
      }
    };
    window.addEventListener('postCreated', handlePostCreated);
    return () => {
      window.removeEventListener('postCreated', handlePostCreated);
    };
  }, [username, activeTab]);

  useEffect(() => {
    const handleFollowUpdate = async () => {
      try {
        const data = await getUserProfile(username);
        setProfile(data.data);
      } catch (err) {
        console.error(err);
      }
    };
    window.addEventListener('followUpdate', handleFollowUpdate);
    return () => {
      window.removeEventListener('followUpdate', handleFollowUpdate);
    };
  }, [username]);

  const isFollowing = profile?.followers?.includes(currentUser._id);

  const handleFollowToggle = async () => {
    try {
      const data = await followUser(token, profile._id);
      
      setProfile(prev => {
        const followersList = prev.followers || [];
        const updatedFollowers = data.data.isFollowing
          ? [...followersList, currentUser._id]
          : followersList.filter(id => id !== currentUser._id);
        
        return {
          ...prev,
          followers: updatedFollowers
        };
      });

      window.dispatchEvent(new Event('followUpdate'));
    } catch (err) {
      console.error("Follow toggling error:", err);
    }
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
    if (updateError) setUpdateError("");
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setUpdateStatus("loading");
    setUpdateError("");

    try {
      const data = await updateUserProfile(token, editForm);
      setProfile(data.data);
      
      // Update local storage so header/sidebar update immediately
      const updatedUser = {
        ...currentUser,
        displayName: data.data.displayName,
        avatar: data.data.avatar,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      
      // Dispatch a storage event or custom event to notify other components of change
      window.dispatchEvent(new Event("profileUpdate"));

      setUpdateStatus("success");
      setTimeout(() => {
        setIsEditModalOpen(false);
        setUpdateStatus("idle");
      }, 800);
    } catch (err) {
      console.error(err);
      setUpdateError(err.message || "Failed to update profile");
      setUpdateStatus("idle");
    }
  };

  if (loading) {
    return (
      <main className="pt-20 md:ml-64 px-4 lg:px-8 min-h-screen bg-[#031427] text-[#d3e4fe] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-4xl animate-spin text-[#b8c3ff]">sync</span>
          <p className="text-sm font-semibold text-[#c4c5d9]">Loading profile...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="pt-20 md:ml-64 px-4 lg:px-8 min-h-screen bg-[#031427] text-[#d3e4fe] flex items-center justify-center">
        <div className="bg-[#102034]/60 border border-red-500/20 backdrop-blur-xl p-8 rounded-xl max-w-md text-center space-y-4">
          <span className="material-symbols-outlined text-5xl text-red-400">error</span>
          <h2 className="text-xl font-bold text-red-200">Oops! An Error Occurred</h2>
          <p className="text-[#c4c5d9]">{error}</p>
          <button 
            onClick={() => navigate("/")}
            className="px-6 py-2 rounded-full bg-gradient-to-r from-[#2e5bff] to-[#6f00be] text-white font-bold text-sm active:scale-95 transition-transform"
          >
            Go back Home
          </button>
        </div>
      </main>
    );
  }

  // Format joined date
  const joinedDate = profile?.createdAt 
    ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : "July 2026";

  return (
    <main className="pt-20 md:ml-64 px-4 lg:px-8 min-h-screen bg-[#031427] text-[#d3e4fe]">
      <div className="max-w-[800px] mx-auto space-y-6 pb-20">
        
        {/* Profile Card Container */}
        <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
          
          {/* Cover Image */}
          <div className="h-48 md:h-64 w-full relative overflow-hidden bg-[#0a1c30]">
            <img 
              className="w-full h-full object-cover" 
              src={profile?.coverImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80"} 
              alt="Profile Cover" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102034]/80 to-transparent" />
          </div>

          {/* Profile Header Details Section */}
          <div className="px-6 pb-6 relative">
            
            {/* Avatar & Action Button Row */}
            <div className="flex justify-between items-end -mt-16 md:-mt-24 mb-4 relative z-10">
              {/* Avatar */}
              <div className="w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-[#102034] bg-[#0b1c30] shadow-xl">
                <img 
                  className="w-full h-full object-cover" 
                  src={profile?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${profile?.username}`} 
                  alt={profile?.username} 
                />
              </div>
              
              {/* Action Button: Edit Profile (Own) or Follow (Others) */}
              {isOwnProfile ? (
                <button 
                  onClick={() => setIsEditModalOpen(true)}
                  className="px-6 py-2 rounded-full border border-white/20 text-[#b8c3ff] hover:text-white hover:bg-white/5 font-bold text-sm transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">edit</span>
                  <span>Edit Profile</span>
                </button>
              ) : (
                <button 
                  onClick={handleFollowToggle}
                  className={`px-6 py-2 rounded-full font-bold text-sm transition-all active:scale-95 flex items-center gap-2 cursor-pointer shadow-lg ${
                    isFollowing 
                      ? "border border-white/20 text-[#ffb2b7] hover:bg-red-500/10 hover:border-red-500/30" 
                      : "bg-gradient-to-r from-[#2e5bff] to-[#6f00be] text-white shadow-[#2e5bff]/20"
                  }`}
                >
                  <span className="material-symbols-outlined text-base">
                    {isFollowing ? "person_remove" : "person_add"}
                  </span>
                  <span>{isFollowing ? "Unfollow" : "Follow"}</span>
                </button>
              )}
            </div>

            {/* Display Name & Handle */}
            <div className="space-y-1">
              <h1 className="text-2xl md:text-3xl font-extrabold text-[#efefff] tracking-tight">
                {profile?.displayName || profile?.username}
              </h1>
              <p className="text-sm text-[#b8c3ff] font-medium flex items-center">
                @{profile?.username}
              </p>
            </div>

            {/* Bio */}
            {profile?.bio ? (
              <p className="mt-4 text-[#c4c5d9] leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
            ) : (
              <p className="mt-4 text-[#c4c5d9]/50 italic text-sm">No biography written yet.</p>
            )}

            {/* Meta Items (Location, Website, Joined) */}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs md:text-sm text-[#c4c5d9]">
              {profile?.location && (
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-[#b8c3ff]">location_on</span>
                  <span>{profile.location}</span>
                </div>
              )}
              {profile?.website && (
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-[#b8c3ff]">link</span>
                  <a 
                    href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[#b8c3ff] hover:underline"
                  >
                    {profile.website.replace(/(^\w+:|^)\/\//, '')}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base text-[#b8c3ff]">calendar_month</span>
                <span>Joined {joinedDate}</span>
              </div>
            </div>

            {/* Stats (Following / Followers) */}
            <div className="mt-4 flex gap-6 text-sm text-[#c4c5d9]">
              <div>
                <span className="font-bold text-[#efefff]">{profile?.following?.length || 0}</span> <span className="opacity-85">Following</span>
              </div>
              <div>
                <span className="font-bold text-[#efefff]">{profile?.followers?.length || 0}</span> <span className="opacity-85">Followers</span>
              </div>
            </div>

          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-white/10 bg-[#102034]/30 backdrop-blur-md rounded-xl p-1">
          {["posts", "replies", "likes"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all capitalize ${
                activeTab === tab 
                  ? "bg-[#102034] text-[#b8c3ff] shadow-inner" 
                  : "text-[#c4c5d9] hover:text-[#b8c3ff] hover:bg-[#102034]/40"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="space-y-4">
          <div>
            {postsLoading ? (
              <div className="flex flex-col items-center gap-4 py-8">
                <span className="material-symbols-outlined text-3xl animate-spin text-[#b8c3ff]">sync</span>
                <p className="text-xs text-[#c4c5d9]">Loading posts...</p>
              </div>
            ) : postsError ? (
              <div className="bg-[#102034]/30 border border-white/5 rounded-xl p-8 text-center text-red-300">
                <p>{postsError}</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="bg-[#102034]/30 border border-white/5 rounded-xl p-12 text-center space-y-4">
                <span className="material-symbols-outlined text-4xl text-[#c4c5d9]/40">
                  {activeTab === "posts" ? "article" : activeTab === "likes" ? "favorite" : "forum"}
                </span>
                <h3 className="text-lg font-bold text-[#efefff]">
                  {activeTab === "posts" 
                    ? (isOwnProfile ? "No posts yet" : `@${profile?.username} hasn't posted yet`)
                    : activeTab === "likes"
                    ? (isOwnProfile ? "No liked posts yet" : `@${profile?.username} hasn't liked any posts yet`)
                    : (isOwnProfile ? "No replies yet" : `@${profile?.username} hasn't commented on any posts yet`)}
                </h3>
                <p className="text-sm text-[#c4c5d9] max-w-sm mx-auto">
                  {activeTab === "posts" 
                    ? (isOwnProfile ? "You haven't posted anything yet. Share your first post!" : "When they post content, it will show up here.")
                    : activeTab === "likes"
                    ? (isOwnProfile ? "You haven't liked any posts yet." : "When they like posts, they will show up here.")
                    : (isOwnProfile ? "You haven't replied to any posts yet." : "When they comment on posts, they will show up here.")}
                </p>
                {activeTab === "posts" && isOwnProfile && (
                  <button 
                    onClick={() => window.dispatchEvent(new Event('openPostModal'))}
                    className="px-6 py-2 rounded-full bg-gradient-to-r from-[#2e5bff] to-[#6f00be] text-white font-bold text-xs shadow-md shadow-[#2e5bff]/10 active:scale-95 transition-transform cursor-pointer"
                  >
                    Create first post
                  </button>
                )}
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
        </div>

      </div>

      {/* Edit Profile Modal (Glassmorphic) */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <div 
            onClick={() => setIsEditModalOpen(false)}
            className="absolute inset-0 bg-[#000f21]/80 backdrop-blur-sm" 
          />
          
          {/* Content Card */}
          <div className="bg-[#102034]/95 border border-white/10 backdrop-blur-2xl w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-white/10">
              <h2 className="text-xl font-bold text-[#efefff]">Edit Profile</h2>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="material-symbols-outlined text-[#c4c5d9] hover:text-white transition-colors"
              >
                close
              </button>
            </div>

            {/* Error Message */}
            {updateError && (
              <div className="mx-6 mt-4 bg-red-500/10 border border-red-500/20 text-[#ffb2b7] text-sm px-4 py-3 rounded-lg flex items-center gap-3">
                <span className="material-symbols-outlined text-lg">error</span>
                <span>{updateError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              
              {/* Display Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="displayName">Display Name</label>
                <input 
                  type="text" 
                  id="displayName"
                  name="displayName"
                  value={editForm.displayName}
                  onChange={handleEditChange}
                  required
                  placeholder="e.g. Alex Knotic"
                  className="w-full bg-[#0b1c30] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#d3e4fe] outline-none focus:border-[#2e5bff] transition-all"
                />
              </div>

              {/* Bio */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="bio">Biography (max 160 characters)</label>
                <textarea 
                  id="bio"
                  name="bio"
                  value={editForm.bio}
                  onChange={handleEditChange}
                  maxLength={160}
                  rows={3}
                  placeholder="Tell the world about yourself..."
                  className="w-full bg-[#0b1c30] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#d3e4fe] outline-none focus:border-[#2e5bff] transition-all resize-none"
                />
              </div>

              {/* Image Upload Area */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
                {/* Avatar File Selector */}
                <div className="space-y-2 text-center">
                  <span className="text-xs font-bold text-[#c4c5d9] block">Avatar Image</span>
                  <label className="relative group w-20 h-20 rounded-full overflow-hidden mx-auto border border-white/20 bg-[#0b1c30] cursor-pointer flex justify-center items-center">
                    <img 
                      className="w-full h-full object-cover group-hover:opacity-40 transition-opacity" 
                      src={editForm.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${profile?.username}`} 
                      alt="Avatar preview" 
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white select-none">
                      <span className="material-symbols-outlined text-xl">photo_camera</span>
                      <span className="text-[9px] font-bold">Upload</span>
                    </div>
                    {uploadingStates.avatar && (
                      <div className="absolute inset-0 bg-[#000f21]/75 flex items-center justify-center">
                        <span className="material-symbols-outlined animate-spin text-lg text-[#b8c3ff]">sync</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => handleImageUpload(e, 'avatar')}
                    />
                  </label>
                </div>

                {/* Cover File Selector */}
                <div className="space-y-2 text-center">
                  <span className="text-xs font-bold text-[#c4c5d9] block">Cover Photo</span>
                  <label className="relative block h-20 w-full rounded-lg overflow-hidden border border-white/20 bg-[#0b1c30] cursor-pointer group">
                    <img 
                      className="w-full h-full object-cover group-hover:opacity-40 transition-opacity" 
                      src={editForm.coverImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80"} 
                      alt="Cover preview" 
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white select-none">
                      <span className="material-symbols-outlined text-xl">photo_camera</span>
                      <span className="text-[10px] font-bold">Upload Banner</span>
                    </div>
                    {uploadingStates.coverImage && (
                      <div className="absolute inset-0 bg-[#000f21]/75 flex items-center justify-center">
                        <span className="material-symbols-outlined animate-spin text-xl text-[#b8c3ff]">sync</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => handleImageUpload(e, 'coverImage')}
                    />
                  </label>
                </div>
              </div>

              {/* Avatar URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="avatar">Avatar Image URL (Or Upload Above)</label>
                <input 
                  type="text" 
                  id="avatar"
                  name="avatar"
                  value={editForm.avatar}
                  onChange={handleEditChange}
                  placeholder="Paste direct link to image"
                  className="w-full bg-[#0b1c30] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#d3e4fe] outline-none focus:border-[#2e5bff] transition-all"
                />
              </div>

              {/* Cover Image URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="coverImage">Cover Image URL (Or Upload Above)</label>
                <input 
                  type="text" 
                  id="coverImage"
                  name="coverImage"
                  value={editForm.coverImage}
                  onChange={handleEditChange}
                  placeholder="Paste link to cover image banner"
                  className="w-full bg-[#0b1c30] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#d3e4fe] outline-none focus:border-[#2e5bff] transition-all"
                />
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="location">Location</label>
                <input 
                  type="text" 
                  id="location"
                  name="location"
                  value={editForm.location}
                  onChange={handleEditChange}
                  placeholder="e.g. Lahore, Pakistan"
                  className="w-full bg-[#0b1c30] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#d3e4fe] outline-none focus:border-[#2e5bff] transition-all"
                />
              </div>

              {/* Website */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="website">Website Link</label>
                <input 
                  type="text" 
                  id="website"
                  name="website"
                  value={editForm.website}
                  onChange={handleEditChange}
                  placeholder="e.g. www.example.com"
                  className="w-full bg-[#0b1c30] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#d3e4fe] outline-none focus:border-[#2e5bff] transition-all"
                />
              </div>

              {/* Actions Footer */}
              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button 
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={updateStatus === "loading"}
                  className="px-5 py-2.5 rounded-lg border border-white/10 text-[#c4c5d9] hover:bg-white/5 text-sm font-bold transition-all disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={updateStatus === "loading"}
                  style={{
                    background: updateStatus === "success" ? "#00c853" : "linear-gradient(to right, #2e5bff, #6f00be)"
                  }}
                  className="px-6 py-2.5 rounded-lg text-white text-sm font-bold transition-all hover:brightness-110 active:scale-95 disabled:pointer-events-none flex items-center gap-2"
                >
                  {updateStatus === "idle" && <span>Save Changes</span>}
                  {updateStatus === "loading" && (
                    <>
                      <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                      <span>Saving...</span>
                    </>
                  )}
                  {updateStatus === "success" && (
                    <>
                      <span className="material-symbols-outlined text-sm">check</span>
                      <span>Saved!</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </main>
  );
};

export default ProfilePage;
