import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Trophy, LogOut, User as UserIcon, LayoutDashboard, Zap } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const getDashboardPath = () => {
    if (user?.role === 'ADMIN') return '/admin';
    if (user?.role === 'TURF_OWNER') return '/owner';
    return '/customer';
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Turf Listing', path: '/listings' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <nav className="glass-navbar sticky top-0 z-50 w-full transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="p-2.5 bg-gradient-to-br from-neon-volt via-neon-mint to-primary-600 rounded-2xl group-hover:scale-110 transition-transform duration-300 shadow-neon-mint">
              <Trophy className="h-6 w-6 text-pitch-950 stroke-[2.5]" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-1">
                Cric<span className="text-gradient-volt">Turf</span>
                <span className="inline-block w-2 h-2 rounded-full bg-neon-volt animate-pulse"></span>
              </span>
              <span className="text-[10px] tracking-widest uppercase font-bold text-neon-mint/80 -mt-1">
                Arena Booking
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-semibold transition-all duration-200 py-1 relative ${
                  isActive(link.path)
                    ? 'text-neon-mint font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.name}
                {isActive(link.path) && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-neon-mint to-neon-volt rounded-full shadow-neon-mint"></span>
                )}
              </Link>
            ))}
          </div>

          {/* Action / Auth Panel */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link
                  to={getDashboardPath()}
                  className="flex items-center space-x-2 px-4 h-10 bg-pitch-850 border border-neon-mint/20 text-slate-200 text-sm font-semibold rounded-xl hover:bg-pitch-800 hover:border-neon-mint/40 transition-all duration-200"
                >
                  <LayoutDashboard className="h-4 w-4 text-neon-mint" />
                  <span>Dashboard</span>
                </Link>
                <div className="relative group">
                  <button className="flex items-center space-x-2 h-10 px-4 btn-neon-volt text-pitch-950 font-extrabold text-sm rounded-xl">
                    <UserIcon className="h-4 w-4 stroke-[2.5]" />
                    <span className="max-w-[110px] truncate">{user?.name}</span>
                  </button>

                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-52 glass-card rounded-2xl py-2 hidden group-hover:block border border-neon-mint/20 shadow-2xl">
                    <div className="px-4 py-2.5 border-b border-white/10">
                      <p className="text-[11px] text-slate-400 font-medium">Signed in as</p>
                      <p className="text-sm font-bold truncate text-white">{user?.email}</p>
                      <span className="inline-flex items-center gap-1 mt-1 text-[10px] uppercase font-black tracking-wider px-2 py-0.5 bg-neon-mint/15 text-neon-mint rounded-full border border-neon-mint/30">
                        <Zap className="h-3 w-3 fill-neon-mint" />
                        {user?.role?.replace('_', ' ') || ''}
                      </span>
                    </div>
                    <Link
                      to={`${getDashboardPath()}/profile`}
                      className="flex items-center space-x-2 px-4 py-2.5 text-sm text-slate-300 hover:bg-pitch-800 hover:text-neon-mint transition-colors"
                    >
                      <UserIcon className="h-4 w-4 text-neon-mint" />
                      <span>My Profile</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-sm font-bold text-slate-300 hover:text-neon-mint transition-colors duration-200 px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-neon-primary px-5 h-10 flex items-center justify-center text-sm"
                >
                  Book Arena
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Icon */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-300 hover:text-neon-mint focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden glass-card border-t border-neon-mint/20 absolute top-16 left-0 w-full py-5 px-6 flex flex-col space-y-4 shadow-2xl">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`text-base font-bold transition-colors ${
                isActive(link.path) ? 'text-neon-mint' : 'text-slate-300 hover:text-white'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="border-t border-white/10 pt-4">
            {isAuthenticated ? (
              <div className="flex flex-col space-y-3">
                <div className="flex items-center space-x-3 mb-1">
                  <div className="p-2 bg-pitch-800 rounded-xl border border-neon-mint/20">
                    <UserIcon className="h-5 w-5 text-neon-mint" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{user?.name}</h4>
                    <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                  </div>
                </div>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center space-x-2 w-full py-2.5 bg-pitch-850 border border-neon-mint/30 text-slate-200 font-bold rounded-xl"
                >
                  <LayoutDashboard className="h-4 w-4 text-neon-mint" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center space-x-2 w-full py-2.5 bg-red-950/40 border border-red-500/30 text-red-400 font-bold rounded-xl"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col space-y-3">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center w-full py-2.5 text-slate-200 font-bold border border-white/10 rounded-xl"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center w-full py-2.5 btn-neon-primary"
                >
                  Book Arena
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
