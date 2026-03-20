import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { uploadResume } from '../api/resumeApi';
import axiosClient from '../api/axiosClient';
import logo from '../assets/MSailogo.png';

const ProfilePage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeMessage, setResumeMessage] = useState('');

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      return;
    }

    setPasswordLoading(true);
    try {
      await axiosClient.put('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPasswordSuccess('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.response?.data?.detail || 'Failed to update password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleResumeUpdate = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setResumeMessage('');
    setResumeLoading(true);
    try {
      await uploadResume(file);
      setResumeMessage('Resume updated successfully!');
    } catch (err) {
      setResumeMessage(err.response?.data?.detail || 'Failed to update resume.');
    } finally {
      setResumeLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div
      className="relative min-h-screen w-screen overflow-x-hidden flex items-center justify-center"
      style={{
        background: '#05020f',
        backgroundImage: `radial-gradient(circle, rgba(121, 255, 4, 0.6) 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
      }}
    >

      {/* Top bar */}
      <div className="absolute top-8 left-10 right-10 z-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 no-underline">
          <img src={logo} alt="logo" className="h-10 w-auto object-contain" />
          <span className="text-xl font-bold text-white tracking-tight">
            MatchSkill <span className="text-violet-400">AI</span>
          </span>
        </Link>
        <button
          onClick={handleLogout}
          className="text-xl text-white/80 hover:text-white transition-colors border-none bg-transparent cursor-pointer"
        >
          Logout
        </button>
      </div>

      {/* Profile card */}
      <div className="relative z-10 w-full max-w-xl flex flex-col gap-6 mt-10 px-6">

        {/* Back link */}
        <Link
          to="/"
          className="flex items-center gap-2 text-white/80 hover:text-white text-xl no-underline transition-colors w-fit"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12l7 7M5 12l7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Home
        </Link>

        {/* Change password card */}
        <div
          className="flex flex-col items-center gap-5 rounded-3xl border border-white/10 pt-40 pb-40"
          style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)' }}
        >
          <div className="flex flex-col gap-1 text-center">
            <h2 className="text-xl font-semi-bold text-white">Change Password</h2>
            <p className="text-white/60 text-sm">Update your account password</p>
          </div>

          <form onSubmit={handlePasswordChange} className="flex flex-col gap-8 items-center">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60 font-medium">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-120 h-10 rounded-xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-white placeholder-white/25 outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60 font-medium">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-120 h-10 rounded-xl border border-white/10 bg-white/5 px-5 py-4 text-base text-sm text-white placeholder-white/25 outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60 font-medium">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-120 h-10 rounded-xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-white placeholder-white/25 outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            {passwordError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-4">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                <p className="text-red-400 text-sm">{passwordError}</p>
              </div>
            )}

            {passwordSuccess && (
              <div className="flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />
                <p className="text-green-400 text-sm">{passwordSuccess}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={passwordLoading}
              className="w-90 h-10 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-violet-600/50 disabled:cursor-not-allowed text-white font-semibold py-3 text-sm transition-colors cursor-pointer border-none"
            >
              {passwordLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* Update resume card */}
        <div
          className="flex flex-col gap-5 rounded-2xl border border-white/10 p-12 item-center"
          style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)' }}
        >
          <div className="flex flex-col gap-1 text-center">
            <h2 className="text-xl font-bold text-white">Update Resume</h2>
            <p className="text-white/40 text-xs">Replace your current resume with a new one</p>
          </div>

          <label className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-white/10 hover:border-violet-400/40 bg-white/5 hover:bg-violet-400/5 py-8 cursor-pointer transition-all">
            <div className="w-12 h-12 rounded-full bg-violet-500/10 border border-violet-400/20 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-white/70 text-sm font-medium">
                {resumeLoading ? 'Uploading...' : 'Click to upload new resume'}
              </span>
              <span className="text-white/30 text-xs">PDF or DOCX up to 5MB</span>
            </div>
            <input
              type="file"
              accept=".pdf,.docx"
              className="hidden"
              onChange={handleResumeUpdate}
            />
          </label>

          {resumeMessage && (
            <p className={`text-xs flex items-center gap-2 ${resumeMessage.includes('success') ? 'text-green-400' : 'text-red-400'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${resumeMessage.includes('success') ? 'bg-green-400' : 'bg-red-400'}`} />
              {resumeMessage}
            </p>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;