import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../logo.jpeg';

const NAV_LINKS = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Convert', path: '/convert' },
  { label: 'History', path: '/history' },
  { label: 'Profile', path: '/profile' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: 'rgba(2,4,10,0.9)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(0,212,255,0.12)',
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', height: 64, gap: '2rem' }}>

        {/* Logo */}
        <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img src={logo}alt="Logo" style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'contain' }} />
          <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '1rem', fontWeight: 700, color: '#00d4ff', letterSpacing: '0.15em' }}>THOR AI</span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', gap: '0.25rem', flex: 1 }}>
          {NAV_LINKS.map(l => (
            <Link key={l.path} to={l.path} style={{
              textDecoration: 'none', padding: '0.4rem 0.9rem', borderRadius: 4,
              fontFamily: 'Orbitron, monospace', fontSize: '0.62rem', letterSpacing: '0.12em',
              textTransform: 'uppercase', transition: 'all 0.2s',
              color: location.pathname === l.path ? '#00d4ff' : '#8099cc',
              background: location.pathname === l.path ? 'rgba(0,212,255,0.08)' : 'transparent',
              border: location.pathname === l.path ? '1px solid rgba(0,212,255,0.2)' : '1px solid transparent',
            }}>{l.label}</Link>
          ))}
        </div>

        {/* User */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div className="status-dot" />
            <span style={{ fontSize: '0.78rem', color: '#8099cc', fontFamily: 'Exo 2, sans-serif' }}>{user?.name}</span>
          </div>
          <button className="btn-ghost" onClick={handleLogout} style={{ padding: '0.4rem 1rem', fontSize: '0.62rem' }}>Logout</button>
        </div>
      </div>
    </nav>
  );
}
