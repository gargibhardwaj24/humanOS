import { NavLink, useNavigate } from 'react-router-dom';
import { Bell, Settings, Sun, Moon, Maximize, Minimize } from 'lucide-react';
import { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { to: '/dashboard', label: 'Home' },
  { to: '/mood', label: 'Mood' },
  { to: '/focus', label: 'Focus' },
  { to: '/goals', label: 'Goals' },
];

export default function DashboardNav() {
  const nav = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [userName, setUserName] = useState('User');
  const [userAvatar, setUserAvatar] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    apiFetch('http://localhost:5000/api/profile', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.name) setUserName(d.name);
        if (d.avatar) setUserAvatar(d.avatar);
      })
      .catch(() => {});
  }, []);

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const isDark = theme === 'dark';

  return (
    <header
      style={{
        position: 'relative',
        zIndex: 20,
        width: '100%',
        maxWidth: 1152,
        margin: '0 auto',
        padding: '24px 24px 0',
      }}
    >
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0">
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img
            src="/humanos-logo.svg"
            alt="humanOS"
            style={{ width: 36, height: 36, objectFit: 'contain' }}
          />
          <span
            style={{
              fontSize: 20,
              fontWeight: 900,
              color: 'var(--text-primary)',
              letterSpacing: '-0.025em',
            }}
          >
            humanOS
          </span>
        </div>

        {/* Nav pills */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 4,
            background: 'var(--bg-nav)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid var(--border-glass)',
            borderRadius: 24,
            padding: '6px 8px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              style={({ isActive }) => ({
                padding: '8px 20px',
                borderRadius: 9999,
                fontSize: 14,
                fontWeight: 600,
                transition: 'all 0.3s',
                textDecoration: 'none',
                background: isActive ? 'var(--bg-nav-active)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            style={{
              width: 40,
              height: 40,
              background: 'var(--bg-nav-btn)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid var(--border-glass)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)',
              cursor: 'pointer',
            }}
          >
            <Bell size={18} color="var(--text-secondary)" />
          </button>
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
              width: 40,
              height: 40,
              background: isDark
                ? 'linear-gradient(135deg, #1a2e08, #2d4a12)'
                : 'linear-gradient(135deg, #fef3c7, #fde68a)',
              border: '1px solid var(--border-glass)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isDark
                ? '0 0 12px rgba(139, 197, 63, 0.2)'
                : '0 0 12px rgba(253, 230, 138, 0.4)',
              cursor: 'pointer',
              transition: 'all 0.4s ease',
            }}
          >
            {isDark ? (
              <Sun size={18} color="#fde68a" />
            ) : (
              <Moon size={18} color="#92400e" />
            )}
          </button>
          <button
            onClick={() => nav('/profile')}
            style={{
              width: 40,
              height: 40,
              background: 'var(--bg-nav-btn)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid var(--border-glass)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)',
              cursor: 'pointer',
            }}
          >
            <Settings size={18} color="var(--text-secondary)" />
          </button>
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            style={{
              width: 40,
              height: 40,
              background: 'var(--bg-nav-btn)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid var(--border-glass)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)',
              cursor: 'pointer',
            }}
          >
            {isFullscreen ? <Minimize size={18} color="var(--text-secondary)" /> : <Maximize size={18} color="var(--text-secondary)" />}
          </button>
          <button
            onClick={() => nav('/profile')}
            style={{
              width: 40,
              height: 40,
              background: 'var(--accent-surface)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)',
              cursor: 'pointer',
              border: 'none',
              overflow: 'hidden',
            }}
          >
            {userAvatar ? (
              <img
                src={userAvatar.startsWith('http') || userAvatar.startsWith('data:') ? userAvatar : `http://localhost:5000${userAvatar.startsWith('/') ? '' : '/'}${userAvatar}`}
                alt="Profile"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                referrerPolicy="no-referrer"
              />
            ) : (
              <span style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>
                {userName.charAt(0).toUpperCase()}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
