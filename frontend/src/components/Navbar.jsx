import { Link } from 'react-router-dom';
import logo from '../assets/MSailogo.png';

const Navbar = () => {
  return (
    <nav className="fixed top-5 left-1/2 -translate-x-1/2 w-[90%] max-w-3xl flex items-center justify-between px-7 py-3 rounded-full border border-white/10 bg-white/5 backdrop-blur-md z-50">

      {/* Logo + name */}
      <Link to="/" className="flex items-center gap-2 no-underline">
        {/* Logo image */}
        <img
          src={logo}
          alt="MatchSkill AI Logo"
          className="w-8 h-8 object-contain"
        />

        {/* .ai badge */}
        <span className="text-xs font-semibold text-violet-400 bg-violet-400/10 border border-violet-400/20 px-2 py-0.5 rounded-full">
          .ai
        </span>

        {/* Site name */}
        <span className="text-base font-bold text-white tracking-tight">
          MatchSkill <span className="text-violet-400">AI</span>
        </span>
      </Link>

      {/* Nav links */}
      <div className="flex items-center gap-3">
        <Link to="/" className="text-sm text-white/80 no-underline hover:text-white transition-colors">
          Home
        </Link>

        <Link to="/login" className="text-sm text-white/80 no-underline px-5 py-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 transition-colors">
          Login
        </Link>

        <Link to="/register" className="text-sm font-medium text-black no-underline bg-white px-5 py-2 rounded-full hover:bg-violet-100 transition-colors">
          Sign Up
        </Link>
      </div>

    </nav>
  );
};

export default Navbar;