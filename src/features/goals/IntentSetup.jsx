import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, X, Sparkles, Target, Sliders, Bot, Info, RefreshCw, TrendingUp, Zap } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { getToken } from '../../utils/authToken';
import { useNavigate } from 'react-router-dom';
import MathLoader from '../../components/MathLoader';

import { API_BASE } from '../../config';
const API = API_BASE;

/* Icon resolver for systems */
function SystemIcon({ name, size = 18 }) {
  const icons = { target: Target, code: '💻', brain: '🧠', rocket: '🚀', book: '📚' };
  return <span style={{ fontSize: size }}>{typeof icons[name] === 'string' ? icons[name] : '🎯'}</span>;
}

/* Emoji map for trending goal cards */
const GOAL_EMOJIS = {
  python: '🐍', devops: '☁️', fitness: '💪', guitar: '🎸',
  'data science': '📊', 'data-science': '📊', content: '🎬',
  'public speaking': '🎤', startup: '🚀', design: '🎨',
  writing: '✍️', cooking: '🍳', language: '🌍', music: '🎵',
};

function getGoalEmoji(title) {
  const lower = (title || '').toLowerCase();
  for (const [key, emoji] of Object.entries(GOAL_EMOJIS)) {
    if (lower.includes(key)) return emoji;
  }
  return '🎯';
}

