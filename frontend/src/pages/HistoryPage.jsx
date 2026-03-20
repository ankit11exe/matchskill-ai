import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getJobHistory, deleteJobHistory } from '../api/jobApi';
import logo from '../assets/MSailogo.png';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const { logout, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await getJobHistory();
      setHistory(data);
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteJobHistory(id);
      setHistory(prev => prev.filter(h => h.id !== id));
    } catch {
      alert('Failed to delete. Try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  };

  const truncateUrl = (url) => {
    try {
      const u = new URL(url);
      return u.hostname + u.pathname.slice(0, 30) + (u.pathname.length > 30 ? '...' : '');
    } catch {
      return url.slice(0, 40) + '...';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-400';
    if (score >= 40) return 'text-violet-400';
    return 'text-red-400';
  };

  return (
    <div
      className="relative min-h-screen w-screen overflow-x-hidden flex flex-col items-center"
      style={{
        background: '#05020f',
        backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
      }}
    >

      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 sm:px-10 py-5 border-b border-white/5"
        style={{ background: 'rgba(5,2,15,0.8)', backdropFilter: 'blur(12px)' }}
      >
        <Link to="/" className="absolute top-8 left-10 z-20 flex items-center gap-3">
            <img src={logo} alt="logo" className="h-10 w-auto object-contain" />
            <span className="text-xl font-bold text-white tracking-tight">
            MatchSkill <span className="text-violet-400">AI</span>
            </span>
        </Link>
        <div className="flex items-center gap-4 absolute top-8 left-10 left-300 z-20 flex items-center">
          <Link to="/profile" className="text-sm text-white/50 hover:text-white transition-colors no-underline">
            Profile
          </Link>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="text-sm text-white/50 hover:text-white transition-colors border-none bg-transparent cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="h-20 sm:h-20 w-full block" aria-hidden="true"></div>

      {/* Content */}
      <div className="relative z-10 items-center pb-20 px-4 sm:px-6 max-w-5xl mx-auto flex flex-col gap-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-150 text-center items-center">
          
          <div className="flex flex-col gap-1 w-full text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Job Search History
            </h1>
            <p className="text-white/40 text-sm">
              All your past job match analyses
            </p>
          </div>
          <Link
            to="/"
            className="self-start sm:self-auto flex items-center w-100 h-10 gap-2 text-sm text-white/80 hover:text-white no-underline transition-colors px-4 py-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M5 12l7 7M5 12l7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to Home
          </Link>
          
        </div>

        {/* Table */}
        <div className="w-full">
            {loading ? (
            <div className="flex items-center justify-center py-20">
                <span className="text-white/30 text-sm">Loading history...</span>
            </div>
            ) : history.length === 0 ? (
            <div
                className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 py-20"
                style={{ background: 'rgba(255,255,255,0.03)' }}
            >
                <div className="w-12 h-12 rounded-full bg-violet-500/10 border border-violet-400/20 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                </div>
                <p className="text-white/40 text-sm">No analyses yet — paste a job URL on the home page to get started</p>
                <Link to="/" className="text-sm text-violet-400 hover:text-violet-300 no-underline transition-colors">
                Analyze a job now
                </Link>
            </div>
            ) : (
            <div
                className="border border-white/10 overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.03)' }}
            >
                {/* Table header — hidden on mobile */}
                <div className="hidden sm:grid grid-cols-12 gap-2 px-6 py-4 border-b border-white/10">
                <span className="col-span-6 text-lg font-semibold text-white/40 uppercase tracking-wider">Job URL</span>
                <span className="col-span-2 text-lg font-semibold text-white/40 uppercase tracking-wider text-center">Match</span>
                <span className="col-span-3 text-lg font-semibold text-white/40 uppercase tracking-wider">Date</span>
                <span className="col-span-1 text-lg font-semibold text-white/40 uppercase tracking-wider text-right">Delete</span>
                </div>

                {/* Table rows */}
                {history.map((item, index) => (
                <div
                    key={item.id}
                    className={`flex flex-col sm:grid sm:grid-cols-12 gap-2 sm:gap-4 px-6 py-4 hover:bg-white/5 transition-colors ${
                    index !== history.length - 1 ? 'border-b border-white/5' : ''
                    }`}
                >
                    {/* URL */}
                    <div className="sm:col-span-6 flex flex-col gap-0.5">
                    <span className="text-xs text-white/30 sm:hidden">Job URL</span>
                    <a
                        href={item.job_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg text-violet-300 hover:text-violet-200 no-underline truncate transition-colors"
                        title={item.job_url}
                    >
                        {truncateUrl(item.job_url)}
                    </a>
                    </div>

                    {/* Score */}
                    <div className="sm:col-span-2 flex items-center sm:justify-center gap-2">
                    <span className="text-sm text-white/30 sm:hidden">Match:</span>
                    <span className={`text-lg font-semi-bold ${getScoreColor(item.match_score)}`}>
                        {item.match_score}%
                    </span>
                    </div>

                    {/* Date */}
                    <div className="sm:col-span-3 flex items-center gap-2">
                    <span className="text-xs text-white/30 sm:hidden">Date:</span>
                    <span className="text-lg text-white/50">
                        {formatDate(item.analyzed_at)}
                    </span>
                    </div>

                    {/* Delete */}
                    <div className="sm:col-span-1 flex sm:justify-end items-center">
                    <button
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="text-white/30 hover:text-red-400 transition-colors bg-transparent border-none cursor-pointer disabled:opacity-50 p-1"
                        title="Delete"
                    >
                        {deletingId === item.id ? (
                        <span className="w-5 h-5 border border-white/30 border-t-white rounded-full animate-spin block" />
                        ) : (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                            <path d="M3 6h18M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        )}
                    </button>
                    </div>
                </div>
                ))}
            </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;