import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TrustBadge } from './TrustBadge';
import { UserRole } from '../types';
import {
  Building2,
  TrendingUp,
  Truck,
  Briefcase,
  MessageSquare,
  Bot,
  ShieldCheck,
  LayoutDashboard,
  UserCheck,
  LogIn,
  LogOut,
  UserPlus
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, profile, trustScore, role, setRole, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-logo">
          <span>TieUP</span>
          <span className="brand-badge">INDIA</span>
        </Link>

        <ul className="nav-links">
          <li>
            <Link to="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
              <LayoutDashboard size={18} /> Dashboard
            </Link>
          </li>
          <li>
            <Link to="/businesses" className={`nav-item ${isActive('/businesses') ? 'active' : ''}`}>
              <Building2 size={18} /> Ideas
            </Link>
          </li>
          <li>
            <Link to="/investors" className={`nav-item ${isActive('/investors') ? 'active' : ''}`}>
              <TrendingUp size={18} /> Investors
            </Link>
          </li>
          <li>
            <Link to="/resources" className={`nav-item ${isActive('/resources') ? 'active' : ''}`}>
              <Truck size={18} /> Resources
            </Link>
          </li>
          <li>
            <Link to="/jobs" className={`nav-item ${isActive('/jobs') ? 'active' : ''}`}>
              <Briefcase size={18} /> Jobs
            </Link>
          </li>
          <li>
            <Link to="/messages" className={`nav-item ${isActive('/messages') ? 'active' : ''}`}>
              <MessageSquare size={18} /> Chat
            </Link>
          </li>
          <li>
            <Link to="/ai-assistant" className={`nav-item ${isActive('/ai-assistant') ? 'active' : ''}`}>
              <Bot size={18} /> AI Advisor
            </Link>
          </li>
          <li>
            <Link to="/verification" className={`nav-item ${isActive('/verification') ? 'active' : ''}`}>
              <ShieldCheck size={18} /> Verification
            </Link>
          </li>
          {role === 'admin' && (
            <li>
              <Link to="/admin" className={`nav-item ${isActive('/admin') ? 'active' : ''}`} style={{ color: 'var(--danger)', fontWeight: 700 }}>
                <UserCheck size={18} /> Admin Portal
              </Link>
            </li>
          )}
        </ul>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          {user ? (
            <>
              {/* Quick Role Switcher */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--primary-light)', padding: '4px 10px', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>Role:</span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    color: 'var(--primary)',
                    cursor: 'pointer',
                    outline: 'none'
                  }}
                >
                  <option value="entrepreneur">Entrepreneur</option>
                  <option value="investor">Investor</option>
                  <option value="resource_provider">Resource Provider</option>
                  <option value="job_seeker">Job Seeker</option>
                  <option value="admin">Platform Admin</option>
                </select>
              </div>

              {/* Profile & Trust Score Pill */}
              <Link to="/settings" title="View Profile & Aadhaar Verification Status" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'inherit' }}>
                <img
                  src={profile?.photo_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde'}
                  alt={profile?.name || 'User'}
                  style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{profile?.name || 'User'}</span>
                  <TrustBadge score={trustScore?.score} tier={trustScore?.tier} />
                </div>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-outline"
                title="Sign out"
                style={{ padding: '0.4rem 0.7rem', fontSize: '0.8rem' }}
              >
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Link to="/login" className="btn btn-outline" style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
                <LogIn size={15} /> Login
              </Link>
              <Link to="/register" className="btn btn-accent" style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
                <UserPlus size={15} /> Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