export default function IntentSetup({ onComplete, userName: userNameProp }) {
  const navigate = useNavigate();
  const [userName, setUserName] = useState(userNameProp || 'User');
  const chatEndRef = useRef(null);

  // Core state
  const [goalName, setGoalName] = useState('');
  const [goalInput, setGoalInput] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [defaultAnswers, setDefaultAnswers] = useState({});
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [responseSource, setResponseSource] = useState(''); // 'ai' | 'cache' | 'fallback'

  // Trending goals state
  const [trending, setTrending] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  // Plan editing state
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [systems, setSystems] = useState([]);
  const [preferences, setPreferences] = useState({ dailyTaskCount: 4, effortLevel: 'balanced' });
  const [targetDate, setTargetDate] = useState('');

  // Regeneration state
  const [regenerating, setRegenerating] = useState(false);
  const [answersModified, setAnswersModified] = useState(false);

  // Flow: 'goal' -> 'questions' -> 'review'
  const [phase, setPhase] = useState('goal');

  // ── Fetch user profile ──
  useEffect(() => {
    if (!userNameProp) {
      const token = getToken();
      if (token) {
        apiFetch(`${API}/profile`, { headers: { Authorization: `Bearer ${token}` } })
          .then(r => r.json()).then(d => { if (d.name) setUserName(d.name); }).catch(() => {});
      }
    }
  }, [userNameProp]);

  // ── Fetch trending goals on mount ──
  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const res = await apiFetch(`${API}/gemini/trending`);
        const data = await res.json();
        if (data.trending && Array.isArray(data.trending)) {
          setTrending(data.trending);
        }
      } catch (err) {
        console.warn('Failed to fetch trending goals:', err);
      } finally {
        setTrendingLoading(false);
      }
    };
    fetchTrending();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeQuestionIdx, questions.length]);

  // ── Unified: Generate goal (questions + plan in one call) ──
  const handleGenerateGoal = async (overrideGoal) => {
    const goalText = overrideGoal || `${goalName.trim()}: ${goalInput.trim()}`;
    if (!goalText.trim()) return;

    if (!overrideGoal) {
      setCustomTitle(goalName.trim());
      setCustomDesc(goalInput.trim());
    }

    setLoading(true);
    setError('');
    try {
      const token = getToken();
      const res = await apiFetch(`${API}/gemini/generate-goal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ goal: goalText })
      });
      const data = await res.json();

      if (!res.ok) {
        // Rate limited — show error with suggestion to use trending goals
        if (data.rateLimited) {
          setError(data.error || "Daily AI limit reached. Try a suggested goal below!");
          return;
        }
        setError(data.error || 'Failed to generate goal.');
        return;
      }

      // Handle merged response: { questions, defaultAnswers, plan, source }
      if (data.questions && data.plan) {
        setQuestions(data.questions);
        setDefaultAnswers(data.defaultAnswers || {});
        // Pre-fill answers with defaults
        const prefilled = {};
        if (data.defaultAnswers) {
          Object.entries(data.defaultAnswers).forEach(([k, v]) => { prefilled[k] = v; });
        }
        setAnswers(prefilled);
        setActiveQuestionIdx(0);
        setPlan(data.plan);
        setCustomTitle(data.plan.title || goalName.trim());
        setCustomDesc(data.plan.description || goalInput.trim());
        setSystems(data.plan.systems.map(s => ({ ...s, enabled: true })));
        setResponseSource(data.source || 'ai');
        setAnswersModified(false);
        setPhase('questions');
      } else {
        setError('Unexpected response format. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please check your server is running.');
    } finally {
      setLoading(false);
    }
  };

  // ── Handle clicking a trending/suggested goal ──
  const handleTrendingClick = (item) => {
    setGoalName(item.title);
    setGoalInput(item.goalText || item.title);
    handleGenerateGoal(item.goalText || item.title);
  };

  // ── Track when user modifies answers away from defaults ──
  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    // Check if any answer differs from default
    const newAnswers = { ...answers, [questionId]: value };
    const modified = Object.keys(newAnswers).some(k =>
      newAnswers[k] !== defaultAnswers[k]
    );
    setAnswersModified(modified);
  };

  // ── Regenerate plan with AI using modified answers ──
  const handleRegeneratePlan = async () => {
    setRegenerating(true);
    setError('');
    try {
      const token = getToken();
      const answersArr = questions.map(q => ({ question: q.question, answer: answers[q.id] }));
      const res = await apiFetch(`${API}/gemini/regenerate-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ goal: goalInput.trim() || goalName.trim(), answers: answersArr })
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.rateLimited) {
          setError(data.error || "AI limit reached. You can still use the current plan!");
        } else {
          setError(data.error || 'Failed to regenerate plan.');
        }
        return;
      }

      if (data.plan) {
        setPlan(data.plan);
        setCustomTitle(data.plan.title);
        setCustomDesc(data.plan.description);
        setSystems(data.plan.systems.map(s => ({ ...s, enabled: true })));
        setResponseSource('ai');
        setAnswersModified(false);
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please try again.');
    } finally {
      setRegenerating(false);
    }
  };

  // ── Save intent ──
  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const token = getToken();
      if (!token) { setError('Not logged in. Please log in and try again.'); setSaving(false); return; }

      const enabledSystems = systems.filter(s => s.enabled && s.name.trim());
      if (enabledSystems.length === 0) { setError('At least one system must be enabled.'); setSaving(false); return; }
      if (!customTitle.trim()) { setError('Goal title is required.'); setSaving(false); return; }

      const totalWeight = enabledSystems.reduce((sum, s) => sum + s.weight, 0);
      const normalizedSystems = enabledSystems.map(s => ({
        ...s,
        weight: totalWeight > 0 ? Math.round((s.weight / totalWeight) * 100) : Math.round(100 / enabledSystems.length)
      }));

      const payload = {
        title: customTitle.trim(),
        description: customDesc.trim(),
        templateId: 'ai-generated',
        targetDate: targetDate || null,
        preferences,
        systems: normalizedSystems
      };
      console.log('[IntentSetup] Saving intent:', payload);

      const res = await apiFetch(`${API}/intents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      console.log('[IntentSetup] Save response:', res.status, data);

      if (res.ok) {
        // Generate tasks for the new goal
        try {
          await apiFetch(`${API}/tasks/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
          });
        } catch (taskErr) {
          console.warn('[IntentSetup] Task generation failed (non-critical):', taskErr);
        }
        if (onComplete) { onComplete(); } else { navigate('/goals'); }
      } else {
        setError(data.error || `Failed to save (HTTP ${res.status}). Please try again.`);
      }
    } catch (err) {
      console.error('[IntentSetup] Failed to create intent:', err);
      setError('Network error. Please check your server is running and try again.');
    }
    setSaving(false);
  };

  const allQuestionsAnswered = questions.length > 0 && questions.every(q => answers[q.id]?.toString().trim());

  return (
    <div className="px-4 sm:px-6 py-10 flex flex-col items-center relative overflow-hidden" style={{
      minHeight: '100vh',
      background: 'var(--bg-page)',
      fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{ position: 'absolute', top: -160, right: -160, width: 384, height: 384, background: 'var(--glow-1)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: 160, left: -160, width: 384, height: 384, background: 'var(--glow-2)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />

      {/* Back button */}
      <motion.button
        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/goals')}
        className="absolute top-4 sm:top-8 left-4 sm:left-8 z-20 flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full bg-[color:var(--bg-glass)] backdrop-blur-md border border-[color:var(--bg-glass)] shadow-sm text-[12px] sm:text-[13px] font-semibold text-[color:var(--text-secondary)]"
      >
        <ArrowLeft size={14} /> Back
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: phase === 'review' ? 960 : 640 }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 9999, background: 'var(--accent-bg)', marginBottom: 16 }}>
            <Sparkles size={16} color="var(--accent)" />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>AI Goal Planner</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-[36px]" style={{ fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0, lineHeight: 1.2 }}>
            {phase === 'goal' && <>What do you want to <span style={{ color: 'var(--accent)', fontStyle: 'italic' }}>achieve?</span></>}
            {phase === 'questions' && <>Let's personalize your <span style={{ color: 'var(--accent)', fontStyle: 'italic' }}>plan</span></>}
            {phase === 'review' && <>Your personalized <span style={{ color: 'var(--accent)', fontStyle: 'italic' }}>plan</span></>}
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500, marginTop: 8 }}>
            {phase === 'goal' && 'Describe your goal or pick a trending one below.'}
            {phase === 'questions' && `Question ${activeQuestionIdx + 1} of ${questions.length} — adjust answers to personalize your plan`}
            {phase === 'review' && 'Review, customize, and launch your goal.'}
          </p>
        </div>

        {/* ═══ PHASE: GOAL INPUT ═══ */}
        {phase === 'goal' && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Goal input card */}
            <div className="p-6 sm:p-8" style={{
              background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
              border: '1px solid var(--bg-glass)', borderRadius: 28,
              boxShadow: '0 8px 32px var(--shadow-sm)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--cta-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={20} color="#fff" />
                </div>
                <div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>AI Assistant</span>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>Name your goal and describe what you want to achieve</p>
                </div>
              </div>

              {/* Goal Name */}
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, display: 'block' }}>Goal Name</label>
              <input
                value={goalName}
                onChange={e => setGoalName(e.target.value)}
                placeholder="e.g. Learn Guitar, DevOps Career, Content Creation"
                style={{
                  width: '100%', padding: '14px 18px', borderRadius: 14,
                  border: '2px solid rgba(197,223,139,0.4)', background: 'var(--bg-glass)',
                  outline: 'none', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)',
                  transition: 'border-color 0.2s', boxSizing: 'border-box', marginBottom: 16
                }}
                onFocus={e => e.target.style.borderColor = '#6b9e1f'}
                onBlur={e => e.target.style.borderColor = 'rgba(197,223,139,0.4)'}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (goalName.trim() && goalInput.trim() && !loading) handleGenerateGoal();
                  }
                }}
              />

              {/* Goal Description */}
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, display: 'block' }}>Describe Your Goal briefly</label>
              <textarea
                value={goalInput}
                onChange={e => setGoalInput(e.target.value)}
                placeholder="Tell AI more about what you want to achieve, your background.. (Try to be less vague)"
                rows={3}
                style={{
                  width: '100%', padding: '14px 18px', borderRadius: 14,
                  border: '2px solid rgba(197,223,139,0.4)', background: 'var(--bg-glass)',
                  outline: 'none', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)',
                  resize: 'none', lineHeight: 1.6, transition: 'border-color 0.2s',
                  boxSizing: 'border-box'
                }}
                onFocus={e => e.target.style.borderColor = '#6b9e1f'}
                onBlur={e => e.target.style.borderColor = 'rgba(197,223,139,0.4)'}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (goalName.trim() && goalInput.trim() && !loading) handleGenerateGoal();
                  }
                }}
              />

              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ marginTop: 12, padding: '10px 16px', borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626', fontWeight: 500 }}>
                  {error}
                </motion.div>
              )}

              <button
                disabled={!goalName.trim() || !goalInput.trim() || loading}
                onClick={() => handleGenerateGoal()}
                style={{
                  marginTop: 16, width: '100%', padding: '14px 24px', borderRadius: 16,
                  background: (goalName.trim() && goalInput.trim()) ? 'var(--cta-gradient)' : '#e2e8f0',
                  border: 'none', color: (goalName.trim() && goalInput.trim()) ? '#fff' : 'var(--text-muted)',
                  fontSize: 15, fontWeight: 700, cursor: (goalName.trim() && goalInput.trim()) ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  boxShadow: (goalName.trim() && goalInput.trim()) ? '0 8px 24px rgba(61,90,15,0.25)' : 'none',
                  transition: 'all 0.3s'
                }}
              >
                {loading ? <MathLoader text="Generating your personalized plan" /> : <>Generate Plan <Sparkles size={16} /></>}
              </button>
            </div>

            {/* ── Trending / Suggested Goals ── */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <TrendingUp size={16} color="var(--accent)" />
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.02em' }}>
                  TRENDING GOALS
                </span>
                <Zap size={12} color="var(--accent)" />
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>
                  Click to get an instant plan — no AI quota used!
                </span>
              </div>

              {trendingLoading ? (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} style={{
                      width: 180, height: 72, borderRadius: 16,
                      background: 'var(--bg-glass)', border: '1px solid var(--border-glass)',
                      animation: 'pulse 1.5s ease-in-out infinite',
                    }} />
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {trending.map((item, idx) => (
                    <motion.button
                      key={idx}
                      whileHover={{ scale: 1.04, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleTrendingClick(item)}
                      disabled={loading}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '14px 18px', borderRadius: 16,
                        background: 'var(--bg-glass)', backdropFilter: 'blur(10px)',
                        border: '1px solid var(--border-glass)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s', textAlign: 'left',
                        opacity: loading ? 0.6 : 1,
                        minWidth: 170,
                      }}
                    >
                      <span style={{ fontSize: 22 }}>{getGoalEmoji(item.title)}</span>
                      <div>
                        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', display: 'block', lineHeight: 1.3 }}>
                          {item.title.length > 30 ? item.title.substring(0, 30) + '…' : item.title}
                        </span>
                        {item.hitCount > 0 && (
                          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>
                            🔥 {item.hitCount} {item.hitCount === 1 ? 'use' : 'uses'}
                          </span>
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ═══ PHASE: QUESTIONS (Chat-style, one at a time) ═══ */}
        {phase === 'questions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

            {/* Fallback / Cache banner */}
            {(responseSource === 'fallback' || responseSource === 'cache') && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px 18px', borderRadius: 14,
                  background: responseSource === 'fallback' ? 'rgba(224,116,96,0.08)' : 'rgba(61,90,15,0.06)',
                  border: `1px solid ${responseSource === 'fallback' ? 'rgba(224,116,96,0.15)' : 'rgba(61,90,15,0.12)'}`,
                }}>
                <Info size={16} color={responseSource === 'fallback' ? '#e07460' : '#6b9e1f'} style={{ flexShrink: 0 }} />
                <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                  {responseSource === 'fallback'
                    ? '📋 This plan was generated from a template (AI quota reached). You can customize it below!'
                    : '⚡ Loaded from cache — instant response! Adjust the answers to personalize.'}
                </p>
              </motion.div>
            )}

            {/* Pre-filled note */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 16px', borderRadius: 12,
                background: 'rgba(61,90,15,0.04)', border: '1px solid rgba(61,90,15,0.08)',
              }}>
              <Sparkles size={14} color="var(--accent)" />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Answers are pre-filled with AI's best guess. Adjust them if needed, then continue.
              </span>
            </motion.div>

            {/* Previously answered questions (collapsed, clickable to edit) */}
            {questions.slice(0, activeQuestionIdx).map((q, idx) => (
              <motion.div key={q.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx }}
                onClick={() => setActiveQuestionIdx(idx)}
                style={{
                  background: 'var(--bg-glass)', backdropFilter: 'blur(10px)',
                  border: '1px solid var(--bg-glass)', borderRadius: 20,
                  padding: '16px 20px', cursor: 'pointer', transition: 'all 0.2s'
                }}
                whileHover={{ scale: 1.01, boxShadow: '0 4px 16px var(--shadow-sm)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <Bot size={14} color="#6b9e1f" />
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#6b9e1f' }}>Q{idx + 1}</span>
                  <Check size={14} color="var(--accent)" style={{ marginLeft: 'auto' }} />
                </div>
                <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', margin: '0 0 4px' }}>{q.question}</p>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                  {answers[q.id]}
                  {answers[q.id] !== defaultAnswers[q.id] && (
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent)', marginLeft: 8, padding: '2px 6px', background: 'rgba(107,158,31,0.1)', borderRadius: 4 }}>MODIFIED</span>
                  )}
                </p>
              </motion.div>
            ))}

            {/* Active question */}
            {loading ? (
              <MathLoader text="Planning your journey" />
            ) : (
              <motion.div
                key={`q-${activeQuestionIdx}`}
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                style={{
                  background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
                  border: '1px solid var(--bg-glass)', borderRadius: 24,
                  boxShadow: '0 8px 32px var(--shadow-sm)'
                }}
                className="p-5 sm:p-7"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--cta-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={18} color="#fff" />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>Question {activeQuestionIdx + 1} of {questions.length}</span>
                </div>

                <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.5, margin: '0 0 16px' }}>
                  {questions[activeQuestionIdx]?.question}
                </p>

                {/* Input based on question type */}
                {questions[activeQuestionIdx]?.type === 'select' ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {questions[activeQuestionIdx].options?.map(opt => {
                      const selected = answers[questions[activeQuestionIdx].id] === opt;
                      return (
                        <motion.button key={opt} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                          onClick={() => handleAnswerChange(questions[activeQuestionIdx].id, opt)}
                          style={{
                            padding: '10px 18px', borderRadius: 12,
                            background: selected ? 'var(--cta-gradient)' : 'var(--bg-glass)',
                            border: selected ? 'none' : '1px solid rgba(200,210,190,0.5)',
                            color: selected ? '#fff' : 'var(--text-primary)',
                            fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                            boxShadow: selected ? '0 4px 12px rgba(61,90,15,0.2)' : 'none'
                          }}
                        >
                          {opt}
                        </motion.button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    autoFocus
                    type={questions[activeQuestionIdx]?.type === 'number' ? 'number' : 'text'}
                    value={answers[questions[activeQuestionIdx]?.id] || ''}
                    onChange={e => handleAnswerChange(questions[activeQuestionIdx].id, e.target.value)}
                    placeholder={questions[activeQuestionIdx]?.placeholder || 'Type your answer...'}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && answers[questions[activeQuestionIdx]?.id]?.toString().trim()) {
                        if (activeQuestionIdx < questions.length - 1) {
                          setActiveQuestionIdx(prev => prev + 1);
                        } else {
                          setPhase('review');
                        }
                      }
                    }}
                    style={{
                      width: '100%', padding: '14px 18px', borderRadius: 14,
                      border: '2px solid rgba(197,223,139,0.4)', background: 'var(--bg-glass)',
                      outline: 'none', fontSize: 15, fontWeight: 500, color: 'var(--text-primary)',
                      transition: 'border-color 0.2s', boxSizing: 'border-box'
                    }}
                    onFocus={e => e.target.style.borderColor = '#6b9e1f'}
                    onBlur={e => e.target.style.borderColor = 'rgba(197,223,139,0.4)'}
                  />
                )}

                {error && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    style={{ marginTop: 12, padding: '10px 16px', borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626', fontWeight: 500 }}>
                    {error}
                  </motion.div>
                )}

                {/* Navigation */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
                  <button
                    onClick={() => activeQuestionIdx > 0 ? setActiveQuestionIdx(prev => prev - 1) : setPhase('goal')}
                    style={{
                      padding: '10px 18px', borderRadius: 12, background: 'var(--bg-glass)',
                      border: '1px solid rgba(200,210,190,0.4)', cursor: 'pointer',
                      fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)',
                      display: 'flex', alignItems: 'center', gap: 6
                    }}
                  >
                    <ArrowLeft size={14} /> {activeQuestionIdx > 0 ? 'Previous' : 'Edit Goal'}
                  </button>

                  {activeQuestionIdx < questions.length - 1 ? (
                    <button
                      disabled={!answers[questions[activeQuestionIdx]?.id]?.toString().trim()}
                      onClick={() => setActiveQuestionIdx(prev => prev + 1)}
                      style={{
                        padding: '10px 20px', borderRadius: 12,
                        background: answers[questions[activeQuestionIdx]?.id]?.toString().trim() ? 'var(--cta-gradient)' : '#e2e8f0',
                        border: 'none',
                        color: answers[questions[activeQuestionIdx]?.id]?.toString().trim() ? '#fff' : 'var(--text-muted)',
                        fontSize: 13, fontWeight: 700, cursor: answers[questions[activeQuestionIdx]?.id]?.toString().trim() ? 'pointer' : 'not-allowed',
                        display: 'flex', alignItems: 'center', gap: 6,
                        boxShadow: answers[questions[activeQuestionIdx]?.id]?.toString().trim() ? '0 4px 12px rgba(61,90,15,0.2)' : 'none'
                      }}
                    >
                      Next <ArrowRight size={14} />
                    </button>
                  ) : (
                    <button
                      disabled={!allQuestionsAnswered}
                      onClick={() => setPhase('review')}
                      style={{
                        padding: '10px 20px', borderRadius: 12,
                        background: allQuestionsAnswered ? 'var(--cta-gradient)' : '#e2e8f0',
                        border: 'none',
                        color: allQuestionsAnswered ? '#fff' : 'var(--text-muted)',
                        fontSize: 13, fontWeight: 700, cursor: allQuestionsAnswered ? 'pointer' : 'not-allowed',
                        display: 'flex', alignItems: 'center', gap: 6,
                        boxShadow: allQuestionsAnswered ? '0 4px 12px rgba(61,90,15,0.2)' : 'none'
                      }}
                    >
                      Review Plan <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* Progress dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 8 }}>
              {questions.map((_, idx) => (
                <div key={idx} onClick={() => { if (idx <= activeQuestionIdx || answers[questions[idx]?.id]) setActiveQuestionIdx(idx); }}
                  style={{
                    width: idx === activeQuestionIdx ? 24 : 8, height: 8, borderRadius: 4,
                    background: idx < activeQuestionIdx ? 'var(--accent)' : idx === activeQuestionIdx ? 'var(--accent)' : 'rgba(200,210,190,0.4)',
                    transition: 'all 0.3s', cursor: 'pointer'
                  }}
                />
              ))}
            </div>
            <div ref={chatEndRef} />
          </div>
        )}

        {/* ═══ PHASE: REVIEW & LAUNCH ═══ */}
        {phase === 'review' && plan && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left items-start"
          >
            {/* Left Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Fallback banner in review */}
              {responseSource === 'fallback' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '12px 18px', borderRadius: 14,
                    background: 'rgba(224,116,96,0.08)', border: '1px solid rgba(224,116,96,0.15)',
                  }}>
                  <Info size={16} color="#e07460" style={{ flexShrink: 0 }} />
                  <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                    📋 This plan was generated from a template. You can fully customize it below.
                  </p>
                </motion.div>
              )}

              {/* Title & Description Card */}
              <div className="p-5 sm:p-7" style={{
                background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
                border: '1px solid var(--bg-glass)', borderRadius: 24,
                boxShadow: '0 8px 32px var(--shadow-sm)',
                minHeight: 220
              }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Goal Title</label>
                <input value={customTitle} onChange={e => setCustomTitle(e.target.value)}
                  style={{ width: '100%', padding: '12px 0', border: 'none', background: 'transparent', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', outline: 'none', letterSpacing: '-0.02em', boxSizing: 'border-box', lineHeight: 1.3, wordBreak: 'break-word' }} />
                <div style={{ height: 1, background: 'rgba(200,210,190,0.3)', margin: '8px 0 16px' }} />
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block' }}>Description</label>
                <textarea value={customDesc} onChange={e => setCustomDesc(e.target.value)} rows={5}
                  style={{ width: '100%', padding: '8px 0', border: 'none', background: 'transparent', fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', outline: 'none', resize: 'vertical', lineHeight: 1.6, boxSizing: 'border-box', minHeight: 100 }} />
              </div>

              {/* Preferences */}
              <div className="p-5 sm:p-7" style={{
                background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
                border: '1px solid var(--bg-glass)', borderRadius: 24,
                boxShadow: '0 8px 32px var(--shadow-sm)'
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sliders size={18} color="var(--accent)" /> Preferences
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Daily Tasks</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {[3, 4, 5, 6].map(n => (
                        <button key={n} onClick={() => setPreferences(p => ({ ...p, dailyTaskCount: n }))}
                          style={{
                            flex: 1, padding: '8px 0', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer',
                            background: preferences.dailyTaskCount === n ? 'var(--cta-gradient)' : 'var(--bg-glass)',
                            border: preferences.dailyTaskCount === n ? 'none' : '1px solid rgba(200,210,190,0.4)',
                            color: preferences.dailyTaskCount === n ? '#fff' : 'var(--text-secondary)', transition: 'all 0.2s'
                          }}>
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Effort Level</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {['light', 'balanced', 'intense'].map(e => (
                        <button key={e} onClick={() => setPreferences(p => ({ ...p, effortLevel: e }))}
                          style={{
                            flex: 1, padding: '8px 0', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', textTransform: 'capitalize',
                            background: preferences.effortLevel === e ? 'var(--cta-gradient)' : 'var(--bg-glass)',
                            border: preferences.effortLevel === e ? 'none' : '1px solid rgba(200,210,190,0.4)',
                            color: preferences.effortLevel === e ? '#fff' : 'var(--text-secondary)', transition: 'all 0.2s'
                          }}>
                          {e}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Adaptive note */}
              {plan.adaptivePhilosophy && (
                <div style={{
                  padding: '16px 20px', borderRadius: 16,
                  background: 'rgba(61,90,15,0.06)', border: '1px solid rgba(61,90,15,0.12)',
                  display: 'flex', alignItems: 'flex-start', gap: 10
                }}>
                  <Info size={16} color="#6b9e1f" style={{ marginTop: 2, flexShrink: 0 }} />
                  <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--accent)', margin: 0, lineHeight: 1.5 }}>{plan.adaptivePhilosophy}</p>
                </div>
              )}
            </div>

            {/* Right Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Systems */}
              <div style={{
                background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
                border: '1px solid var(--bg-glass)', borderRadius: 24,
                padding: 28, boxShadow: '0 8px 32px var(--shadow-sm)'
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Target size={18} color="var(--accent)" /> Action Systems
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {systems.map((sys, idx) => (
                    <motion.div key={idx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      style={{
                        padding: '16px 20px', borderRadius: 16,
                        background: sys.enabled ? 'var(--bg-glass)' : 'rgba(200,200,200,0.15)',
                        border: `1px solid ${sys.enabled ? sys.color + '30' : 'rgba(200,200,200,0.2)'}`,
                        opacity: sys.enabled ? 1 : 0.5, transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: sys.color, flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{sys.name}</span>
                          <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '2px 0 0', fontWeight: 500 }}>{sys.description}</p>
                        </div>
                        <span style={{ fontSize: 15, fontWeight: 900, color: sys.color, minWidth: 40, textAlign: 'right' }}>{sys.weight}%</span>
                        <button onClick={() => setSystems(prev => prev.map((s, i) => i === idx ? { ...s, enabled: !s.enabled } : s))}
                          style={{
                            width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer',
                            background: sys.enabled ? 'var(--accent)20' : 'rgba(200,200,200,0.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                          {sys.enabled ? <Check size={14} color="var(--accent)" strokeWidth={3} /> : <X size={14} color="var(--text-muted)" />}
                        </button>
                      </div>
                      {/* Editable weight slider */}
                      {sys.enabled && (
                        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 22 }}>
                          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', minWidth: 48 }}>Weight</span>
                          <input
                            type="range" min="5" max="60" value={sys.weight}
                            onChange={e => {
                              const newWeight = Number(e.target.value);
                              setSystems(prev => prev.map((s, i) => i === idx ? { ...s, weight: newWeight } : s));
                            }}
                            style={{ flex: 1, accentColor: sys.color, height: 6, cursor: 'pointer' }}
                          />
                        </div>
                      )}
                      {sys.enabled && sys.taskTemplates && (
                        <div style={{ marginTop: 8, paddingLeft: 22, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {sys.taskTemplates.slice(0, 3).map((t, ti) => (
                            <span key={ti} style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>• {t.title}</span>
                          ))}
                          {sys.taskTemplates.length > 3 && (
                            <span style={{ fontSize: 11, color: '#b0bec5', fontWeight: 500 }}>+{sys.taskTemplates.length - 3} more tasks</span>
                          )}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Regenerate with AI button */}
              {answersModified && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <button
                    disabled={regenerating}
                    onClick={handleRegeneratePlan}
                    style={{
                      width: '100%', padding: '14px 20px', borderRadius: 16,
                      background: regenerating ? 'var(--bg-glass)' : 'rgba(107,158,31,0.08)',
                      border: '1px solid rgba(107,158,31,0.2)',
                      color: 'var(--accent)', fontSize: 13, fontWeight: 700,
                      cursor: regenerating ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      transition: 'all 0.2s'
                    }}
                  >
                    {regenerating ? (
                      <MathLoader text="Regenerating plan with your answers" />
                    ) : (
                      <>
                        <RefreshCw size={16} />
                        Regenerate Plan with AI
                        <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)' }}>(uses 1 AI credit)</span>
                      </>
                    )}
                  </button>
                </motion.div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 'auto' }}>
                {error && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    style={{ padding: '12px 16px', borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626', fontWeight: 500 }}>
                    {error}
                  </motion.div>
                )}
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  disabled={saving || !customTitle.trim() || systems.filter(s => s.enabled).length === 0}
                  onClick={handleSave}
                  style={{
                    width: '100%', padding: '18px 24px', borderRadius: 20,
                    background: saving ? 'var(--text-muted)' : 'var(--cta-gradient)',
                    border: 'none', color: '#fff', fontSize: 16, fontWeight: 800,
                    cursor: saving ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                    boxShadow: saving ? 'none' : '0 12px 32px rgba(61,90,15,0.3)',
                    transition: 'all 0.3s'
                  }}
                >
                  {saving ? 'Launching...' : <><Sparkles size={18} /> Launch Goal</>}
                </motion.button>

                <button onClick={() => { setPhase('questions'); setActiveQuestionIdx(questions.length - 1); }}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, margin: '0 auto',
                    padding: '8px 16px'
                  }}>
                  <ArrowLeft size={14} /> Back to questions
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </motion.div>
    </div>
  );
}
