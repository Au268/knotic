import StatusInput from './StatusInput';

const CreatePostModal = ({ isOpen, onClose, onPostCreated }) => {
  if (!isOpen) return null;

  const handlePostCreated = () => {
    if (onPostCreated) onPostCreated();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-[#000f21]/80 backdrop-blur-sm cursor-pointer" 
      />
      
      {/* Modal Container */}
      <div className="bg-[#102034]/95 border border-white/10 backdrop-blur-2xl w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center px-6 py-4 border-b border-white/10">
          <h2 className="text-xl font-bold text-[#efefff]">Create a Post</h2>
          <button 
            onClick={onClose}
            className="material-symbols-outlined text-[#c4c5d9] hover:text-white transition-colors cursor-pointer"
          >
            close
          </button>
        </div>
        <div className="p-2 bg-transparent">
          <StatusInput onPostCreated={handlePostCreated} />
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
