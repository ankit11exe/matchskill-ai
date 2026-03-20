import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../api/authApi';
import logo from '../assets/MSailogo.png';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      const data = await loginUser(email, password);
      login(data.access_token);       
      navigate('/');      
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative w-screen h-screen overflow-hidden flex items-center justify-center"
      style={{
        background: '#05020f',
        backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)`,
        backgroundSize: '32px 32px',
      }}
    >

      {/* Top left logo */}
      <Link to="/" className="absolute top-8 left-10 z-20 flex items-center gap-3">
        <img src={logo} alt="logo" className="h-10 w-auto object-contain" />
        <span className="text-xl font-bold text-white tracking-tight">
          MatchSkill <span className="text-violet-400">AI</span>
        </span>
      </Link>

      {/* Login card */}
      <div
        className="relative z-10 w-full max-w-md text-center items-center flex flex-col gap-6 rounded-2xl border border-white/10 p-10"
        style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)' }}
      >
        {/* Header */}
        <div className="flex flex-col gap-1 text-center">
          <h1 className="text-2xl font-semi-bold text-white tracking-tight">
            Welcome
          </h1>
          <p className="text-white/40 text-lg">
            Login to analyze your job matches
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="flex flex-col gap-4 items-center">

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-white/60 font-medium">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-80 h-10 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/25 outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-white/60 font-medium">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-80 h-10 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/25 outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          {/* Error message */}
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-50 h-10 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-violet-600/50 disabled:cursor-not-allowed text-white font-semibold py-3 text-sm transition-colors cursor-pointer border-none mt-1"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-white/25 text-xs">or</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Register link */}
        <p className="text-center text-sm text-white/40">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="text-violet-400 hover:text-violet-300 font-medium transition-colors no-underline"
          >
            Sign up for free
          </Link>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;