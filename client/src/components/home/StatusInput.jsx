import { useState, useRef, useEffect } from 'react';
import { uploadImage } from '../../api/user';
import { createPost } from '../../api/post';

const StatusInput = ({ onPostCreated }) => {
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const [currentUser, setCurrentUser] = useState({});
  const token = localStorage.getItem('token');

  const fetchCurrentUser = () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    const handleProfileUpdate = () => {
      fetchCurrentUser();
    };
    window.addEventListener('profileUpdate', handleProfileUpdate);
    return () => {
      window.removeEventListener('profileUpdate', handleProfileUpdate);
    };
  }, []);

  const handleImageButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit.');
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      const data = await uploadImage(token, file);
      setImageUrl(data.data.url);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload image. Please check credentials.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = () => {
    setImageUrl('');
  };

  const handlePostSubmit = async () => {
    if (!content.trim() && !imageUrl) {
      setError('What do you want to post? Write some text or upload an image!');
      return;
    }

    setIsPosting(true);
    setError('');

    try {
      await createPost(token, {
        content: content.trim(),
        image: imageUrl,
      });
      setContent('');
      setImageUrl('');
      window.dispatchEvent(new Event('postCreated'));
      if (onPostCreated) {
        onPostCreated();
      }
    } catch (err) {
      console.error('Post creation error:', err);
      setError(err.message || 'Failed to publish post.');
    } finally {
      setIsPosting(false);
    }
  };

  const avatarSrc = currentUser.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.username || 'user'}`;

  return (
    <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-xl p-6 shadow-lg space-y-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-[#ffb2b7] text-sm px-4 py-2.5 rounded-lg flex items-center gap-3">
          <span className="material-symbols-outlined text-lg">error</span>
          <span className="flex-1">{error}</span>
          <button onClick={() => setError('')} className="material-symbols-outlined text-xs hover:text-white">close</button>
        </div>
      )}

      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-[#b8c3ff]/20">
          <img className="w-full h-full object-cover" src={avatarSrc} alt="User profile" />
        </div>
        <div className="flex-1 space-y-3">
          <textarea 
            className="w-full bg-transparent border-none text-[#d3e4fe] text-lg focus:ring-0 resize-none placeholder-[#c4c5d9]/40 outline-none min-h-[60px]" 
            placeholder="What's making your day 'Knotic'?" 
            rows="2"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isPosting}
          ></textarea>

          {/* Image Preview / Loading Upload State */}
          {isUploading && (
            <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-white/10 bg-[#0a1c30] flex flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined text-3xl animate-spin text-[#b8c3ff]">sync</span>
              <p className="text-xs text-[#c4c5d9]">Uploading to Cloudinary...</p>
            </div>
          )}

          {!isUploading && imageUrl && (
            <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-white/10 bg-[#0a1c30] group">
              <img className="w-full h-full object-cover" src={imageUrl} alt="Post upload preview" />
              <button 
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors flex items-center justify-center cursor-pointer shadow-lg border border-white/10"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="flex gap-2 text-[#b8c3ff]">
          <button 
            type="button"
            onClick={handleImageButtonClick}
            disabled={isUploading || isPosting}
            className="material-symbols-outlined hover:bg-[#b8c3ff]/10 disabled:opacity-50 p-2 rounded-full transition-colors cursor-pointer"
            title="Upload photo"
          >
            image
          </button>
          <input 
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <button type="button" className="material-symbols-outlined hover:bg-[#b8c3ff]/10 disabled:opacity-50 p-2 rounded-full transition-colors cursor-default" disabled>gif_box</button>
          <button type="button" className="material-symbols-outlined hover:bg-[#b8c3ff]/10 disabled:opacity-50 p-2 rounded-full transition-colors cursor-default" disabled>sentiment_satisfied</button>
          <button type="button" className="material-symbols-outlined hover:bg-[#b8c3ff]/10 disabled:opacity-50 p-2 rounded-full transition-colors cursor-default" disabled>location_on</button>
        </div>
        
        <button 
          onClick={handlePostSubmit}
          disabled={isPosting || isUploading || (!content.trim() && !imageUrl)}
          className="px-8 py-2 bg-[#b8c3ff] text-[#002388] font-bold rounded-full hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center gap-2 cursor-pointer"
        >
          {isPosting ? (
            <>
              <span className="material-symbols-outlined animate-spin text-sm">sync</span>
              <span>Posting...</span>
            </>
          ) : (
            <span>Post</span>
          )}
        </button>
      </div>
    </div>
  );
}

export default StatusInput;