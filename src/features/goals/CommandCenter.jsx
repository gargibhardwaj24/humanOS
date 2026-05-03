import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, SkipForward, Clock, Flame, Zap, Leaf, ChevronDown, MessageSquare, Sun, Moon, CloudSun, Battery, BatteryMedium, BatteryFull, Target } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { getEffortEmoji, getCategoryLabel, calculateMomentum } from '../../utils/adaptiveEngine';
import MathLoader from '../../components/MathLoader';

const API = 'http://localhost:5000/api';

const EFFORT_STYLES = {
  light: { bg: '#e8f5e9', color: '#2e7d32', label: 'Light' },
  medium: { bg: '#fff3e0', color: '#e65100', label: 'Medium' },
  deep: { bg: '#fce4ec', color: '#c62828', label: 'Deep' }
};

const ENERGY_OPTIONS = [
  { id: 'low', icon: Battery, label: 'Low', color: '#e07460' },
  { id: 'medium', icon: BatteryMedium, label: 'OK', color: '#e6a817' },
  { id: 'high', icon: BatteryFull, label: 'High', color: '#4aa02c' }
];

export default function CommandCenter({ intent, systems, userName, onSystemsUpdated }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [energy, setEnergy] = useState(null);
  const [completingId, setCompletingId] = useState(null);
  const [noteTaskId, setNoteTaskId] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [recentHistory, setRecentHistory] = useState([]);

  const systemMap = useMemo(() => {
    const map = {};
    systems.forEach(s => { map[s._id] = s; });
    return map;
  }, [systems]);

  const fetchTasksAndEnergy = async () => {
    if (!intent?._id) return;
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // 1. Fetch or Generate Tasks — scoped to THIS intent
      let res = await apiFetch(`${API}/tasks/today?intentId=${intent._id}`, { headers });
      let todayTasks = await res.json();

      if (!Array.isArray(todayTasks) || todayTasks.length === 0) {
        // Trigger generation for all intents (server handles it)
        await apiFetch(`${API}/tasks/generate`, {
          method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }
        });
        // Re-fetch only THIS intent's tasks
        const reRes = await apiFetch(`${API}/tasks/today?intentId=${intent._id}`, { headers });
        todayTasks = await reRes.json();
      }

      setTasks(Array.isArray(todayTasks) ? todayTasks : []);

      // 2. Fetch History for Momentum — scoped to THIS intent
      const histRes = await apiFetch(`${API}/tasks/history?days=7&intentId=${intent._id}`, { headers });
      const histData = await histRes.json();
      setRecentHistory(Array.isArray(histData) ? histData : []);

      // 3. Fetch Mood for Energy Mapping
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();
      const entriesRes = await apiFetch(`${API}/entries?month=${month}&year=${year}`, { headers });
      const entries = await entriesRes.json();

      if (Array.isArray(entries)) {
        const todayEntry = entries.find(e => {
          const d = new Date(e.entryDate);
          return d.getFullYear() === now.getFullYear() && 
                 d.getMonth() === now.getMonth() && 
                 d.getDate() === now.getDate();
        });
        
        if (todayEntry) {
          const moodId = todayEntry.moodId;
          let calculatedEnergy = 'medium';
          if (['awful', 'bad'].includes(moodId)) calculatedEnergy = 'low';
          if (['good', 'great'].includes(moodId)) calculatedEnergy = 'high';
          setEnergy(calculatedEnergy);
        }
      }

    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasksAndEnergy();
  }, [intent?._id]);

  const handleComplete = async (taskId) => {
    setCompletingId(taskId);
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`${API}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'completed', notes: noteTaskId === taskId ? noteText : '' })
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks(prev => prev.map(t => t._id === taskId ? updated : t));
        setNoteTaskId(null);
        setNoteText('');
      }
    } catch (err) {
      console.error(err);
    }
    setTimeout(() => setCompletingId(null), 600);
  };

  const handleSkip = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`${API}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'skipped' })
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks(prev => prev.map(t => t._id === taskId ? updated : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDefer = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`${API}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'deferred' })
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks(prev => prev.map(t => t._id === taskId ? updated : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToFocus = (task) => {
    const queue = JSON.parse(localStorage.getItem('focusPendingTasks') || '[]');
    const newTask = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 7),
      name: task.title,
      duration: task.estimatedMinutes || 25,
      status: 'pending'
    };
    localStorage.setItem('focusPendingTasks', JSON.stringify([newTask, ...queue]));
    
    // Optional: visual feedback could be a toast, but alert is easiest for now
    alert(`"${task.title}" added to Focus mode tasks!`);
  };

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const skippedTasks = tasks.filter(t => t.status === 'skipped' || t.status === 'deferred');
  const completionPercent = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const momentum = useMemo(() => calculateMomentum(systems, recentHistory), [systems, recentHistory]);

  const now = new Date();
  const h = now.getHours();
  const timeOfDay = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  const TimeIcon = h < 12 ? Sun : h < 17 ? CloudSun : Moon;
  const todayStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const totalMinutes = pendingTasks.reduce((sum, t) => sum + (t.estimatedMinutes || 0), 0);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80 }}>
        <MathLoader text="Preparing your mission..." />
      </div>
    );
  }

  return (
    <div>
      {/* Hero Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <TimeIcon size={20} color="#6b9e1f" />
          <span style={{ fontSize: 13, fontWeight: 600, color: '#6b9e1f', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {todayStr}
          </span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 800, color: '#1e293b', letterSpacing: '-0.02em', margin: 0, lineHeight: 1.2 }}>
          Today's <span style={{ color: '#3d5a0f', fontStyle: 'italic', fontFamily: 'Georgia, serif' }}>Mission</span>
        </h1>
        <p style={{ fontSize: 15, color: '#64748b', fontWeight: 500, marginTop: 6 }}>
          {intent?.title} • {pendingTasks.length} task{pendingTasks.length !== 1 ? 's' : ''} remaining{totalMinutes > 0 ? ` • ~${totalMinutes} min` : ''}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
        {/* Left Column - Tasks */}
        <div>
          {/* Energy Check-in */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: '16px 20px', borderRadius: 18,
              background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.5)', marginBottom: 16,
              display: 'flex', alignItems: 'center', gap: 16
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>
              {energy ? "Today's Energy" : "How's your energy?"}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              {ENERGY_OPTIONS.map(e => {
                const Icon = e.icon;
                const isActive = energy === e.id;
                return (
                  <button
                    key={e.id}
                    onClick={() => setEnergy(e.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '8px 14px', borderRadius: 12,
                      background: isActive ? `${e.color}20` : 'rgba(255,255,255,0.6)',
                      border: `1px solid ${isActive ? e.color : 'rgba(200,210,190,0.4)'}`,
                      cursor: 'pointer', fontSize: 12, fontWeight: 700, 
                      color: e.color,
                      opacity: energy && !isActive ? 0.5 : 1,
                      transition: 'all 0.2s',
                      boxShadow: isActive ? `0 2px 8px ${e.color}30` : 'none'
                    }}
                  >
                    <Icon size={14} /> {e.label}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Pending Tasks */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <AnimatePresence>
              {pendingTasks.map((task, idx) => {
                const system = systemMap[task.systemId];
                const effortStyle = EFFORT_STYLES[task.effort] || EFFORT_STYLES.medium;
                const isCompleting = completingId === task._id;

                return (
                  <motion.div
                    key={task._id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: isCompleting ? 0 : 1, y: 0, scale: isCompleting ? 0.95 : 1 }}
                    exit={{ opacity: 0, x: -100, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    style={{
                      padding: '18px 20px', borderRadius: 20,
                      background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(255,255,255,0.6)',
                      boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                      display: 'flex', flexDirection: 'column', gap: 12
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                      {/* System Color Dot */}
                      <div style={{
                        width: 8, height: 8, borderRadius: '50%', marginTop: 7, flexShrink: 0,
                        background: system?.color || '#6b9e1f',
                        boxShadow: `0 0 8px ${system?.color || '#6b9e1f'}40`
                      }} />

                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: system?.color || '#6b9e1f', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {system?.name || 'System'}
                          </span>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6,
                            background: effortStyle.bg, color: effortStyle.color
                          }}>
                            {getEffortEmoji(task.effort)} {effortStyle.label}
                          </span>
                        </div>
                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', margin: 0, lineHeight: 1.4 }}>
                          {task.title}
                        </h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                          <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={12} /> {task.estimatedMinutes || 30}m
                          </span>
                          <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>
                            {getCategoryLabel(task.category)}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleAddToFocus(task)}
                          title="Send to Focus Mode"
                          style={{
                            width: 40, height: 40, borderRadius: 12,
                            background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(200,210,190,0.4)',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.2s'
                          }}
                        >
                          <Target size={16} color="#4b7a32" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleSkip(task._id)}
                          title="Skip"
                          style={{
                            width: 40, height: 40, borderRadius: 12,
                            background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(200,210,190,0.4)',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.2s'
                          }}
                        >
                          <SkipForward size={16} color="#94a3b8" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleComplete(task._id)}
                          title="Complete"
                          style={{
                            width: 40, height: 40, borderRadius: 12,
                            background: '#4aa02c', border: 'none', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 4px 12px rgba(74,160,44,0.3)', transition: 'all 0.2s'
                          }}
                        >
                          <Check size={18} color="#fff" strokeWidth={3} />
                        </motion.button>
                      </div>
                    </div>

                    {/* Note Toggle */}
                    {noteTaskId === task._id ? (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          value={noteText}
                          onChange={e => setNoteText(e.target.value)}
                          placeholder="Quick note..."
                          autoFocus
                          style={{
                            flex: 1, padding: '8px 14px', borderRadius: 10,
                            border: '1px solid rgba(200,210,190,0.4)', outline: 'none',
                            fontSize: 13, fontWeight: 500, color: '#1e293b',
                            background: 'rgba(255,255,255,0.6)'
                          }}
                          onKeyDown={e => e.key === 'Enter' && handleComplete(task._id)}
                        />
                        <button
                          onClick={() => { setNoteTaskId(null); setNoteText(''); }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4, fontSize: 12 }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setNoteTaskId(task._id)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          fontSize: 12, fontWeight: 500, color: '#94a3b8',
                          display: 'flex', alignItems: 'center', gap: 4, padding: 0
                        }}
                      >
                        <MessageSquare size={12} /> Add note
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {pendingTasks.length === 0 && tasks.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  padding: '40px 24px', borderRadius: 24, textAlign: 'center',
                  background: 'linear-gradient(135deg, rgba(197,223,139,0.3), rgba(164,204,73,0.2))',
                  border: '1px solid rgba(197,223,139,0.4)'
                }}
              >
                <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
                <h3 style={{ fontSize: 22, fontWeight: 800, color: '#3d5a0f', margin: '0 0 8px' }}>
                  Mission Complete!
                </h3>
                <p style={{ fontSize: 14, color: '#5c8a1a', fontWeight: 500 }}>
                  You've conquered all {tasks.length} tasks today. Rest, reflect, and recharge.
                </p>
              </motion.div>
            )}

            {tasks.length === 0 && (
              <div style={{
                padding: '40px 24px', borderRadius: 24, textAlign: 'center',
                background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.5)'
              }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🌱</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', margin: '0 0 8px' }}>
                  No tasks generated yet
                </h3>
                <p style={{ fontSize: 14, color: '#64748b', fontWeight: 500 }}>
                  Make sure your action systems have task templates.
                </p>
              </div>
            )}
          </div>

          {/* Completed Section */}
          {completedTasks.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                Completed ({completedTasks.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {completedTasks.map(task => {
                  const system = systemMap[task.systemId];
                  return (
                    <div key={task._id} style={{
                      padding: '12px 16px', borderRadius: 14,
                      background: 'rgba(255,255,255,0.35)', backdropFilter: 'blur(10px)',
                      display: 'flex', alignItems: 'center', gap: 10, opacity: 0.7
                    }}>
                      <div style={{
                        width: 24, height: 24, borderRadius: 8, background: '#4aa02c20',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <Check size={14} color="#4aa02c" strokeWidth={3} />
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#64748b', textDecoration: 'line-through', flex: 1 }}>
                        {task.title}
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: system?.color || '#6b9e1f' }}>
                        {system?.name || ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Skipped Section */}
          {skippedTasks.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                Skipped ({skippedTasks.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {skippedTasks.map(task => (
                  <div key={task._id} style={{
                    padding: '10px 16px', borderRadius: 12,
                    background: 'rgba(255,255,255,0.25)',
                    display: 'flex', alignItems: 'center', gap: 10, opacity: 0.5
                  }}>
                    <SkipForward size={14} color="#94a3b8" />
                    <span style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8', flex: 1 }}>
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Progress Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 24 }}>
          {/* Momentum Ring */}
          <div style={{
            padding: 24, borderRadius: 24,
            background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.5)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
            textAlign: 'center'
          }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16, marginTop: 0 }}>
              Today's Progress
            </h4>
            <ProgressRing percent={completionPercent} size={140} />
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 16 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>{completedTasks.length}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>Done</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>{pendingTasks.length}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>Left</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>{skippedTasks.length}</div>
                <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>Skip</div>
              </div>
            </div>
          </div>

          {/* Momentum Score */}
          <div style={{
            padding: 20, borderRadius: 20,
            background: 'linear-gradient(135deg, #3d5a0f, #6b9e1f)',
            boxShadow: '0 8px 24px rgba(61,90,15,0.2)', color: '#fff'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 700, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Momentum</span>
              <span style={{ fontSize: 28, fontWeight: 900 }}>{momentum.overallScore}</span>
            </div>
            <div style={{ height: 6, background: 'rgba(255,255,255,0.2)', borderRadius: 3 }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${momentum.overallScore}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                style={{ height: '100%', background: '#fff', borderRadius: 3 }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 11, fontWeight: 600, opacity: 0.7 }}>
              <span>{momentum.completionRate}% completion</span>
              <span>{momentum.trend === 'rising' ? '↑ Rising' : momentum.trend === 'steady' ? '→ Steady' : '↓ Declining'}</span>
            </div>
          </div>

          {/* System Pulse */}
          <div style={{
            padding: 20, borderRadius: 20,
            background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.5)'
          }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, marginTop: 0 }}>
              System Weights
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {systems.filter(s => s.isActive).map(system => (
                <div key={system._id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: system.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#1e293b', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {system.name}
                  </span>
                  <div style={{ width: 80, height: 6, background: 'rgba(200,210,190,0.3)', borderRadius: 3, flexShrink: 0 }}>
                    <div style={{
                      width: `${system.weight}%`, height: '100%',
                      background: system.color, borderRadius: 3, transition: 'width 0.6s ease'
                    }} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', minWidth: 28, textAlign: 'right' }}>
                    {system.weight}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProgressRing({ percent, size = 140 }) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;

  return (
    <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(200,210,190,0.25)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="#4aa02c" strokeWidth={stroke}
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          strokeLinecap="round"
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center'
      }}>
        <span style={{ fontSize: 36, fontWeight: 900, color: '#1e293b', letterSpacing: '-0.02em' }}>{percent}%</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8' }}>Complete</span>
      </div>
    </div>
  );
}
