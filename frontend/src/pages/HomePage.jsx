import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyzeJob } from '../api/jobApi';
import StaggeredMenu from '../components/StaggeredMenu';
import SearchBar from '../components/SearchBar';
import Loader from '../components/Loader';
import logo from '../assets/MSailogo.png';

const HalfCircleProgress = ({ percentage }) => {
  const radius = 80;
  const stroke = 10;
  const normalizedRadius = radius - stroke / 2;
  const circumference = Math.PI * normalizedRadius;
  const progress = ((100 - percentage) / 100) * circumference;
  const color = percentage >= 70 ? '#22c55e' : percentage >= 40 ? '#a78bfa' : '#ef4444';

  return (
    <div className="flex flex-col items-center">
      <svg height={radius + 20} width={radius * 2} viewBox={`0 0 ${radius * 2} ${radius + 20}`}>
        <path
          d={`M ${stroke / 2} ${radius} A ${normalizedRadius} ${normalizedRadius} 0 0 1 ${radius * 2 - stroke / 2} ${radius}`}
          fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} strokeLinecap="round"
        />
        <path
          d={`M ${stroke / 2} ${radius} A ${normalizedRadius} ${normalizedRadius} 0 0 1 ${radius * 2 - stroke / 2} ${radius}`}
          fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={progress}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text x={radius} y={radius - 10} textAnchor="middle" fill="white" fontSize="28" fontWeight="700">
          {percentage}%
        </text>
        <text x={radius} y={radius + 14} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="12">
          Match Score
        </text>
      </svg>
    </div>
  );
};

