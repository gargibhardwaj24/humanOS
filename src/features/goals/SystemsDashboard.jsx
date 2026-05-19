import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Pause, Play, ChevronDown, ChevronUp, TrendingUp, Flame, Award, Plus, X, Check, RotateCcw } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { getToken } from '../../utils/authToken';
import { getSystemHealthColor, rebalanceWeights } from '../../utils/adaptiveEngine';

import { API_BASE } from '../../config';
const API = API_BASE;

export default function SystemsDashboard({ intent, systems, onSystemsUpdated }) {
  const [expandedId, setExpandedId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [rebalancing, setRebalancing] = useState(false);

  const totalWeight = useMemo(() => systems.filter(s => s.isActive).reduce((sum, s) => sum + s.weight, 0), [systems]);

  const handleWeightChange = async (systemId, newWeight) => {
    try {
      const token = getToken();
      const res = await apiFetch(`${API}/intents/${intent._id}/systems/${systemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ weight: Number(newWeight) })
      });
      if (res.ok) {
        const updated = await res.json();
        onSystemsUpdated(systems.map(s => s._id === systemId ? updated : s));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleActive = async (systemId, isActive) => {
    try {
      const token = getToken();
      const res = await apiFetch(`${API}/intents/${intent._id}/systems/${systemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !isActive })
      });
      if (res.ok) {
        const updated = await res.json();
        onSystemsUpdated(systems.map(s => s._id === systemId ? updated : s));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSystem = async () => {
    if (!newName.trim()) return;
    try {
      const token = getToken();
      const res = await apiFetch(`${API}/intents/${intent._id}/systems`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: newName.trim(),
          weight: 15,
          color: SYSTEM_COLORS[systems.length % SYSTEM_COLORS.length]
        })
      });
      if (res.ok) {
        const added = await res.json();
        onSystemsUpdated([...systems, added]);
        setNewName('');
        setAdding(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAutoRebalance = async () => {
    setRebalancing(true);
    try {
      const token = getToken();
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

      const behaviorRes = await apiFetch(`${API}/tasks/behavior/summary?intentId=${intent._id}&days=14`, { headers });
      const behaviorData = await behaviorRes.json();

      const rebalanced = rebalanceWeights(systems, []);

      const promises = rebalanced.map(s =>
        apiFetch(`${API}/intents/${intent._id}/systems/${s._id}`, {
          method: 'PATCH', headers,
          body: JSON.stringify({ weight: s.weight })
        }).then(r => r.json())
      );

      const updated = await Promise.all(promises);
      onSystemsUpdated(updated);
    } catch (err) {
      console.error(err);
    }
    setTimeout(() => setRebalancing(false), 500);
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: 'var(--text-heading)', letterSpacing: '-0.02em', margin: '0 0 6px' }}>
          Action <span style={{ color: 'var(--accent)', fontStyle: 'italic', fontFamily: 'Georgia, serif' }}>Systems</span>
        </h1>
        <p style={{ fontSize: 15, color: 'var(--text-secondary)', fontWeight: 500, margin: 0 }}>
          {intent.title} • {systems.filter(s => s.isActive).length} active systems
        </p>
      </div>

      {/* Weight Distribution Bar */}
      <div style={{
        padding: 20, borderRadius: 20,
        background: 'var(--bg-card)', backdropFilter: 'blur(20px)',
        border: '1px solid var(--border-card)', marginBottom: 20,
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
            Weight Distribution
          </h4>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAutoRebalance}
            disabled={rebalancing}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 10,
              background: rebalancing ? 'var(--accent-bg)' : 'var(--bg-glass)',
              border: '1px solid var(--border-glass)',
              cursor: 'pointer', fontSize: 12, fontWeight: 700,
              color: rebalancing ? 'var(--accent-light)' : 'var(--accent)', transition: 'all 0.3s'
            }}
          >
            <RotateCcw size={13} style={{ animation: rebalancing ? 'spin 1s linear infinite' : 'none' }} />
            {rebalancing ? 'Rebalancing...' : 'Auto-Rebalance'}
          </motion.button>
        </div>

        {/* Visual Bar */}
        <div style={{ display: 'flex', height: 16, borderRadius: 10, overflow: 'hidden', gap: 2, marginBottom: 12 }}>
          {systems.filter(s => s.isActive).map(system => (
            <motion.div
              key={system._id}
              initial={{ width: 0 }}
              animate={{ width: `${totalWeight > 0 ? (system.weight / totalWeight) * 100 : 0}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{
                height: '100%', background: system.color, borderRadius: 4,
                minWidth: system.weight > 0 ? 8 : 0
              }}
              title={`${system.name}: ${system.weight}%`}
            />
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {systems.filter(s => s.isActive).map(system => (
            <div key={system._id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: system.color }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{system.name}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>{system.weight}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* System Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {systems.map((system, idx) => {
          const isExpanded = expandedId === system._id;
          const health = system.metrics?.avgCompletionRate >= 0.7 ? 'thriving' :
                         system.metrics?.avgCompletionRate >= 0.4 ? 'steady' :
                         (system.metrics?.totalCompleted || 0) > 0 ? 'needs-attention' : 'dormant';
          const healthColor = getSystemHealthColor(health);

          return (
            <motion.div
              key={system._id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              style={{
                borderRadius: 22,
                background: system.isActive ? 'var(--bg-card-solid)' : 'var(--bg-card)',
                backdropFilter: 'blur(20px)',
                border: `1px solid ${system.isActive ? system.color + '40' : 'var(--border-card)'}`,
                boxShadow: 'var(--shadow-sm)',
                overflow: 'hidden', opacity: system.isActive ? 1 : 0.6,
                transition: 'opacity 0.3s'
              }}
            >
              {/* Card Header */}
              <div
                style={{
                  padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer'
                }}
                onClick={() => setExpandedId(isExpanded ? null : system._id)}
              >
                <div style={{
                  width: 42, height: 42, borderRadius: 12, background: `${system.color}25`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <Target size={20} color={system.color} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{system.name}</span>
                    <span style={{
                      fontSize: 9, fontWeight: 800, padding: '3px 8px', borderRadius: 6,
                      background: healthColor + '20', color: healthColor, textTransform: 'uppercase', letterSpacing: '0.05em'
                    }}>
                      {health}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <TrendingUp size={12} /> {system.weight}% weight
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>
                      {system.metrics?.totalCompleted || 0} done
                    </span>
                    {(system.metrics?.currentStreak || 0) > 0 && (
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#e65100', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Flame size={12} /> {system.metrics.currentStreak} streak
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={e => { e.stopPropagation(); handleToggleActive(system._id, system.isActive); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    padding: '6px 14px', borderRadius: 10,
                    background: system.isActive ? 'var(--accent-bg)' : 'rgba(224,116,96,0.15)',
                    border: 'none', cursor: 'pointer',
                    fontSize: 11, fontWeight: 700,
                    color: system.isActive ? 'var(--accent)' : '#e07460',
                    transition: 'all 0.3s'
                  }}
                >
                  {system.isActive ? <><Play size={12} /> Active</> : <><Pause size={12} /> Paused</>}
                </button>

                <div style={{ transition: 'transform 0.3s', transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)' }}>
                  <ChevronDown size={18} color="var(--text-muted)" />
                </div>
              </div>

              {/* Expanded Content */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{ padding: '0 20px 20px', borderTop: '1px solid var(--border-glass)' }}>
                      {/* Weight Slider */}
                      <div style={{ padding: '16px 0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Priority Weight</span>
                          <span style={{ fontSize: 18, fontWeight: 800, color: system.color }}>{system.weight}%</span>
                        </div>
                        <input
                          type="range" min="5" max="60" value={system.weight}
                          onChange={e => handleWeightChange(system._id, e.target.value)}
                          style={{ width: '100%', accentColor: system.color, height: 6 }}
                        />
                      </div>

                      {/* Metrics */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 16 }}>
                        {[
                          { label: 'Completed', value: system.metrics?.totalCompleted || 0, icon: Check },
                          { label: 'Skipped', value: system.metrics?.totalSkipped || 0, icon: X },
                          { label: 'Streak', value: system.metrics?.currentStreak || 0, icon: Flame },
                          { label: 'Best', value: system.metrics?.longestStreak || 0, icon: Award }
                        ].map(m => {
                          const MIcon = m.icon;
                          return (
                            <div key={m.label} style={{
                              padding: '12px 10px', borderRadius: 14, textAlign: 'center',
                              background: 'var(--bg-card)', border: '1px solid var(--border-glass)'
                            }}>
                              <MIcon size={14} color="var(--text-muted)" style={{ marginBottom: 4 }} />
                              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>{m.value}</div>
                              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)' }}>{m.label}</div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Task Templates */}
                      {system.taskTemplates && system.taskTemplates.length > 0 && (
                        <div>
                          <h5 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                            Task Pool ({system.taskTemplates.length})
                          </h5>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {system.taskTemplates.slice(0, 5).map((t, i) => (
                              <div key={i} style={{
                                padding: '8px 12px', borderRadius: 10,
                                background: 'var(--bg-glass)', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)',
                                display: 'flex', alignItems: 'center', gap: 8
                              }}>
                                <span style={{
                                  fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
                                  background: t.effort === 'deep' ? 'rgba(198,40,40,0.15)' : t.effort === 'medium' ? 'rgba(230,81,0,0.15)' : 'rgba(46,125,50,0.15)',
                                  color: t.effort === 'deep' ? '#ef5350' : t.effort === 'medium' ? '#ff9800' : '#66bb6a'
                                }}>
                                  {t.effort}
                                </span>
                                <span style={{ flex: 1 }}>{t.title}</span>
                                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.estimatedMinutes}m</span>
                              </div>
                            ))}
                            {system.taskTemplates.length > 5 && (
                              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, paddingLeft: 12 }}>
                                +{system.taskTemplates.length - 5} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Add System */}
      {adding ? (
        <div style={{
          marginTop: 12, padding: '14px 18px', borderRadius: 18,
          background: 'var(--bg-card)', backdropFilter: 'blur(20px)',
          border: '1px dashed var(--border-card)',
          display: 'flex', alignItems: 'center', gap: 10
        }}>
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="System name..."
            autoFocus
            style={{
              flex: 1, padding: '8px 14px', borderRadius: 10,
              border: '1px solid var(--border-glass)', outline: 'none',
              fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', background: 'var(--bg-glass)'
            }}
            onKeyDown={e => e.key === 'Enter' && handleAddSystem()}
          />
          <button onClick={handleAddSystem} style={{
            width: 36, height: 36, borderRadius: 10, background: 'var(--accent)', border: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
          }}>
            <Check size={16} color="var(--bg-page)" />
          </button>
          <button onClick={() => { setAdding(false); setNewName(''); }} style={{
            width: 36, height: 36, borderRadius: 10, background: 'var(--bg-glass)',
            border: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'pointer'
          }}>
            <X size={16} color="var(--text-muted)" />
          </button>
        </div>
      ) : (
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setAdding(true)}
          style={{
            width: '100%', marginTop: 12, padding: '14px', borderRadius: 18,
            background: 'var(--bg-glass)', border: '1px dashed var(--border-card)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 8, fontSize: 14, fontWeight: 600, color: 'var(--accent-light)', transition: 'all 0.3s'
          }}
        >
          <Plus size={16} /> Add System
        </motion.button>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

const SYSTEM_COLORS = ['#4aa02c', '#2d7a4f', '#5c8a1a', '#7ab648', '#a4cc49', '#e07460', '#5c6bc0', '#ab47bc', '#e67e22', '#3498db'];
