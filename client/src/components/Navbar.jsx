import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MapPinIcon, LayoutDashboardIcon, FileTextIcon, PlusCircleIcon,
  LogOutIcon, MenuIcon, XIcon, ShieldCheckIcon,
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    isActive ? 'nav-link-active' : 'nav-link';

  return (
    <nav className="sticky top-0 z-50 glass border-b border-outline-variant/20 shadow-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl border border-primary/15 bg-primary-container flex items-center justify-center shadow-sm">
              <span className="text-sm font-display font-black tracking-tight text-primary">CT</span>
            </div>
            <div>
              <p className="font-display font-bold text-xl text-on-surface">CiviTrack</p>
              <p className="text-xs text-on-surface-variant">Citizen Service Portal</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              <NavLink to="/report" className={linkClass}>
                <span className="flex items-center gap-1.5"><PlusCircleIcon className="w-4 h-4" />Report Issue</span>
              </NavLink>
              <NavLink to="/track" className={linkClass}>
                <span className="flex items-center gap-1.5"><FileTextIcon className="w-4 h-4" />My Complaints</span>
              </NavLink>
              <NavLink to="/dashboard" className={linkClass}>
                <span className="flex items-center gap-1.5"><LayoutDashboardIcon className="w-4 h-4" />Dashboard</span>
              </NavLink>
            </div>
          )}

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-container">
                  <div className="w-7 h-7 rounded-full hero-gradient flex items-center justify-center">
                    <span className="text-white text-xs font-display font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-display font-semibold text-on-surface leading-none">{user.name}</p>
                    {user.role === 'admin' && (
                      <p className="text-xs text-secondary flex items-center gap-0.5">
                        <ShieldCheckIcon className="w-3 h-3" /> Admin
                      </p>
                    )}
                  </div>
                </div>
                <button onClick={handleLogout} className="btn-ghost text-error">
                  <LogOutIcon className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Login</Link>
                <Link to="/register" className="btn-primary">Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button className="md:hidden btn-ghost p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <XIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant/20 bg-surface-container-lowest py-4 px-4 space-y-2 animate-fade-in">
          {user ? (
            <>
              <NavLink to="/report" className="flex items-center gap-2 p-3 rounded-xl hover:bg-surface-container" onClick={() => setMobileOpen(false)}>
                <PlusCircleIcon className="w-4 h-4 text-primary" /> Report Issue
              </NavLink>
              <NavLink to="/track" className="flex items-center gap-2 p-3 rounded-xl hover:bg-surface-container" onClick={() => setMobileOpen(false)}>
                <FileTextIcon className="w-4 h-4 text-primary" /> My Complaints
              </NavLink>
              <NavLink to="/dashboard" className="flex items-center gap-2 p-3 rounded-xl hover:bg-surface-container" onClick={() => setMobileOpen(false)}>
                <LayoutDashboardIcon className="w-4 h-4 text-primary" /> Dashboard
              </NavLink>
              <button onClick={() => { handleLogout(); setMobileOpen(false); }}
                className="flex items-center gap-2 w-full p-3 rounded-xl hover:bg-red-50 text-error">
                <LogOutIcon className="w-4 h-4" /> Logout
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <Link to="/login" className="btn-ghost w-full justify-center" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" className="btn-primary w-full justify-center" onClick={() => setMobileOpen(false)}>Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