const HomePage = () => {
  const [jobUrl, setJobUrl] = useState('');
  const [showAuthWarning, setShowAuthWarning] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [jobError, setJobError] = useState('');
  const resultRef = useRef(null);
  const navigate = useNavigate();
  const { isLoggedIn, logout } = useAuth();

  const loggedInMenuItems = [
    { label: 'Home', ariaLabel: 'Go to home', link: '/' },
    { label: 'Profile', ariaLabel: 'Go to profile', link: '/profile' },
    { label: 'History', ariaLabel: 'View history', link: '/history' },
    { label: 'Logout', ariaLabel: 'Logout', link: '#logout' },
  ];

  const loggedOutMenuItems = [
    { label: 'Home', ariaLabel: 'Go to home', link: '/' },
    { label: 'Login', ariaLabel: 'Login', link: '/login' },
    { label: 'Sign Up', ariaLabel: 'Sign up', link: '/register' },
  ];

  // Auto scroll to result when it appears
  useEffect(() => {
    if (matchResult && resultRef.current) {
      setTimeout(() => {
        resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [matchResult]);

  const handleAnalyze = async () => {
    if (!jobUrl.trim()) return;

    if (!isLoggedIn) {
      setShowAuthWarning(true);
      return;
    }

    setJobError('');
    setMatchResult(null);
    setAnalyzing(true);

    try {
      const result = await analyzeJob(jobUrl);
      setMatchResult(result);
    } catch (err) {
      setJobError(err.response?.data?.detail || 'Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div
      className="relative min-h-screen w-screen overflow-x-hidden flex flex-col items-center"
      style={{
        background: '#05020f',
        backgroundImage: `radial-gradient(circle, rgba(111, 255, 0, 0.91) 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
      }}
    >

      {/* Analyzing overlay loader */}
      {analyzing && <Loader />}

      {/* Staggered menu */}
      <div className="fixed inset-0 z-50 pointer-events-none">
          <StaggeredMenu
            position="right"
            items={isLoggedIn ? loggedInMenuItems : loggedOutMenuItems}
            displaySocials={false}
            displayItemNumbering={false}
            menuButtonColor="#ffffff"
            openMenuButtonColor="#000000"
            changeMenuColorOnOpen={true}
            colors={['#3b1f6e', '#5227FF']}
            logoUrl={logo}
            accentColor="#a78bfa"
            isFixed={false}
            onMenuOpen={() => {}}
            onMenuClose={() => {}}
          />
      </div>

      {/* Hero section */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 sm:px-6 pt-32 pb-16 gap-20 min-h-screen">

        {/* Headline */}
        <div className="flex flex-col gap-5 max-w-3xl items-center">
          <h1
            className="font-bold text-white leading-tight"
            style={{ fontSize: 'clamp(28px, 6vw, 62px)', letterSpacing: '1px' }}
          >
            Know exactly how well
            <br />
            <span className="text-yellow-600">you fit the job</span>
          </h1>
          <p
            className="text-white/90 mx-auto leading-relaxed"
            style={{ fontSize: 'clamp(13px, 2vw, 18px)', maxWidth: '600px' }}
          >
            Paste any job link from LinkedIn, Naukri, or Indeed.
            We'll compare it with your resume and show your match score instantly.
          </p>
        </div>

        {/* Search bar */}
        <div className="w-full flex justify-center">
          <SearchBar
            value={jobUrl}
            onChange={e => {
              setJobUrl(e.target.value);
              setShowAuthWarning(false);
              setJobError('');
            }}
            onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
            onSearch={handleAnalyze}
          />
        </div>

        {/* Auth warning */}
        {showAuthWarning && (
          <div className="flex flex-wrap items-center justify-center gap-3 px-5 py-3 backdrop-blur-sm">
            <span className="text-violet-300 text-lg">Please</span>
            <button
              onClick={() => navigate('/login')}
              className="text-lg font-semibold text-yellow-500 hover:hover:text-yellow-300 px-4 py-1.5 rounded-full transition-colors cursor-pointer border-none"
            >
              Login
            </button>
            <span className="text-violet-300 text-lg">or</span>
            <button
              onClick={() => navigate('/register')}
              className="text-lg font-semibold text-yellow-500 hover:hover:text-yellow-300 px-4 py-1.5 rounded-full transition-colors cursor-pointer border-none"
            >
              Sign Up
            </button>
            <span className="text-violet-300 text-lg">to analyze a job</span>
          </div>
        )}

        {/* Job error */}
        {jobError && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 max-w-lg w-full">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
            <p className="text-red-400 text-sm">{jobError}</p>
          </div>
        )}

        {/* Hint */}
        {!showAuthWarning && !jobError && !matchResult && (
          <p className="text-white/70 text-xs">
            {isLoggedIn
              ? 'Upload your resume once · Analyze unlimited jobs'
              : 'Login or sign up to get started'}
          </p>
        )}

      </div>

      {/* Match result section */}
      {matchResult && (
        <div
          ref={resultRef}
          className="relative w-full max-w-4xl overflow-hidden items-center z-10 px-4 sm:px-4 pb-20 mx-auto flex flex-col gap-6"
        >
          {/* Heading */}
          <div className="flex flex-col gap-5 pt-10 w-full items-center">
            <div className="flex items-center gap-2 mt-6">
              <span className="w-1 h-5 bg-violet-200 animate-pulse" />
              <span className="w-1 h-5 bg-violet-300 animate-pulse" />
              <span className="w-1 h-5 bg-violet-400 animate-pulse" />
              <h2 className="text-xl sm:text-4xl font-semi-bold text-white">Match Result</h2>
              <span className="w-1 h-5 bg-violet-400 animate-pulse" />
              <span className="w-1 h-5 bg-violet-300 animate-pulse" />
              <span className="w-1 h-5 bg-violet-200 animate-pulse" />
            </div>
            {matchResult.job_title && (
              <p className="text-white/70 text-sm">
                {matchResult.job_title}
                {matchResult.company && ` · ${matchResult.company}`}
              </p>
            )}
          </div>

          {/* Score + skills grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full">

            {/* Half circle score */}
            <div
              className="flex flex-col items-center w-auto h-50 justify-center rounded-2xl border border-white/10 p-6"
              style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', paddingTop: '25px', paddingLeft: '25px', paddingRight: '25px' }}
            >
              <HalfCircleProgress percentage={matchResult.match_percentage} />
              <p className="text-white/40 text-xs text-center mt-2">
                {matchResult.matching_experience
                  ? 'Experience level matches'
                  : 'Experience may not match'}
              </p>
            </div>

            {/* Matched skills */}
            <div
              className="flex flex-col gap-5 rounded-2xl border border-white/10 p-8"
              style={{ background: 'rgba(111, 226, 10, 0.04)', backdropFilter: 'blur(16px)', paddingTop: '25px', paddingLeft: '25px', paddingRight: '25px' }}
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400" />
                <h3 className="text-sm font-semibold text-white">Matched Skills</h3>
                <span className="ml-auto text-sm text-green-400 px-2 py-0.5 rounded-full">
                  {matchResult.matched_skills?.length || 0}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {matchResult.matched_skills?.length > 0
                  ? matchResult.matched_skills.map((skill, i) => (
                      <span key={i} className="text-sm text-green-300 px-3 py-1 rounded-full">
                        {skill}
                      </span>
                    ))
                  : <p className="text-white/30 text-sm">No matched skills found</p>
                }
              </div>
            </div>

            {/* Missing skills */}
            <div
              className="flex flex-col gap-5 rounded-2xl border border-white/10 p-8"
              style={{ background: 'rgba(211, 10, 10, 0.04)', backdropFilter: 'blur(16px)', paddingTop: '25px', paddingLeft: '25px', paddingRight: '25px' }}
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-red-400" />
                <h3 className="text-sm font-semibold text-white">Missing Skills</h3>
                <span className="ml-auto text-sm text-red-400 px-2 py-0.5 rounded-full">
                  {matchResult.missing_skills?.length || 0}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {matchResult.missing_skills?.length > 0
                  ? matchResult.missing_skills.map((skill, i) => (
                      <span key={i} className="text-sm text-red-300 px-3 py-1 rounded-full">
                        {skill}
                      </span>
                    ))
                  : <p className="text-white/30 text-sm">No missing skills — great match!</p>
                }
              </div>
            </div>

          </div>

          {/* AI Summary */}
          {matchResult.summary && (
            <div
              className="flex flex-col gap-5 rounded-2xl border border-violet-400/20 p-10 w-full"
              style={{ background: 'rgba(167,139,250,0.05)', backdropFilter: 'blur(16px)', paddingTop: '25px', paddingLeft: '25px', paddingBottom: '25px' }}
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-violet-400 animate-pulse" />
                <h3 className="text-sm font-semibold text-violet-300">AI Summary</h3>
              </div>
              <p className="text-white/60 text-sm leading-relaxed">{matchResult.summary}</p>
            </div>
          )}

          {/* Analyze another */}
          <button
            onClick={() => {
              setMatchResult(null);
              setJobUrl('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="self-center text-lg text-white/70 hover:text-white px-6 py-2.5 rounded-full transition-colors bg-transparent cursor-pointer"
          >
            Analyze another job
          </button>

        </div>
      )}

    </div>
  );
};

export default HomePage;