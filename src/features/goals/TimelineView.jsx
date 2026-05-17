import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, TrendingUp, Calendar, Award, ChevronDown, Flame, Target } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { getToken } from '../../utils/authToken';
import MathLoader from '../../components/MathLoader';

import { API_BASE } from '../../config';
const API = API_BASE;

export default function TimelineView({ intent, systems }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!intent?._id) return;
      try {
        const token = getToken();
        const res = await apiFetch(`${API}/tasks/history?days=90&intentId=${intent._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setHistory(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [intent?._id]);

  const systemMap = useMemo(() => {
    const map = {};
    systems.forEach(s => { map[s._id] = s; });
    return map;
  }, [systems]);

  const weeklyCheckpoints = useMemo(() => {
    if (history.length === 0) return [];

    const weeks = {};
    history.forEach(task => {
      const d = new Date(task.scheduledDate);
      const weekStart = new Date(d);
      const day = weekStart.getDay();
      const diff = day === 0 ? 6 : day - 1;
      weekStart.setDate(weekStart.getDate() - diff);
      weekStart.setHours(0, 0, 0, 0);
      const key = weekStart.toISOString().slice(0, 10);

      if (!weeks[key]) {
        weeks[key] = { weekStart: new Date(weekStart), tasks: [], completed: 0, skipped: 0, total: 0, systems: {} };
      }
      weeks[key].tasks.push(task);
      weeks[key].total++;
      if (task.status === 'completed') weeks[key].completed++;
      if (task.status === 'skipped') weeks[key].skipped++;

      const sysId = task.systemId;
      if (!weeks[key].systems[sysId]) weeks[key].systems[sysId] = { completed: 0, total: 0 };
      weeks[key].systems[sysId].total++;
      if (task.status === 'completed') weeks[key].systems[sysId].completed++;
    });

    return Object.values(weeks).sort((a, b) => b.weekStart - a.weekStart);
  }, [history]);

  const startDate = new Date(intent.startDate || intent.createdAt);
  const totalDays = Math.floor((Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const totalCompleted = history.filter(t => t.status === 'completed').length;
  const totalTasks = history.length;
  const overallRate = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80 }}>
        <MathLoader text="Loading timeline..." />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: '#1e293b', letterSpacing: '-0.02em', margin: '0 0 6px' }}>
          Your <span style={{ color: '#3d5a0f', fontStyle: 'italic', fontFamily: 'Georgia, serif' }}>Timeline</span>
        </h1>
        <p style={{ fontSize: 15, color: '#64748b', fontWeight: 500, margin: 0 }}>
          {intent.title} • Day {totalDays} of your journey
        </p>
      </div>

      {/* Overview Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 }}>
        {[
          { label: 'Days Active', value: totalDays, icon: Calendar, color: '#3d5a0f' },
          { label: 'Tasks Done', value: totalCompleted, icon: Check, color: '#4aa02c' },
          { label: 'Success Rate', value: `${overallRate}%`, icon: TrendingUp, color: '#6b9e1f' },
          { label: 'Best Streak', value: Math.max(...systems.map(s => s.metrics?.longestStreak || 0), 0), icon: Flame, color: '#e65100' }
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              style={{
                padding: '20px 16px', borderRadius: 20, textAlign: 'center',
                background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.5)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)'
              }}
            >
              <div style={{
                width: 36, height: 36, borderRadius: 10, background: `${stat.color}12`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px'
              }}>
                <Icon size={18} color={stat.color} />
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#1e293b', letterSpacing: '-0.02em' }}>{stat.value}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', marginTop: 2 }}>{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Timeline */}
      <div style={{ position: 'relative', paddingLeft: 32 }}>
        {/* Vertical line */}
        <div style={{
          position: 'absolute', left: 11, top: 0, bottom: 0, width: 2,
          background: 'linear-gradient(to bottom, #4aa02c, rgba(200,210,190,0.3))',
          borderRadius: 1
        }} />

        {weeklyCheckpoints.length === 0 ? (
          <div style={{
            padding: '40px 24px', borderRadius: 20, textAlign: 'center',
            background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.5)', marginLeft: 12
          }}>
            <Calendar size={32} color="#94a3b8" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', margin: '0 0 8px' }}>No history yet</h3>
            <p style={{ fontSize: 14, color: '#64748b', fontWeight: 500 }}>
              Complete some daily tasks and your timeline will start building here.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {weeklyCheckpoints.map((week, idx) => {
              const rate = week.total > 0 ? Math.round((week.completed / week.total) * 100) : 0;
              const isCurrentWeek = idx === 0;
              const weekEnd = new Date(week.weekStart);
              weekEnd.setDate(weekEnd.getDate() + 6);
              const dateLabel = `${week.weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

              return (
                <motion.div
                  key={week.weekStart.toISOString()}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  style={{ position: 'relative', paddingBottom: 24, paddingLeft: 20 }}
                >
                  {/* Node dot */}
                  <div style={{
                    position: 'absolute', left: -21, top: 6,
                    width: isCurrentWeek ? 20 : 14, height: isCurrentWeek ? 20 : 14,
                    borderRadius: '50%',
                    background: isCurrentWeek ? '#4aa02c' : rate >= 70 ? '#6b9e1f' : rate >= 40 ? '#e6a817' : '#e07460',
                    border: isCurrentWeek ? '3px solid rgba(74,160,44,0.3)' : '2px solid rgba(255,255,255,0.8)',
                    boxShadow: isCurrentWeek ? '0 0 12px rgba(74,160,44,0.4)' : '0 1px 4px rgba(0,0,0,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginLeft: isCurrentWeek ? -3 : 0, marginTop: isCurrentWeek ? -3 : 0
                  }}>
                    {isCurrentWeek && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }} />}
                  </div>

                  {/* Card */}
                  <div style={{
                    padding: '16px 20px', borderRadius: 18,
                    background: isCurrentWeek ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.5)',
                    backdropFilter: 'blur(20px)',
                    border: isCurrentWeek ? '1px solid rgba(74,160,44,0.2)' : '1px solid rgba(255,255,255,0.4)',
                    boxShadow: isCurrentWeek ? '0 4px 16px rgba(0,0,0,0.06)' : '0 1px 6px rgba(0,0,0,0.03)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>
                            {isCurrentWeek ? 'This Week' : dateLabel}
                          </span>
                          {isCurrentWeek && (
                            <span style={{
                              fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6,
                              background: '#4aa02c20', color: '#4aa02c', textTransform: 'uppercase'
                            }}>
                              Current
                            </span>
                          )}
                        </div>
                        {!isCurrentWeek && (
                          <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>
                            {dateLabel}
                          </span>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: 22, fontWeight: 900, color: rate >= 70 ? '#4aa02c' : rate >= 40 ? '#e6a817' : '#e07460' }}>
                          {rate}%
                        </span>
                        <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600 }}>completion</div>
                      </div>
                    </div>

                    {/* Mini progress bar */}
                    <div style={{ height: 6, background: 'rgba(200,210,190,0.25)', borderRadius: 3, marginBottom: 10 }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${rate}%` }}
                        transition={{ duration: 0.8, delay: idx * 0.1 }}
                        style={{
                          height: '100%', borderRadius: 3,
                          background: rate >= 70 ? '#4aa02c' : rate >= 40 ? '#e6a817' : '#e07460'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: 16, fontSize: 12, fontWeight: 600, color: '#64748b' }}>
                      <span>{week.completed} done</span>
                      <span>{week.skipped} skipped</span>
                      <span>{week.total} total</span>
                    </div>

                    {/* Per-system breakdown */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {Object.entries(week.systems).map(([sysId, data]) => {
                        const sys = systemMap[sysId];
                        if (!sys) return null;
                        const sysRate = data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0;
                        return (
                          <div key={sysId} style={{
                            display: 'flex', alignItems: 'center', gap: 5,
                            padding: '4px 10px', borderRadius: 8,
                            background: `${sys.color}10`, fontSize: 11, fontWeight: 600
                          }}>
                            <div style={{ width: 6, height: 6, borderRadius: '50%', background: sys.color }} />
                            <span style={{ color: '#64748b' }}>{sys.name}</span>
                            <span style={{ color: sys.color, fontWeight: 800 }}>{sysRate}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Target Date */}
      {intent.targetDate && (
        <div style={{
          marginTop: 28, padding: '18px 24px', borderRadius: 20,
          background: 'linear-gradient(135deg, rgba(197,223,139,0.3), rgba(164,204,73,0.2))',
          border: '1px solid rgba(197,223,139,0.4)',
          display: 'flex', alignItems: 'center', gap: 14
        }}>
          <Award size={22} color="#3d5a0f" />
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#3d5a0f' }}>Target Date</div>
            <div style={{ fontSize: 13, color: '#5c8a1a', fontWeight: 500 }}>
              {new Date(intent.targetDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              {' — '}
              {Math.max(0, Math.ceil((new Date(intent.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))} days remaining
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
