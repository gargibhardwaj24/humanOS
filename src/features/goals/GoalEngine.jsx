import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../utils/api';
import { getToken } from '../../utils/authToken';
import CommandCenter from './CommandCenter';
import SystemsDashboard from './SystemsDashboard';
import TimelineView from './TimelineView';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, LayoutGrid, Clock, Settings, Bell, Target, ArrowLeft, Edit3, Check, Trash2 } from 'lucide-react';
import { NavLink, useNavigate, useParams } from 'react-router-dom';
// import MathLoader from '../../components/MathLoader';
import DashboardNav from '../../components/DashboardNav';
import { useTheme } from '../../context/ThemeContext';
import { useUser } from '../../context/UserContext';

import { API_BASE } from '../../config';
const API = API_BASE;

const VIEWS = [
  { id: 'command', label: 'Today', icon: Compass },
  { id: 'systems', label: 'Systems', icon: LayoutGrid },
  { id: 'timeline', label: 'Timeline', icon: Clock },
];

export default function GoalEngine() {
  const { intentId } = useParams();
  const nav = useNavigate();
  const { theme } = useTheme();
  const { user } = useUser();
  const userName = user.name;
  const isDark = theme === 'dark';
  const [activeIntent, setActiveIntent] = useState(null);
  const [systems, setSystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('command');

  // Title editing state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitleValue, setEditTitleValue] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchIntentAndSystems = async () => {
    try {
      setLoading(true);
      const token = getToken();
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
    fetchIntentAndSystems();
  }, [intentId]);

  const handleSystemsUpdated = (updatedSystems) => {
    setSystems(updatedSystems);
  };

  const handleDeleteGoal = async () => {
    if (!intentId || deleting) return;
    setDeleting(true);
    try {
      const token = getToken();
      const res = await apiFetch(`${API}/intents/${intentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        nav('/goals');
      } else {
        setDeleting(false);
      }
    } catch (err) {
      console.error('Failed to delete goal:', err);
      setDeleting(false);
    }
  };

  const handleUpdateTitle = async () => {
    if (!editTitleValue.trim() || editTitleValue.trim() === activeIntent.title) {
      setIsEditingTitle(false);
      return;
    }
    try {
      const token = getToken();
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
        {/* <MathLoader text="Loading your engine..." /> */}
      </div>
    );
  }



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

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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

            {/* Delete Goal */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowDeleteConfirm(true)}
              title="Delete goal"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 38, height: 38, borderRadius: 9999,
                background: 'var(--bg-glass)', backdropFilter: 'blur(10px)',
                border: '1px solid var(--border-glass)',
                boxShadow: 'var(--shadow-sm)', cursor: 'pointer',
                color: '#e07460'
              }}
            >
              <Trash2 size={16} />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !deleting && setShowDeleteConfirm(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 200,
              background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
            }}
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 16 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              style={{
                width: '100%', maxWidth: 420,
                background: 'var(--bg-card-solid)', borderRadius: 24,
                border: '1px solid var(--border-card)', boxShadow: 'var(--shadow-md)',
                padding: '28px 28px 24px', textAlign: 'center'
              }}
            >
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'rgba(224,116,96,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px'
              }}>
                <Trash2 size={24} color="#e07460" />
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-heading)', margin: '0 0 8px' }}>
                Delete this goal?
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 22px', lineHeight: 1.5 }}>
                "{activeIntent?.title}" and all its systems, tasks and history will be permanently removed. This can't be undone.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  style={{
                    flex: 1, padding: '12px 18px', borderRadius: 9999,
                    background: 'var(--bg-glass)', border: '1px solid var(--border-glass)',
                    color: 'var(--text-secondary)', fontSize: 13, fontWeight: 700,
                    cursor: deleting ? 'not-allowed' : 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteGoal}
                  disabled={deleting}
                  style={{
                    flex: 1, padding: '12px 18px', borderRadius: 9999,
                    background: '#e07460', border: 'none',
                    color: '#fff', fontSize: 13, fontWeight: 700,
                    cursor: deleting ? 'not-allowed' : 'pointer',
                    opacity: deleting ? 0.7 : 1
                  }}
                >
                  {deleting ? 'Deleting…' : 'Delete goal'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
