import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, SkipForward, Clock, Flame, Zap, Leaf, ChevronDown, MessageSquare, Sun, Moon, CloudSun, Battery, BatteryMedium, BatteryFull, Target } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { getToken } from '../../utils/authToken';
import { getEffortEmoji, getCategoryLabel, calculateMomentum } from '../../utils/adaptiveEngine';
// import MathLoader from '../../components/MathLoader';
import SkeletonLoader from '../../components/SkeletonLoader';
import { useToast } from '../../context/ToastContext';

import { API_BASE } from '../../config';
const API = API_BASE;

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
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [energy, setEnergy] = useState(null);
  const [completingId, setCompletingId] = useState(null);
  const [noteTaskId, setNoteTaskId] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [recentHistory, setRecentHistory] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showEnergyModal, setShowEnergyModal] = useState(false);
  const [awaitingGenerate, setAwaitingGenerate] = useState(false);

  // Energy is asked once per calendar day. We key local storage by date so a
  // page refresh doesn't re-prompt, but a new day always asks again.
  const energyStorageKey = `humanos:energy:${new Date().toDateString()}`;

  const systemMap = useMemo(() => {
    const map = {};
    systems.forEach(s => { map[s._id] = s; });
    return map;
  }, [systems]);

  const fetchTodayTasks = async (headers) => {
    const res = await apiFetch(`${API}/tasks/today?intentId=${intent._id}`, { headers });
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  };

  const fetchHistory = async (headers) => {
    const histRes = await apiFetch(`${API}/tasks/history?days=7&intentId=${intent._id}`, { headers });
    const histData = await histRes.json();
    setRecentHistory(Array.isArray(histData) ? histData : []);
  };

  const generateTasks = async (headers, energyValue) => {
    await apiFetch(`${API}/tasks/generate`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ energy: energyValue || null })
    });
  };

  // Resolve today's energy: prefer an explicit pick saved locally, otherwise
  // derive it from today's logged mood. Returns null if neither exists yet.
  const resolveEnergy = async (headers) => {
    const stored = localStorage.getItem(energyStorageKey);
    if (stored) { setEnergy(stored); return stored; }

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
        let calculatedEnergy = 'medium';
        if (['awful', 'bad'].includes(todayEntry.moodId)) calculatedEnergy = 'low';
        if (['good', 'great'].includes(todayEntry.moodId)) calculatedEnergy = 'high';
        setEnergy(calculatedEnergy);
        return calculatedEnergy;
      }
    }
    return null;
  };

  const fetchTasksAndEnergy = async () => {
    if (!intent?._id) return;
    try {
      const token = getToken();
      const headers = { Authorization: `Bearer ${token}` };

      const resolvedEnergy = await resolveEnergy(headers);
      await fetchHistory(headers);

      let todayTasks = await fetchTodayTasks(headers);

      if (todayTasks.length === 0) {
        // No tasks yet → we need to generate. But energy must be known first so
        // the AI can tailor effort. If it isn't logged, block and ask urgently.
        if (!resolvedEnergy) {
          setAwaitingGenerate(true);
          setShowEnergyModal(true);
          setLoading(false);
          return;
        }
        await generateTasks(headers, resolvedEnergy);
        todayTasks = await fetchTodayTasks(headers);
      }

      setTasks(todayTasks);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Record an energy pick (persist + state). When `triggerGenerate` is set, this
  // is the answer to the urgent prompt — run the blocked generation with it.
  const selectEnergy = async (value, { triggerGenerate = false } = {}) => {
    setEnergy(value);
    localStorage.setItem(energyStorageKey, value);
    setShowEnergyModal(false);

    if (triggerGenerate && awaitingGenerate) {
      setAwaitingGenerate(false);
      setLoading(true);
      try {
        const token = getToken();
        const headers = { Authorization: `Bearer ${token}` };
        await generateTasks(headers, value);
        const todayTasks = await fetchTodayTasks(headers);
        setTasks(todayTasks);
        await fetchHistory(headers);
      } catch (err) {
        console.error('Failed to generate tasks:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchTasksAndEnergy();
  }, [intent?._id]);

  const handleComplete = async (taskId) => {
    setCompletingId(taskId);
    try {
      const token = getToken();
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
      const token = getToken();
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
      const token = getToken();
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
    
    toast.success(`"${task.title}" added to Focus mode tasks!`);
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
      <div>
        {/* Hero Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Sun size={20} color="var(--accent)" />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Loading...
            </span>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: 'var(--text-heading)', letterSpacing: '-0.02em', margin: 0, lineHeight: 1.2 }}>
            Today's <span style={{ color: 'var(--accent)', fontStyle: 'italic', fontFamily: 'Georgia, serif' }}>Mission</span>
          </h1>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ height: 16, width: '250px', borderRadius: 4, background: 'var(--border-card)', marginTop: 8 }}
          />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          {/* Left Column - Tasks */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Energy Check-in Skeleton */}
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                height: 58,
                borderRadius: 18,
                background: 'var(--bg-glass-strong)',
                border: '1px solid var(--border-glass)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 20px',
                gap: 12
              }}
            >
              <div style={{ height: 14, width: '100px', borderRadius: 4, background: 'var(--border-card)', flexShrink: 0 }} />
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ height: 32, width: 60, borderRadius: 12, background: 'var(--border-card)' }} />
                <div style={{ height: 32, width: 60, borderRadius: 12, background: 'var(--border-card)' }} />
                <div style={{ height: 32, width: 60, borderRadius: 12, background: 'var(--border-card)' }} />
              </div>
            </motion.div>
            
            <SkeletonLoader count={3} />
          </div>

          {/* Right Column - Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Progress Card Skeleton */}
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                padding: 24, borderRadius: 24,
                background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
                border: '1px solid var(--border-glass)', boxShadow: 'var(--shadow-sm)',
                textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16
              }}
            >
              <div style={{ height: 13, width: '110px', borderRadius: 4, background: 'var(--border-card)' }} />
              <div style={{ width: 140, height: 140, borderRadius: '50%', border: '10px solid var(--border-card)', boxSizing: 'border-box' }} />
              <div style={{ display: 'flex', justifyContent: 'center', gap: 20, width: '100%' }}>
                {[1, 2, 3].map(i => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <div style={{ height: 18, width: 24, borderRadius: 4, background: 'var(--border-card)' }} />
                    <div style={{ height: 10, width: 32, borderRadius: 3, background: 'var(--border-card)' }} />
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Momentum Card Skeleton */}
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                padding: 20, borderRadius: 20,
                background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
                border: '1px solid var(--border-glass)', boxShadow: 'var(--shadow-sm)',
                display: 'flex', flexDirection: 'column', gap: 12
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ height: 13, width: '70px', borderRadius: 4, background: 'var(--border-card)' }} />
                <div style={{ height: 28, width: 40, borderRadius: 6, background: 'var(--border-card)' }} />
              </div>
              <div style={{ height: 6, width: '100%', borderRadius: 3, background: 'var(--border-card)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ height: 11, width: '90px', borderRadius: 4, background: 'var(--border-card)' }} />
                <div style={{ height: 11, width: '50px', borderRadius: 4, background: 'var(--border-card)' }} />
              </div>
            </motion.div>

            {/* System Weights Skeleton */}
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                padding: 20, borderRadius: 20,
                background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
                border: '1px solid var(--border-glass)', boxShadow: 'var(--shadow-sm)',
                display: 'flex', flexDirection: 'column', gap: 14
              }}
            >
              <div style={{ height: 13, width: '100px', borderRadius: 4, background: 'var(--border-card)' }} />
              {[1, 2, 3].map(i => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--border-card)' }} />
                  <div style={{ height: 11, width: '60px', borderRadius: 4, background: 'var(--border-card)', flex: 1 }} />
                  <div style={{ width: 80, height: 6, borderRadius: 3, background: 'var(--border-card)' }} />
                  <div style={{ height: 11, width: '24px', borderRadius: 4, background: 'var(--border-card)' }} />
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <TimeIcon size={20} color="var(--accent)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {todayStr}
          </span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 800, color: 'var(--text-heading)', letterSpacing: '-0.02em', margin: 0, lineHeight: 1.2 }}>
          Today's <span style={{ color: 'var(--accent)', fontStyle: 'italic', fontFamily: 'Georgia, serif' }}>Mission</span>
        </h1>
        <p style={{ fontSize: 15, color: 'var(--text-secondary)', fontWeight: 500, marginTop: 6 }}>
          {intent?.title} • {pendingTasks.length} task{pendingTasks.length !== 1 ? 's' : ''} remaining{totalMinutes > 0 ? ` • ~${totalMinutes} min` : ''}
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        {/* Left Column - Tasks */}
        <div>
          {/* Energy Check-in */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4 p-4 sm:px-5 rounded-[18px] border"
            style={{
              background: 'var(--bg-glass-strong)', backdropFilter: 'blur(20px)',
              borderColor: 'var(--border-glass)',
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              {energy ? "Today's Energy" : "How's your energy?"}
            </span>
            <div className="flex flex-wrap gap-2">
              {ENERGY_OPTIONS.map(e => {
                const Icon = e.icon;
                const isActive = energy === e.id;
                return (
                  <button
                    key={e.id}
                    onClick={() => selectEnergy(e.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '8px 14px', borderRadius: 12,
                      background: isActive ? `${e.color}20` : 'var(--bg-glass)',
                      border: `1px solid ${isActive ? e.color : 'var(--border-glass)'}`,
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
                      background: 'var(--bg-card)', backdropFilter: 'blur(20px)',
                      border: '1px solid var(--border-card)',
                      boxShadow: 'var(--shadow-sm)',
                      display: 'flex', flexDirection: 'column', gap: 12
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                      {/* System Color Dot */}
                      <div style={{
                        width: 8, height: 8, borderRadius: '50%', marginTop: 7, flexShrink: 0,
                        background: system?.color || 'var(--accent)',
                        boxShadow: `0 0 8px ${system?.color || 'var(--accent)'}40`
                      }} />

                      <div 
                        style={{ flex: 1, cursor: 'pointer' }}
                        onClick={() => setSelectedTask(task)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: system?.color || 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {system?.name || 'System'}
                          </span>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6,
                            background: effortStyle.bg, color: effortStyle.color
                          }}>
                            {getEffortEmoji(task.effort)} {effortStyle.label}
                          </span>
                        </div>
                        <h3 className="hover:text-[color:var(--accent)] transition-colors" style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: 0, lineHeight: 1.4 }}>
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
                            background: 'var(--bg-glass)', border: '1px solid var(--border-glass)',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.2s'
                          }}
                        >
                          <Target size={16} color="var(--accent)" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleSkip(task._id)}
                          title="Skip"
                          style={{
                            width: 40, height: 40, borderRadius: 12,
                            background: 'var(--bg-glass)', border: '1px solid var(--border-glass)',
                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.2s'
                          }}
                        >
                          <SkipForward size={16} color="var(--text-muted)" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleComplete(task._id)}
                          title="Complete"
                          style={{
                            width: 40, height: 40, borderRadius: 12,
                            background: 'var(--accent)', border: 'none', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: 'var(--shadow-md)', transition: 'all 0.2s'
                          }}
                        >
                          <Check size={18} color="var(--bg-page)" strokeWidth={3} />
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
                            border: '1px solid var(--border-glass)', outline: 'none',
                            fontSize: 13, fontWeight: 500, color: 'var(--text-primary)',
                            background: 'var(--bg-glass)'
                          }}
                          onKeyDown={e => e.key === 'Enter' && handleComplete(task._id)}
                        />
                        <button
                          onClick={() => { setNoteTaskId(null); setNoteText(''); }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, fontSize: 12 }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setNoteTaskId(task._id)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          fontSize: 12, fontWeight: 500, color: 'var(--text-muted)',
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
                  background: 'var(--bg-glass-strong)',
                  border: '1px solid var(--border-glass)'
                }}
              >
                <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
                <h3 style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)', margin: '0 0 8px' }}>
                  Mission Complete!
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 }}>
                  You've conquered all {tasks.length} tasks today. Rest, reflect, and recharge.
                </p>
              </motion.div>
            )}

            {tasks.length === 0 && (
              <div style={{
                padding: '40px 24px', borderRadius: 24, textAlign: 'center',
                background: 'var(--bg-glass)', border: '1px solid var(--border-glass)'
              }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🌱</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 8px' }}>
                  No tasks generated yet
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Make sure your action systems have task templates.
                </p>
              </div>
            )}
          </div>

          {/* Completed Section */}
          {completedTasks.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                Completed ({completedTasks.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {completedTasks.map(task => {
                  const system = systemMap[task.systemId];
                  return (
                    <div key={task._id} style={{
                      padding: '12px 16px', borderRadius: 14,
                      background: 'var(--bg-glass)', backdropFilter: 'blur(10px)',
                      display: 'flex', alignItems: 'center', gap: 10, opacity: 0.7
                    }}>
                      <div style={{
                        width: 24, height: 24, borderRadius: 8, background: 'var(--accent-bg)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <Check size={14} color="#4aa02c" strokeWidth={3} />
                      </div>
                      <span 
                        style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', textDecoration: 'line-through', flex: 1, cursor: 'pointer' }}
                        onClick={() => setSelectedTask(task)}
                      >
                        {task.title}
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: system?.color || 'var(--accent)' }}>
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
              <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                Skipped ({skippedTasks.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {skippedTasks.map(task => (
                  <div key={task._id} style={{
                    padding: '10px 16px', borderRadius: 12,
                    background: 'var(--bg-glass)',
                    display: 'flex', alignItems: 'center', gap: 10, opacity: 0.5
                  }}>
                    <SkipForward size={14} color="var(--text-muted)" />
                     <span 
                       style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', flex: 1, cursor: 'pointer' }}
                       onClick={() => setSelectedTask(task)}
                     >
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
            background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
            border: '1px solid var(--border-glass)', boxShadow: 'var(--shadow-sm)',
            textAlign: 'center'
          }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16, marginTop: 0 }}>
              Today's Progress
            </h4>
            <ProgressRing percent={completionPercent} size={140} />
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 16 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{completedTasks.length}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Done</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{pendingTasks.length}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Left</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{skippedTasks.length}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>Skip</div>
              </div>
            </div>
          </div>

          {/* Momentum Score */}
          <div style={{
            padding: 20, borderRadius: 20,
            background: 'var(--cta-gradient)',
            boxShadow: 'var(--shadow-md)', color: 'var(--bg-page)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 700, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Momentum</span>
              <span style={{ fontSize: 28, fontWeight: 900 }}>{momentum.overallScore}</span>
            </div>
            <div style={{ height: 6, background: 'var(--bg-glass)', borderRadius: 3 }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${momentum.overallScore}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                style={{ height: '100%', background: 'var(--bg-page)', borderRadius: 3 }}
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
            background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
            border: '1px solid var(--border-glass)'
          }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12, marginTop: 0 }}>
              System Weights
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {systems.filter(s => s.isActive).map(system => (
                <div key={system._id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: system.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {system.name}
                  </span>
                  <div style={{ width: 80, height: 6, background: 'var(--bg-glass)', borderRadius: 3, flexShrink: 0 }}>
                    <div style={{
                      width: `${system.weight}%`, height: '100%',
                      background: system.color, borderRadius: 3, transition: 'width 0.6s ease'
                    }} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', minWidth: 28, textAlign: 'right' }}>
                    {system.weight}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Urgent Energy Check-in — blocks task generation until answered */}
      <AnimatePresence>
        {showEnergyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 400,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(10px)',
              padding: 20
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 24, stiffness: 340 }}
              style={{
                width: '100%',
                maxWidth: 440,
                background: 'var(--bg-card-solid)',
                borderRadius: 28,
                padding: 36,
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid var(--border-card)',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: 42, marginBottom: 12 }}>⚡</div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-heading)', margin: '0 0 8px 0' }}>
                How's your energy?
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500, margin: '0 0 24px 0', lineHeight: 1.5 }}>
                We tailor today's tasks to how you're feeling. Pick a level to generate your mission.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                {ENERGY_OPTIONS.map(e => {
                  const Icon = e.icon;
                  return (
                    <motion.button
                      key={e.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => selectEnergy(e.id, { triggerGenerate: true })}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                        padding: '18px 24px', borderRadius: 18,
                        background: `${e.color}15`,
                        border: `1.5px solid ${e.color}`,
                        cursor: 'pointer', fontSize: 14, fontWeight: 700,
                        color: e.color, minWidth: 96,
                        transition: 'all 0.2s'
                      }}
                    >
                      <Icon size={28} /> {e.label}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 300,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(8px)',
              padding: 20
            }}
            onClick={() => setSelectedTask(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              style={{
                width: '100%',
                maxWidth: 480,
                background: 'var(--bg-card-solid)',
                borderRadius: 28,
                padding: 32,
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid var(--border-card)',
                position: 'relative'
              }}
              onClick={e => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedTask(null)}
                style={{
                  position: 'absolute',
                  top: 20,
                  right: 20,
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'var(--bg-glass)',
                  border: '1px solid var(--border-glass)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  fontSize: 16,
                  fontWeight: 'bold',
                  transition: 'all 0.2s',
                  lineHeight: 1
                }}
                className="hover:text-red-500"
              >
                ✕
              </button>

              {/* System Badge */}
              {(() => {
                const system = systemMap[selectedTask.systemId];
                return (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: system?.color || 'var(--accent)',
                      boxShadow: `0 0 8px ${system?.color || 'var(--accent)'}40`
                    }} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: system?.color || 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {system?.name || 'System'}
                    </span>
                  </div>
                );
              })()}

              {/* Task Title */}
              <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-heading)', margin: '0 0 16px 0', lineHeight: 1.3 }}>
                {selectedTask.title}
              </h2>

              {/* Task Badges */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 8,
                  background: (EFFORT_STYLES[selectedTask.effort] || EFFORT_STYLES.medium).bg,
                  color: (EFFORT_STYLES[selectedTask.effort] || EFFORT_STYLES.medium).color
                }}>
                  {getEffortEmoji(selectedTask.effort)} {(EFFORT_STYLES[selectedTask.effort] || EFFORT_STYLES.medium).label}
                </span>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 8,
                  background: 'var(--bg-glass)', color: 'var(--text-secondary)',
                  border: '1px solid var(--border-glass)',
                  display: 'flex', alignItems: 'center', gap: 4
                }}>
                  <Clock size={12} /> {selectedTask.estimatedMinutes || 30} mins
                </span>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 8,
                  background: 'var(--bg-glass)', color: 'var(--text-secondary)',
                  border: '1px solid var(--border-glass)'
                }}>
                  {getCategoryLabel(selectedTask.category)}
                </span>
              </div>

              {/* Task Description */}
              <div style={{ textAlign: 'left', marginBottom: 8 }}>
                <h4 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 8px 0' }}>
                  Mission Details
                </h4>
                <p style={{ fontSize: 15, color: 'var(--text-secondary)', fontWeight: 500, lineHeight: 1.6, margin: 0 }}>
                  {selectedTask.description || `Focused action session to make progressive steps in the ${systemMap[selectedTask.systemId]?.name || 'active'} system.`}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border-glass)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="var(--accent)" strokeWidth={stroke}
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
        <span style={{ fontSize: 36, fontWeight: 900, color: 'var(--text-heading)', letterSpacing: '-0.02em' }}>{percent}%</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>Complete</span>
      </div>
    </div>
  );
}
