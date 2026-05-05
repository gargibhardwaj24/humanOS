import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../utils/api';
import CommandCenter from './CommandCenter';
import SystemsDashboard from './SystemsDashboard';
import TimelineView from './TimelineView';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, LayoutGrid, Clock, Settings, Bell, Target, ArrowLeft, Edit3, Check } from 'lucide-react';
import { NavLink, useNavigate, useParams } from 'react-router-dom';
import MathLoader from '../../components/MathLoader';
import DashboardNav from '../../components/DashboardNav';
import { useTheme } from '../../context/ThemeContext';

const API = 'http://localhost:5000/api';

const VIEWS = [
  { id: 'command', label: 'Today', icon: Compass },
  { id: 'systems', label: 'Systems', icon: LayoutGrid },
  { id: 'timeline', label: 'Timeline', icon: Clock },
];

export default function GoalEngine() {
  const { intentId } = useParams();
  const nav = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [activeIntent, setActiveIntent] = useState(null);
  const [systems, setSystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('command');
  const [userName, setUserName] = useState('User');
  const [userAvatar, setUserAvatar] = useState('');

  // Title editing state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitleValue, setEditTitleValue] = useState('');

  const fetchIntentAndSystems = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token || !intentId) return;
      const headers = { Authorization: `Bearer ${token}` };

      const res = await apiFetch(`${API}/intents/${intentId}`, { headers });
      if (!res.ok) {
        nav('/goals');
        return;
      }
      const intent = await res.json();
      setActiveIntent(intent);

      const sysRes = await apiFetch(`${API}/intents/${intentId}/systems`, { headers });
      const sysData = await sysRes.json();
      setSystems(Array.isArray(sysData) ? sysData : []);
    } catch (err) {
      console.error('Failed to fetch intent:', err);
      nav('/goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    apiFetch(`${API}/profile`, { headers })
      .then(r => r.json())
      .then(d => {
        if (d.name) setUserName(d.name);
        if (d.avatar) setUserAvatar(d.avatar);
      })
      .catch(() => {});

    fetchIntentAndSystems();
  }, [intentId]);

  const handleSystemsUpdated = (updatedSystems) => {
    setSystems(updatedSystems);
  };

  const handleUpdateTitle = async () => {
    if (!editTitleValue.trim() || editTitleValue.trim() === activeIntent.title) {
      setIsEditingTitle(false);
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`${API}/intents/${intentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: editTitleValue.trim() })
      });
      if (res.ok) {
        const updated = await res.json();
        setActiveIntent(updated);
      }
    } catch (err) {
      console.error('Failed to update title:', err);
    } finally {
      setIsEditingTitle(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'var(--bg-page)', transition: 'background-color 0.5s',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <MathLoader text="Loading your engine..." />
      </div>
    );
  }

  const navLinks = [
    { to: '/dashboard', label: 'Home' },
    { to: '/mood', label: 'Mood' },
    { to: '/focus', label: 'Focus' },
    { to: '/goals', label: 'Goals' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)', transition: 'background-color 0.5s', fontFamily: "'Inter', sans-serif", position: 'relative', overflow: 'hidden' }}>

      <div style={{ position: 'absolute', top: -160, right: -160, width: 384, height: 384, background: 'var(--glow-1)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: 160, left: -160, width: 384, height: 384, background: 'var(--glow-2)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />

      <DashboardNav />

      <div style={{ position: 'relative', zIndex: 10, maxWidth: 1152, margin: '0 auto', padding: '24px 24px 0' }}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 mb-6">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Back to Universe */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => nav('/goals')}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '10px 16px', borderRadius: 9999,
                background: 'var(--bg-glass)', backdropFilter: 'blur(10px)',
                border: '1px solid var(--border-glass)',
                boxShadow: 'var(--shadow-sm)', cursor: 'pointer',
                fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)'
              }}
            >
              <ArrowLeft size={14} /> Universe
            </motion.button>

            {/* View tabs */}
            {VIEWS.map(view => {
              const Icon = view.icon;
              const isActive = activeView === view.id;
              return (
                <button
                  key={view.id}
                  onClick={() => setActiveView(view.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '10px 20px', borderRadius: 9999,
                    background: isActive ? 'var(--bg-card-solid)' : 'var(--bg-glass)',
                    border: isActive ? '1px solid var(--border-card)' : '1px solid transparent',
                    boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                    cursor: 'pointer', transition: 'all 0.3s',
                    fontSize: 14, fontWeight: isActive ? 700 : 600,
                    color: isActive ? 'var(--accent)' : 'var(--text-muted)'
                  }}
                >
                  <Icon size={16} />
                  {view.label}
                </button>
              );
            })}
          </div>

          {/* Goal Title */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', borderRadius: 9999,
            background: 'var(--bg-glass)', backdropFilter: 'blur(10px)',
            border: '1px solid var(--border-glass)',
            boxShadow: 'var(--shadow-sm)',
            fontSize: 14, fontWeight: 700, color: 'var(--text-heading)'
          }}>
            <Target size={16} color="var(--accent)" />
            {isEditingTitle ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  autoFocus
                  value={editTitleValue}
                  onChange={e => setEditTitleValue(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleUpdateTitle(); else if (e.key === 'Escape') setIsEditingTitle(false); }}
                  onBlur={handleUpdateTitle}
                  style={{
                    border: 'none', borderBottom: '2px solid var(--accent)', background: 'transparent',
                    fontSize: 14, fontWeight: 700, color: 'var(--text-heading)', outline: 'none', padding: '2px 0', width: 200
                  }}
                />
                <button onMouseDown={e => e.preventDefault()} onClick={handleUpdateTitle} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <Check size={16} color="var(--accent)" />
                </button>
              </div>
            ) : (
              <>
                {activeIntent?.title}
                <button
                  onClick={() => { setEditTitleValue(activeIntent?.title || ''); setIsEditingTitle(true); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 4, opacity: 0.5, transition: 'opacity 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.opacity = 1}
                  onMouseLeave={e => e.currentTarget.style.opacity = 0.5}
                >
                  <Edit3 size={14} color="var(--text-muted)" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <main style={{ position: 'relative', zIndex: 10, maxWidth: 1152, margin: '0 auto', padding: '0 24px 48px' }}>
        <AnimatePresence mode="wait">
          {activeView === 'command' && (
            <motion.div key="command" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
              <CommandCenter intent={activeIntent} systems={systems} userName={userName} onSystemsUpdated={handleSystemsUpdated} />
            </motion.div>
          )}
          {activeView === 'systems' && (
            <motion.div key="systems" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
              <SystemsDashboard intent={activeIntent} systems={systems} onSystemsUpdated={handleSystemsUpdated} />
            </motion.div>
          )}
          {activeView === 'timeline' && (
            <motion.div key="timeline" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
              <TimelineView intent={activeIntent} systems={systems} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
