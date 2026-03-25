import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Target, Trophy, Rocket, Star, ChevronRight, Check, Trash2, Sparkles, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:5000/api/goals';

const TABS_SHORT = [
  { key: 'weekly', label: 'Weekly', icon: <Target size={16} /> },
  { key: 'monthly', label: 'Monthly', icon: <Star size={16} /> },
];

const TABS_LONG = [
  { key: 'quarterly', label: 'Quarterly', icon: <Rocket size={16} /> },
  { key: 'yearly', label: 'Yearly', icon: <Trophy size={16} /> },
];

/* ──────────────── WATER-FILL WAVE PROGRESS CARD ──────────────── */
function ProgressCard({ goals, label }) {
  const total = goals.length;
  const done = goals.filter(g => g.isCompleted).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  // The fill offset: 100% = empty (waves at very bottom), 0% = full
  const fillOffset = 100 - pct;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1a1f2e] to-[#141821] p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.3)]"
    >
      {/* Wave keyframe styles */}
      <style>{`
        @keyframes waveShift1 {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes waveShift2 {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>

      {/* Glow accent */}
      <div className="absolute -top-20 -right-20 w-52 h-52 bg-[#b4d455]/15 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#b4d455]/10 rounded-full blur-[60px] pointer-events-none"></div>

      <div className="relative z-10">
        <p className="text-white/50 text-xs font-bold uppercase tracking-[0.2em] mb-1">Goal Progress</p>
        <h3 className="text-white font-extrabold text-lg mb-1">
          {done}<span className="text-white/40 font-bold text-sm">/{total}</span>
        </h3>
        <p className="text-white/40 text-sm font-medium mb-6">{label} goals completed</p>

        {/* Water-fill percentage text */}
        <div className="flex items-center justify-center" style={{ minHeight: '140px' }}>
          <svg
            viewBox="0 0 320 150"
            style={{ width: '100%', maxWidth: '320px', height: 'auto', overflow: 'visible' }}
          >
            <defs>
              {/* The text used as a clip path */}
              <clipPath id={`textClip-${label}`}>
                <text
                  x="160"
                  y="115"
                  textAnchor="middle"
                  fontFamily="'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif"
                  fontWeight="900"
                  fontSize="120"
                  letterSpacing="-4"
                >
                  {pct}%
                </text>
              </clipPath>

              {/* Green gradient for the water fill */}
              <linearGradient id={`waterGrad-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d4f07e" />
                <stop offset="40%" stopColor="#b4d455" />
                <stop offset="100%" stopColor="#8bbb27" />
              </linearGradient>
            </defs>

            {/* Background text — dim outline version (unfilled portion) */}
            <text
              x="160"
              y="115"
              textAnchor="middle"
              fontFamily="'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif"
              fontWeight="900"
              fontSize="120"
              letterSpacing="-4"
              fill="none"
              stroke="rgba(180,212,85,0.15)"
              strokeWidth="2"
            >
              {pct}%
            </text>

            {/* Water-filled area, clipped to text shape */}
            <g clipPath={`url(#textClip-${label})`}>
              {/* Solid background for the filled part */}
              <rect x="0" y="0" width="320" height="150" fill="url(#waterGrad-${label})" />

              {/* Wave layer 1 — slower, larger amplitude */}
              <g
                style={{
                  transform: `translateY(${fillOffset * 1.5}px)`,
                  transition: 'transform 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <path
                  d="M0,80 C40,70 80,90 120,80 C160,70 200,90 240,80 C280,70 320,90 360,80 C400,70 440,90 480,80 C520,70 560,90 600,80 C640,70 680,90 720,80 L720,200 L0,200 Z"
                  fill="rgba(180,212,85,0.35)"
                  style={{
                    animation: 'waveShift1 4s linear infinite',
                  }}
                />
              </g>

              {/* Wave layer 2 — faster, smaller amplitude */}
              <g
                style={{
                  transform: `translateY(${fillOffset * 1.5}px)`,
                  transition: 'transform 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <path
                  d="M0,85 C30,78 70,92 110,85 C150,78 190,92 230,85 C270,78 310,92 350,85 C390,78 430,92 470,85 C510,78 550,92 590,85 C630,78 670,92 710,85 L710,200 L0,200 Z"
                  fill="rgba(139,187,39,0.25)"
                  style={{
                    animation: 'waveShift2 3s linear infinite',
                  }}
                />
              </g>

              {/* The water body below the wave crests — mask over the filled area */}
              <rect
                x="0"
                width="320"
                height="150"
                fill={`url(#waterGrad-${label})`}
                style={{
                  transform: `translateY(${fillOffset * 1.5 + 12}px)`,
                  transition: 'transform 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />
            </g>
          </svg>
        </div>
      </div>
    </motion.div>
  );
}

/* ──────────────── GOAL ITEM ──────────────── */
function GoalItem({ goal, onToggle, onDelete }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={`group flex items-start gap-4 p-4 sm:p-5 rounded-2xl border transition-all duration-300 ${
        goal.isCompleted
          ? 'bg-[#f0f8e3]/60 border-[#d4e8a8]/60'
          : 'bg-white/60 hover:bg-white border-white/80 hover:border-[#c5df8b]/50'
      } backdrop-blur-md shadow-sm hover:shadow-md`}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle(goal._id, !goal.isCompleted)}
        className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all duration-300 ${
          goal.isCompleted
            ? 'bg-gradient-to-br from-[#b4d455] to-[#8bbb27] border-[#8bbb27] shadow-[0_2px_8px_rgba(139,187,39,0.4)]'
            : 'border-slate-300 hover:border-[#b4d455] bg-white/80'
        }`}
      >
        {goal.isCompleted && <Check size={14} className="text-white" strokeWidth={3} />}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h4 className={`font-bold text-base leading-tight transition-all ${
          goal.isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'
        }`}>
          {goal.title}
        </h4>
        {goal.description && (
          <p className={`text-sm mt-1 leading-relaxed ${
            goal.isCompleted ? 'text-slate-300' : 'text-slate-500'
          }`}>
            {goal.description}
          </p>
        )}
      </div>

      {/* Delete */}
      <button
        onClick={() => onDelete(goal._id)}
        className="p-2 rounded-xl text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 shrink-0"
      >
        <Trash2 size={16} />
      </button>
    </motion.div>
  );
}

/* ──────────────── ADD GOAL FORM ──────────────── */
function AddGoalForm({ onAdd, category }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd({ title: title.trim(), description: desc.trim(), category });
    setTitle('');
    setDesc('');
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="mt-4">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.button
            key="add-btn"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-slate-200 hover:border-[#c5df8b] text-slate-400 hover:text-[#8bbb27] font-bold transition-all hover:bg-[#f0f8e3]/40 group"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
            Add a goal
          </motion.button>
        ) : (
          <motion.div
            key="add-form"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-lg space-y-3">
              <input
                autoFocus
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Goal title..."
                className="w-full bg-white/60 focus:bg-white border-2 border-white/80 focus:border-[#c5df8b] text-slate-800 rounded-xl px-4 py-3 outline-none transition-all font-medium"
              />
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Description (optional)"
                rows={2}
                className="w-full bg-white/60 focus:bg-white border-2 border-white/80 focus:border-[#c5df8b] text-slate-800 rounded-xl px-4 py-3 outline-none transition-all font-medium resize-none text-sm"
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => { setIsOpen(false); setTitle(''); setDesc(''); }}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 font-semibold transition-all text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!title.trim()}
                  className="px-5 py-2 rounded-xl bg-[#c5df8b] hover:bg-[#b4d455] text-white font-bold shadow-sm transition-all disabled:opacity-40 text-sm flex items-center gap-1.5"
                >
                  <Plus size={16} strokeWidth={3} />
                  Add
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ──────────────── GOAL SECTION (tabs + list + progress card) ──────────────── */
function GoalSection({ title, subtitle, icon, tabs, goals, activeTab, onTabChange, onAdd, onToggle, onDelete, accentFrom, accentTo }) {
  const filteredGoals = goals.filter(g => g.category === activeTab);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${accentFrom} ${accentTo} flex items-center justify-center shadow-lg`}>
          {icon}
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">{title}</h2>
          <p className="text-sm text-slate-500 font-medium">{subtitle}</p>
        </div>
      </div>

      {/* Tab Pills */}
      <div className="flex gap-2 mb-6">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all duration-300 ${
              activeTab === tab.key
                ? 'bg-gradient-to-r from-[#c5df8b] to-[#a4cc49] text-white shadow-[0_4px_16px_rgba(164,204,73,0.35)]'
                : 'bg-white/50 hover:bg-white text-slate-600 hover:text-slate-800 border border-white/80'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Goals List */}
        <div className="lg:col-span-7 space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredGoals.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center bg-white/40 backdrop-blur-sm rounded-3xl p-10 border border-white/60 shadow-sm"
              >
                <Sparkles className="mx-auto text-[#c5df8b] mb-3" size={32} />
                <p className="text-slate-500 font-semibold">No goals yet</p>
                <p className="text-sm text-slate-400 mt-1">Add your first {activeTab} goal below!</p>
              </motion.div>
            )}
            {filteredGoals.map(goal => (
              <GoalItem key={goal._id} goal={goal} onToggle={onToggle} onDelete={onDelete} />
            ))}
          </AnimatePresence>
          <AddGoalForm onAdd={onAdd} category={activeTab} />
        </div>

        {/* Progress Card */}
        <div className="lg:col-span-5">
          <ProgressCard goals={filteredGoals} label={activeTab} />
        </div>
      </div>
    </motion.div>
  );
}

/* ──────────────── MAIN GOALS PAGE ──────────────── */
export default function Goals() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState([]);
  const [shortTab, setShortTab] = useState('weekly');
  const [longTab, setLongTab] = useState('quarterly');

  // Fetch all goals on mount
  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const res = await fetch(API);
        if (res.ok) {
          const data = await res.json();
          setGoals(data);
        }
      } catch (err) {
        console.error("Failed to fetch goals:", err);
      }
    };
    fetchGoals();
  }, []);

  const handleAdd = async ({ title, description, category }) => {
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category })
      });
      if (res.ok) {
        const newGoal = await res.json();
        setGoals(prev => [newGoal, ...prev]);
      }
    } catch (err) {
      console.error("Failed to add goal:", err);
    }
  };

  const handleToggle = async (id, isCompleted) => {
    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted })
      });
      if (res.ok) {
        setGoals(prev => prev.map(g => g._id === id ? { ...g, isCompleted } : g));
      }
    } catch (err) {
      console.error("Failed to toggle goal:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setGoals(prev => prev.filter(g => g._id !== id));
      }
    } catch (err) {
      console.error("Failed to delete goal:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f0f8e3] to-[#e4f1cd] font-sans pb-20 relative overflow-hidden">
      
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/60 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#BED773]/20 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute bottom-40 -left-40 w-96 h-96 bg-[#E2F4C6]/40 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute top-1/2 right-0 w-80 h-80 bg-[#d4f07e]/15 rounded-full blur-[120px] pointer-events-none z-0"></div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 md:mt-16 relative z-10">
        
        {/* Page Header */}
        <div className="mb-12">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-700 font-semibold mb-4 transition-colors group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            Dashboard
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#c5df8b] to-[#8bbb27] flex items-center justify-center shadow-[0_8px_24px_rgba(139,187,39,0.3)]">
              <Target className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">Life Goals</h1>
              <p className="text-slate-500 font-medium mt-0.5">Track your ambitions, one milestone at a time</p>
            </div>
          </div>
        </div>

        {/* Short-term Goals Section */}
        <div className="mb-16">
          <GoalSection
            title="Short-term Goals"
            subtitle="Focus on what matters this week and month"
            icon={<ChevronRight className="text-white" size={22} />}
            tabs={TABS_SHORT}
            goals={goals}
            activeTab={shortTab}
            onTabChange={setShortTab}
            onAdd={handleAdd}
            onToggle={handleToggle}
            onDelete={handleDelete}
            accentFrom="from-[#c5df8b]"
            accentTo="to-[#a4cc49]"
          />
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-16">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#c5df8b]/40 to-transparent"></div>
          <div className="flex items-center gap-2 px-5 py-2 bg-white/50 backdrop-blur-md rounded-full border border-white/80 shadow-sm">
            <Sparkles size={14} className="text-[#b4d455]" />
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Big Picture</span>
            <Sparkles size={14} className="text-[#b4d455]" />
          </div>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#c5df8b]/40 to-transparent"></div>
        </div>

        {/* Long-term Goals Section */}
        <GoalSection
          title="Long-term Goals"
          subtitle="Your quarterly milestones and annual ambitions"
          icon={<Trophy className="text-white" size={22} />}
          tabs={TABS_LONG}
          goals={goals}
          activeTab={longTab}
          onTabChange={setLongTab}
          onAdd={handleAdd}
          onToggle={handleToggle}
          onDelete={handleDelete}
          accentFrom="from-[#a4cc49]"
          accentTo="to-[#7da82b]"
        />

      </div>
    </div>
  );
}