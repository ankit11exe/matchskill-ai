import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { uploadResume, getResume, deleteResume } from '../api/resumeApi';
import { analyzeJob } from '../api/jobApi';
import StaggeredMenu from '../components/StaggeredMenu';
import logo from '../assets/MSailogo.png';

const dashboardMenuItems = [
  { label: 'Home', ariaLabel: 'Go to home page', link: '/' },
  { label: 'Profile', ariaLabel: 'Go to profile', link: '/profile' },
  { label: 'Logout', ariaLabel: 'Logout', link: '#logout' },
];

// Half circle progress component
const HalfCircleProgress = ({ percentage }) => {
  const radius = 80;
  const stroke = 10;
  const normalizedRadius = radius - stroke / 2;
  const circumference = Math.PI * normalizedRadius; // half circle
  const progress = ((100 - percentage) / 100) * circumference;

  const color =
    percentage >= 70 ? '#22c55e' :
    percentage >= 40 ? '#a78bfa' :
    '#ef4444';

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        height={radius + 20}
        width={radius * 2}
        viewBox={`0 0 ${radius * 2} ${radius + 20}`}
      >
        {/* Background arc */}
        <path
          d={`M ${stroke / 2} ${radius} A ${normalizedRadius} ${normalizedRadius} 0 0 1 ${radius * 2 - stroke / 2} ${radius}`}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        {/* Progress arc */}
        <path
          d={`M ${stroke / 2} ${radius} A ${normalizedRadius} ${normalizedRadius} 0 0 1 ${radius * 2 - stroke / 2} ${radius}`}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={progress}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        {/* Percentage text */}
        <text
          x={radius}
          y={radius - 10}
          textAnchor="middle"
          fill="white"
          fontSize="28"
          fontWeight="700"
        >
          {percentage}%
        </text>
        {/* Label */}
        <text
          x={radius}
          y={radius + 14}
          textAnchor="middle"
          fill="rgba(255,255,255,0.4)"
          fontSize="12"
        >
          Match Score
        </text>
      </svg>
    </div>
  );
};

const DashboardPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Resume state
  const [resume, setResume] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeError, setResumeError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  // Job match state
  const [jobUrl, setJobUrl] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [jobError, setJobError] = useState('');
  const [matchResult, setMatchResult] = useState(null);

  // Handle logout from menu
  const handleMenuClick = (item) => {
    if (item.link === '#logout') {
      logout();
      navigate('/');
    }
  };

  // Load existing resume on mount
  useEffect(() => {
    const fetchResume = async () => {
      try {
        const data = await getResume();
        setResume(data);
      } catch {
        setResume(null);
      }
    };
    fetchResume();
  }, []);

  // Upload resume
  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setResumeError('');
    setUploadSuccess('');
    setResumeLoading(true);

    try {
      await uploadResume(file);
      const updated = await getResume();
      setResume(updated);
      setUploadSuccess('Resume uploaded successfully!');
    } catch (err) {
      setResumeError(err.response?.data?.detail || 'Upload failed. Try again.');
    } finally {
      setResumeLoading(false);
    }
  };

  // Delete resume
  const handleDelete = async () => {
    try {
      await deleteResume();
      setResume(null);
      setUploadSuccess('');
      setMatchResult(null);
    } catch {
      setResumeError('Failed to delete resume.');
    }
  };

  // Analyze job
  const handleAnalyze = async () => {
    if (!jobUrl.trim()) {
      setJobError('Please paste a job URL first.');
      return;
    }
    if (!resume) {
      setJobError('Please upload your resume first.');
      return;
    }

    setJobError('');
    setMatchResult(null);
    setAnalyzing(true);

    try {
      const result = await analyzeJob(jobUrl);
      setMatchResult(result);
    } catch (err) {
      setJobError(err.response?.data?.detail || 'Analysis failed. Try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div
      className="relative min-h-screen w-screen overflow-x-hidden"
      style={{
        background: '#05020f',
        backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
      }}
    >
      {/* Radial fade */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 30%, #05020f 85%)',
        }}
      />

      {/* Staggered menu */}
      <div className="fixed inset-0 z-50 pointer-events-none">
        <div className="pointer-events-auto w-full h-full">
          <StaggeredMenu
            position="right"
            items={dashboardMenuItems}
            displaySocials={false}
            displayItemNumbering={false}
            menuButtonColor="#ffffff"
            openMenuButtonColor="#ffffff"
            changeMenuColorOnOpen={true}
            colors={['#3b1f6e', '#5227FF']}
            logoUrl={logo}
            accentColor="#a78bfa"
            isFixed={false}
            onMenuOpen={() => {}}
            onMenuClose={() => {}}
          />
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 pt-28 pb-16 px-6 max-w-5xl mx-auto flex flex-col gap-8">

        {/* Page title */}
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-white/40 text-sm">
            Upload your resume and analyze any job match instantly
          </p>
        </div>

        {/* Top row — Resume + Job URL side by side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Resume upload card */}
          <div
            className="flex flex-col gap-4 rounded-2xl border border-white/10 p-6"
            style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)' }}
          >
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-white">Your Resume</h2>
              <p className="text-white/40 text-xs">
                Upload PDF or DOCX — max 5MB
              </p>
            </div>

            {resume ? (
              <div className="flex flex-col gap-3">
                {/* Resume info */}
                <div className="flex items-center gap-3 rounded-xl border border-violet-400/20 bg-violet-400/10 px-4 py-3">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-white text-sm font-medium truncate">
                      {resume.filename}
                    </span>
                    <span className="text-white/40 text-xs">
                      {resume.characters_extracted?.toLocaleString()} characters extracted
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-sm py-2.5 cursor-pointer transition-colors">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Replace
                    <input type="file" accept=".pdf,.docx" className="hidden" onChange={handleUpload} />
                  </label>
                  <button
                    onClick={handleDelete}
                    className="flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm px-4 py-2.5 cursor-pointer transition-colors border-solid"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M3 6h18M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              // Upload dropzone
              <label className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-white/10 hover:border-violet-400/40 bg-white/5 hover:bg-violet-400/5 py-10 cursor-pointer transition-all">
                <div className="w-12 h-12 rounded-full bg-violet-500/10 border border-violet-400/20 flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-white/70 text-sm font-medium">
                    Click to upload resume
                  </span>
                  <span className="text-white/30 text-xs">
                    PDF or DOCX up to 5MB
                  </span>
                </div>
                <input
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={handleUpload}
                />
              </label>
            )}

            {/* Upload status messages */}
            {resumeLoading && (
              <p className="text-violet-300 text-xs flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
                Extracting text from resume...
              </p>
            )}
            {uploadSuccess && (
              <p className="text-green-400 text-xs flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                {uploadSuccess}
              </p>
            )}
            {resumeError && (
              <p className="text-red-400 text-xs flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                {resumeError}
              </p>
            )}
          </div>

          {/* Job URL card */}
          <div
            className="flex flex-col gap-4 rounded-2xl border border-white/10 p-6"
            style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)' }}
          >
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-white">Analyze a Job</h2>
              <p className="text-white/40 text-xs">
                Paste any job URL from LinkedIn, Naukri, or Indeed
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <input
                type="url"
                value={jobUrl}
                onChange={e => {
                  setJobUrl(e.target.value);
                  setJobError('');
                }}
                onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
                placeholder="https://linkedin.com/jobs/view/..."
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/25 outline-none focus:border-violet-500 transition-colors"
              />

              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="w-full rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-violet-600/40 disabled:cursor-not-allowed text-white font-semibold py-3 text-sm transition-colors cursor-pointer border-none flex items-center justify-center gap-2"
              >
                {analyzing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Analyze Match
                  </>
                )}
              </button>
            </div>

            {jobError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                <p className="text-red-400 text-sm">{jobError}</p>
              </div>
            )}

            {/* Tip */}
            {!matchResult && !analyzing && (
              <div className="flex items-start gap-2 rounded-xl border border-white/5 bg-white/5 px-4 py-3">
                <span className="text-violet-400 text-xs mt-0.5">💡</span>
                <p className="text-white/30 text-xs leading-relaxed">
                  Make sure your resume is uploaded first. The AI will compare your skills and experience against the job requirements.
                </p>
              </div>
            )}
          </div>

        </div>

        {/* Match result section — shows after analysis */}
        {matchResult && (
          <div className="flex flex-col gap-6">

            {/* Job title + company */}
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-white">
                {matchResult.job_title || 'Job Analysis Result'}
              </h2>
              {matchResult.company && (
                <p className="text-white/40 text-sm">{matchResult.company}</p>
              )}
            </div>

            {/* Score + skills row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Half circle score */}
              <div
                className="flex flex-col items-center justify-center rounded-2xl border border-white/10 p-6"
                style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)' }}
              >
                <HalfCircleProgress percentage={matchResult.match_percentage} />
                <p className="text-white/40 text-xs text-center mt-2">
                  {matchResult.matching_experience
                    ? '✓ Experience level matches'
                    : '✗ Experience level may not match'}
                </p>
              </div>

              {/* Matched skills */}
              <div
                className="flex flex-col gap-3 rounded-2xl border border-white/10 p-6"
                style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-400" />
                  <h3 className="text-sm font-semibold text-white">
                    Matched Skills
                  </h3>
                  <span className="ml-auto text-xs text-green-400 font-medium bg-green-400/10 border border-green-400/20 px-2 py-0.5 rounded-full">
                    {matchResult.matched_skills?.length || 0}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {matchResult.matched_skills?.length > 0 ? (
                    matchResult.matched_skills.map((skill, i) => (
                      <span
                        key={i}
                        className="text-xs text-green-300 bg-green-400/10 border border-green-400/20 px-3 py-1 rounded-full"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-white/30 text-xs">No matched skills found</p>
                  )}
                </div>
              </div>

              {/* Missing skills */}
              <div
                className="flex flex-col gap-3 rounded-2xl border border-white/10 p-6"
                style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400" />
                  <h3 className="text-sm font-semibold text-white">
                    Missing Skills
                  </h3>
                  <span className="ml-auto text-xs text-red-400 font-medium bg-red-400/10 border border-red-400/20 px-2 py-0.5 rounded-full">
                    {matchResult.missing_skills?.length || 0}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {matchResult.missing_skills?.length > 0 ? (
                    matchResult.missing_skills.map((skill, i) => (
                      <span
                        key={i}
                        className="text-xs text-red-300 bg-red-400/10 border border-red-400/20 px-3 py-1 rounded-full"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-white/30 text-xs">No missing skills — great match!</p>
                  )}
                </div>
              </div>

            </div>

            {/* AI Summary */}
            {matchResult.summary && (
              <div
                className="flex flex-col gap-2 rounded-2xl border border-violet-400/20 p-6"
                style={{ background: 'rgba(167,139,250,0.05)', backdropFilter: 'blur(16px)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
                  <h3 className="text-sm font-semibold text-violet-300">
                    AI Summary
                  </h3>
                </div>
                <p className="text-white/60 text-sm leading-relaxed">
                  {matchResult.summary}
                </p>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};

export default DashboardPage;