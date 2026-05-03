import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Plus, X, Sparkles, Target, Sliders, Send, Bot, User, Clock, Zap, Info, ChevronUp } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { useNavigate } from 'react-router-dom';
import MathLoader from '../../components/MathLoader';

const API = 'http://localhost:5000/api';

/* Icon resolver for systems */
function SystemIcon({ name, size = 18 }) {
  const icons = { target: Target, code: '💻', brain: '🧠', rocket: '🚀', book: '📚' };
  return <span style={{ fontSize: size }}>{typeof icons[name] === 'string' ? icons[name] : '🎯'}</span>;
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
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Plan editing state
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [systems, setSystems] = useState([]);
  const [preferences, setPreferences] = useState({ dailyTaskCount: 4, effortLevel: 'balanced' });
  const [targetDate, setTargetDate] = useState('');

  // Flow: 'goal' -> 'questions' -> 'review'
  const [phase, setPhase] = useState('goal');

  useEffect(() => {
    if (!userNameProp) {
      const token = localStorage.getItem('token');
      if (token) {
        apiFetch(`${API}/profile`, { headers: { Authorization: `Bearer ${token}` } })
          .then(r => r.json()).then(d => { if (d.name) setUserName(d.name); }).catch(() => {});
      }
    }
  }, [userNameProp]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeQuestionIdx, questions.length]);

  // ── Ask AI for questions ──
  const handleAskQuestions = async () => {
    if (!goalName.trim() || !goalInput.trim()) return;
    setCustomTitle(goalName.trim());
    setCustomDesc(goalInput.trim());
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await apiFetch(`${API}/gemini/ask-questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ goal: `${goalName.trim()}: ${goalInput.trim()}` })
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to generate questions.'); return; }
      if (data.questions && Array.isArray(data.questions)) {
        setQuestions(data.questions);
        setActiveQuestionIdx(0);
        setAnswers({});
        setPhase('questions');
      } else {
        setError('Failed to generate questions. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please check your server is running.');
    } finally {
      setLoading(false);
    }
  };

  // ── Generate plan ──
  const handleGeneratePlan = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const answersArr = questions.map(q => ({ question: q.question, answer: answers[q.id] }));
      const res = await apiFetch(`${API}/gemini/generate-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ goal: goalInput.trim(), answers: answersArr })
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to generate plan.'); return; }
      if (data.plan) {
        setPlan(data.plan);
        setCustomTitle(data.plan.title);
        setCustomDesc(data.plan.description);
        setSystems(data.plan.systems.map(s => ({ ...s, enabled: true })));
        setPhase('review');
      } else {
        setError('Failed to generate plan. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please check your server is running.');
    } finally {
      setLoading(false);
    }
  };

  // ── Save intent ──
  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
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
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f6fae8 0%, #edf5d8 30%, #e8f2cc 60%, #f0f7e0 100%)',
      fontFamily: "'Inter', sans-serif",
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '40px 24px', position: 'relative', overflow: 'hidden'
    }}>
      <div style={{ position: 'absolute', top: -160, right: -160, width: 384, height: 384, background: 'rgba(190,215,115,0.15)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: 160, left: -160, width: 384, height: 384, background: 'rgba(226,244,198,0.3)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />

      {/* Back button */}
      <motion.button
        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/goals')}
        style={{
          position: 'absolute', top: 32, left: 32, zIndex: 20,
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '10px 18px', borderRadius: 9999,
          background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.6)', cursor: 'pointer',
          fontSize: 13, fontWeight: 600, color: '#64748b',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
        }}
      >
        <ArrowLeft size={14} /> Back
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: phase === 'review' ? 960 : 640 }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 9999, background: 'rgba(61,90,15,0.1)', marginBottom: 16 }}>
            <Sparkles size={16} color="#3d5a0f" />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#3d5a0f' }}>AI Goal Planner</span>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#1e293b', letterSpacing: '-0.02em', margin: 0, lineHeight: 1.2 }}>
            {phase === 'goal' && <>What do you want to <span style={{ color: '#3d5a0f', fontStyle: 'italic' }}>achieve</span>?</>}
            {phase === 'questions' && <>Let's understand your <span style={{ color: '#3d5a0f', fontStyle: 'italic' }}>context</span></>}
            {phase === 'review' && <>Your personalized <span style={{ color: '#3d5a0f', fontStyle: 'italic' }}>plan</span></>}
          </h1>
          <p style={{ fontSize: 14, color: '#64748b', fontWeight: 500, marginTop: 8 }}>
            {phase === 'goal' && 'Describe your goal and AI will craft a tailored execution plan.'}
            {phase === 'questions' && `Question ${activeQuestionIdx + 1} of ${questions.length}`}
            {phase === 'review' && 'Review, customize, and launch your goal.'}
          </p>
        </div>

        {/* ═══ PHASE: GOAL INPUT ═══ */}
        {phase === 'goal' && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{
            background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.6)', borderRadius: 28,
            padding: 32, boxShadow: '0 8px 32px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #3d5a0f, #6b9e1f)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={20} color="#fff" />
              </div>
              <div>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>AI Assistant</span>
                <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>Name your goal and describe what you want to achieve</p>
              </div>
            </div>

            {/* Goal Name */}
            <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, display: 'block' }}>Goal Name</label>
            <input
              value={goalName}
              onChange={e => setGoalName(e.target.value)}
              placeholder="e.g. Learn Guitar, DevOps Career, Content Creation"
              style={{
                width: '100%', padding: '14px 18px', borderRadius: 14,
                border: '2px solid rgba(197,223,139,0.4)', background: 'rgba(255,255,255,0.6)',
                outline: 'none', fontSize: 16, fontWeight: 700, color: '#1e293b',
                transition: 'border-color 0.2s', boxSizing: 'border-box', marginBottom: 16
              }}
              onFocus={e => e.target.style.borderColor = '#6b9e1f'}
              onBlur={e => e.target.style.borderColor = 'rgba(197,223,139,0.4)'}
            />

            {/* Goal Description */}
            <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, display: 'block' }}>Describe Your Goal briefly</label>
            <textarea
              value={goalInput}
              onChange={e => setGoalInput(e.target.value)}
              placeholder="Tell AI more about what you want to achieve, your background.. (Try to be less vague)"
              rows={3}
              style={{
                width: '100%', padding: '14px 18px', borderRadius: 14,
                border: '2px solid rgba(197,223,139,0.4)', background: 'rgba(255,255,255,0.6)',
                outline: 'none', fontSize: 14, fontWeight: 500, color: '#1e293b',
                resize: 'none', lineHeight: 1.6, transition: 'border-color 0.2s',
                boxSizing: 'border-box'
              }}
              onFocus={e => e.target.style.borderColor = '#6b9e1f'}
              onBlur={e => e.target.style.borderColor = 'rgba(197,223,139,0.4)'}
            />

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ marginTop: 12, padding: '10px 16px', borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626', fontWeight: 500 }}>
                {error}
              </motion.div>
            )}

            <button
              disabled={!goalName.trim() || !goalInput.trim() || loading}
              onClick={handleAskQuestions}
              style={{
                marginTop: 16, width: '100%', padding: '14px 24px', borderRadius: 16,
                background: (goalName.trim() && goalInput.trim()) ? 'linear-gradient(135deg, #3d5a0f, #6b9e1f)' : '#e2e8f0',
                border: 'none', color: (goalName.trim() && goalInput.trim()) ? '#fff' : '#94a3b8',
                fontSize: 15, fontWeight: 700, cursor: (goalName.trim() && goalInput.trim()) ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: (goalName.trim() && goalInput.trim()) ? '0 8px 24px rgba(61,90,15,0.25)' : 'none',
                transition: 'all 0.3s'
              }}
            >
              {loading ? <MathLoader text="Let's find what's best for you" /> : <>Ask AI <Sparkles size={16} /></>}
            </button>
          </motion.div>
        )}

        {/* ═══ PHASE: QUESTIONS (Chat-style, one at a time) ═══ */}
        {phase === 'questions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Previously answered questions (collapsed, clickable to edit) */}
            {questions.slice(0, activeQuestionIdx).map((q, idx) => (
              <motion.div key={q.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx }}
                onClick={() => setActiveQuestionIdx(idx)}
                style={{
                  background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.5)', borderRadius: 20,
                  padding: '16px 20px', cursor: 'pointer', transition: 'all 0.2s'
                }}
                whileHover={{ scale: 1.01, boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <Bot size={14} color="#6b9e1f" />
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#6b9e1f' }}>Q{idx + 1}</span>
                  <Check size={14} color="#4aa02c" style={{ marginLeft: 'auto' }} />
                </div>
                <p style={{ fontSize: 13, fontWeight: 500, color: '#64748b', margin: '0 0 4px' }}>{q.question}</p>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', margin: 0 }}>{answers[q.id]}</p>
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
                  background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.7)', borderRadius: 24,
                  padding: 28, boxShadow: '0 8px 32px rgba(0,0,0,0.06)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #3d5a0f, #6b9e1f)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={18} color="#fff" />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#3d5a0f' }}>Question {activeQuestionIdx + 1} of {questions.length}</span>
                </div>

                <p style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', lineHeight: 1.5, margin: '0 0 16px' }}>
                  {questions[activeQuestionIdx]?.question}
                </p>

                {/* Input based on question type */}
                {questions[activeQuestionIdx]?.type === 'select' ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {questions[activeQuestionIdx].options?.map(opt => {
                      const selected = answers[questions[activeQuestionIdx].id] === opt;
                      return (
                        <motion.button key={opt} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                          onClick={() => setAnswers(prev => ({ ...prev, [questions[activeQuestionIdx].id]: opt }))}
                          style={{
                            padding: '10px 18px', borderRadius: 12,
                            background: selected ? 'linear-gradient(135deg, #3d5a0f, #6b9e1f)' : 'rgba(255,255,255,0.6)',
                            border: selected ? 'none' : '1px solid rgba(200,210,190,0.5)',
                            color: selected ? '#fff' : '#1e293b',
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
                    onChange={e => setAnswers(prev => ({ ...prev, [questions[activeQuestionIdx].id]: e.target.value }))}
                    placeholder={questions[activeQuestionIdx]?.placeholder || 'Type your answer...'}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && answers[questions[activeQuestionIdx]?.id]?.toString().trim()) {
                        if (activeQuestionIdx < questions.length - 1) {
                          setActiveQuestionIdx(prev => prev + 1);
                        } else if (allQuestionsAnswered) {
                          handleGeneratePlan();
                        }
                      }
                    }}
                    style={{
                      width: '100%', padding: '14px 18px', borderRadius: 14,
                      border: '2px solid rgba(197,223,139,0.4)', background: 'rgba(255,255,255,0.6)',
                      outline: 'none', fontSize: 15, fontWeight: 500, color: '#1e293b',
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
                      padding: '10px 18px', borderRadius: 12, background: 'rgba(255,255,255,0.6)',
                      border: '1px solid rgba(200,210,190,0.4)', cursor: 'pointer',
                      fontSize: 13, fontWeight: 600, color: '#64748b',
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
                        background: answers[questions[activeQuestionIdx]?.id]?.toString().trim() ? 'linear-gradient(135deg, #3d5a0f, #6b9e1f)' : '#e2e8f0',
                        border: 'none',
                        color: answers[questions[activeQuestionIdx]?.id]?.toString().trim() ? '#fff' : '#94a3b8',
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
                      onClick={handleGeneratePlan}
                      style={{
                        padding: '10px 20px', borderRadius: 12,
                        background: allQuestionsAnswered ? 'linear-gradient(135deg, #3d5a0f, #6b9e1f)' : '#e2e8f0',
                        border: 'none',
                        color: allQuestionsAnswered ? '#fff' : '#94a3b8',
                        fontSize: 13, fontWeight: 700, cursor: allQuestionsAnswered ? 'pointer' : 'not-allowed',
                        display: 'flex', alignItems: 'center', gap: 6,
                        boxShadow: allQuestionsAnswered ? '0 4px 12px rgba(61,90,15,0.2)' : 'none'
                      }}
                    >
                      Generate Plan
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
                    background: idx < activeQuestionIdx ? '#4aa02c' : idx === activeQuestionIdx ? '#3d5a0f' : 'rgba(200,210,190,0.4)',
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
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, textAlign: 'left', alignItems: 'start' }}
          >
            {/* Left Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Title & Description Card */}
              <div style={{
                background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.6)', borderRadius: 24, height: 'full',
                padding: 28, boxShadow: '0 8px 32px rgba(0,0,0,0.04)'
              }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Goal Title</label>
                <input value={customTitle} onChange={e => setCustomTitle(e.target.value)}
                  style={{ width: '100%', padding: '12px 0', border: 'none', background: 'transparent', fontSize: 22, fontWeight: 800, color: '#1e293b', outline: 'none', letterSpacing: '-0.02em', boxSizing: 'border-box' }} />
                <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 8, display: 'block' }}>Description</label>
                <textarea value={customDesc} onChange={e => setCustomDesc(e.target.value)} rows={3}
                  style={{ width: '100%', height: 'fit-content', padding: '8px 0', border: 'none', background: 'transparent', fontSize: 14, fontWeight: 500, color: '#64748b', outline: 'none', resize: 'none', lineHeight: 1.6, boxSizing: 'border-box' }} />
              </div>

              {/* Preferences */}
              <div style={{
                background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.6)', borderRadius: 24,
                padding: 28, boxShadow: '0 8px 32px rgba(0,0,0,0.04)'
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#1e293b', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sliders size={18} color="#3d5a0f" /> Preferences
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b', display: 'block', marginBottom: 6 }}>Daily Tasks</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {[3, 4, 5, 6].map(n => (
                        <button key={n} onClick={() => setPreferences(p => ({ ...p, dailyTaskCount: n }))}
                          style={{
                            flex: 1, padding: '8px 0', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer',
                            background: preferences.dailyTaskCount === n ? 'linear-gradient(135deg, #3d5a0f, #6b9e1f)' : 'rgba(255,255,255,0.5)',
                            border: preferences.dailyTaskCount === n ? 'none' : '1px solid rgba(200,210,190,0.4)',
                            color: preferences.dailyTaskCount === n ? '#fff' : '#64748b', transition: 'all 0.2s'
                          }}>
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b', display: 'block', marginBottom: 6 }}>Effort Level</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {['light', 'balanced', 'intense'].map(e => (
                        <button key={e} onClick={() => setPreferences(p => ({ ...p, effortLevel: e }))}
                          style={{
                            flex: 1, padding: '8px 0', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', textTransform: 'capitalize',
                            background: preferences.effortLevel === e ? 'linear-gradient(135deg, #3d5a0f, #6b9e1f)' : 'rgba(255,255,255,0.5)',
                            border: preferences.effortLevel === e ? 'none' : '1px solid rgba(200,210,190,0.4)',
                            color: preferences.effortLevel === e ? '#fff' : '#64748b', transition: 'all 0.2s'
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
                  <p style={{ fontSize: 13, fontWeight: 500, color: '#3d5a0f', margin: 0, lineHeight: 1.5 }}>{plan.adaptivePhilosophy}</p>
                </div>
              )}
            </div>

            {/* Right Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Systems */}
              <div style={{
                background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.6)', borderRadius: 24,
                padding: 28, boxShadow: '0 8px 32px rgba(0,0,0,0.04)'
              }}>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#1e293b', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Target size={18} color="#3d5a0f" /> Action Systems
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {systems.map((sys, idx) => (
                    <motion.div key={idx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      style={{
                        padding: '16px 20px', borderRadius: 16,
                        background: sys.enabled ? 'rgba(255,255,255,0.6)' : 'rgba(200,200,200,0.15)',
                        border: `1px solid ${sys.enabled ? sys.color + '30' : 'rgba(200,200,200,0.2)'}`,
                        opacity: sys.enabled ? 1 : 0.5, transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: sys.color, flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{sys.name}</span>
                          <p style={{ fontSize: 12, color: '#64748b', margin: '2px 0 0', fontWeight: 500 }}>{sys.description}</p>
                        </div>
                        <span style={{ fontSize: 15, fontWeight: 900, color: sys.color, minWidth: 40, textAlign: 'right' }}>{sys.weight}%</span>
                        <button onClick={() => setSystems(prev => prev.map((s, i) => i === idx ? { ...s, enabled: !s.enabled } : s))}
                          style={{
                            width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer',
                            background: sys.enabled ? '#4aa02c20' : 'rgba(200,200,200,0.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                          {sys.enabled ? <Check size={14} color="#4aa02c" strokeWidth={3} /> : <X size={14} color="#94a3b8" />}
                        </button>
                      </div>
                      {/* Editable weight slider */}
                      {sys.enabled && (
                        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 22 }}>
                          <span style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', minWidth: 48 }}>Weight</span>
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
                            <span key={ti} style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>• {t.title}</span>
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
                    background: saving ? '#94a3b8' : 'linear-gradient(135deg, #3d5a0f, #6b9e1f)',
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
                    fontSize: 13, fontWeight: 600, color: '#64748b',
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
