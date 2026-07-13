import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SettingsPage = () => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  // Password state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordStatus, setPasswordStatus] = useState('idle'); // 'idle' | 'loading' | 'success'
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Delete state
  const [deleteInput, setDeleteInput] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handlePasswordChange = (e) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value,
    });
    if (passwordError) setPasswordError('');
    if (passwordSuccess) setPasswordSuccess('');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters long');
      return;
    }

    setPasswordStatus('loading');
    setPasswordError('');
    setPasswordSuccess('');

    try {
      const response = await fetch('/api/users/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to change password');
      }

      setPasswordSuccess('Password updated successfully!');
      setPasswordStatus('success');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      setTimeout(() => setPasswordStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setPasswordError(err.message || 'Failed to update password');
      setPasswordStatus('idle');
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (deleteInput !== currentUser.username) {
      setDeleteError('Please type your exact username to confirm');
      return;
    }

    if (!window.confirm('Are you sure you want to permanently delete your account and all associated data? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    setDeleteError('');

    try {
      const response = await fetch('/api/users', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete account');
      }

      // Logout and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/signup');
    } catch (err) {
      console.error(err);
      setDeleteError(err.message || 'Failed to delete account');
      setIsDeleting(false);
    }
  };

  return (
    <main className="pt-20 md:ml-64 px-4 lg:px-8 min-h-screen bg-[#031427] text-[#d3e4fe]">
      <div className="max-w-[700px] mx-auto space-y-6 pb-20">
        
        {/* Header Title */}
        <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-xl">
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#efefff] tracking-tight">Settings</h1>
          <p className="text-sm text-[#c4c5d9]">Manage your account credentials and security preferences</p>
        </div>

        {/* Account Info Card */}
        <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-lg font-bold text-[#b8c3ff] border-b border-white/5 pb-2">Account Info</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-[#c4c5d9] block">Username</span>
              <span className="font-semibold text-[#efefff]">@{currentUser.username}</span>
            </div>
            <div>
              <span className="text-xs text-[#c4c5d9] block">Email Address</span>
              <span className="font-semibold text-[#efefff]">{currentUser.email || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="bg-[#102034]/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-lg font-bold text-[#b8c3ff] border-b border-white/5 pb-2">Security Settings</h2>
          
          {passwordError && (
            <div className="bg-red-500/10 border border-red-500/20 text-[#ffb2b7] text-sm px-4 py-2.5 rounded-lg flex items-center gap-3">
              <span className="material-symbols-outlined text-lg">error</span>
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div className="bg-green-500/10 border border-green-500/20 text-green-300 text-sm px-4 py-2.5 rounded-lg flex items-center gap-3">
              <span className="material-symbols-outlined text-lg">check_circle</span>
              <span>{passwordSuccess}</span>
            </div>
          )}

          <form onSubmit={passwordSubmit => handlePasswordSubmit(passwordSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="currentPassword">Current Password</label>
              <input
                type="password"
                id="currentPassword"
                name="currentPassword"
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                required
                className="w-full bg-[#0b1c30] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#d3e4fe] outline-none focus:border-[#b8c3ff] transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="newPassword">New Password</label>
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  required
                  className="w-full bg-[#0b1c30] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#d3e4fe] outline-none focus:border-[#b8c3ff] transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="confirmNewPassword">Confirm New Password</label>
                <input
                  type="password"
                  id="confirmNewPassword"
                  name="confirmNewPassword"
                  value={passwordForm.confirmNewPassword}
                  onChange={handlePasswordChange}
                  required
                  className="w-full bg-[#0b1c30] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-[#d3e4fe] outline-none focus:border-[#b8c3ff] transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={passwordStatus === 'loading'}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#2e5bff] to-[#6f00be] text-white text-sm font-bold transition-all hover:brightness-110 active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              {passwordStatus === 'loading' && (
                <span className="material-symbols-outlined text-sm animate-spin">sync</span>
              )}
              <span>Update Password</span>
            </button>
          </form>
        </div>

        {/* Danger Zone */}
        <div className="bg-[#102034]/60 backdrop-blur-xl border border-red-500/20 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-lg font-bold text-red-300 border-b border-red-500/10 pb-2">Danger Zone</h2>
          
          <div className="bg-red-500/5 border border-red-500/15 p-4 rounded-xl space-y-2">
            <h3 className="font-bold text-red-200 text-sm">Delete Account Permanently</h3>
            <p className="text-xs text-[#c4c5d9] leading-relaxed">
              Once you delete your account, there is no going back. All your posts, followers list, replies, and message history will be permanently deleted from our servers.
            </p>
          </div>

          {deleteError && (
            <div className="bg-red-500/10 border border-red-500/20 text-[#ffb2b7] text-sm px-4 py-2.5 rounded-lg flex items-center gap-3">
              <span className="material-symbols-outlined text-lg">error</span>
              <span>{deleteError}</span>
            </div>
          )}

          <form onSubmit={handleDeleteAccount} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#c4c5d9]" htmlFor="deleteInput">
                Type your username <span className="text-[#efefff] font-mono">@{currentUser.username}</span> to confirm
              </label>
              <input
                type="text"
                id="deleteInput"
                value={deleteInput}
                onChange={(e) => {
                  setDeleteInput(e.target.value);
                  if (deleteError) setDeleteError('');
                }}
                placeholder={currentUser.username}
                required
                className="w-full bg-[#0b1c30] border border-red-500/20 rounded-lg px-4 py-2.5 text-sm text-[#ffb2b7] outline-none focus:border-red-500 transition-all placeholder-red-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={isDeleting || deleteInput !== currentUser.username}
              className="px-6 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition-all active:scale-95 disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-2"
            >
              {isDeleting && (
                <span className="material-symbols-outlined text-sm animate-spin">sync</span>
              )}
              <span>Delete My Account</span>
            </button>
          </form>
        </div>

      </div>
    </main>
  );
};

export default SettingsPage;
