import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Paintbrush, Flower2, TrendingUp, CheckCircle2, Edit3, Plus, X, Target, Code, BookOpen, Cloud, Server, Terminal, GitBranch, Shield, Users, Mic, FolderCode, FileText, Hammer, Brain, Rocket, Search, Repeat, Layout, PenTool, Dumbbell, Apple, Moon, ClipboardList, MessageCircle, Sparkles, ArrowRight, BarChart3 } from 'lucide-react';
import { apiFetch } from "../../utils/api";
import { getToken } from "../../utils/authToken";
import { useNavigate } from 'react-router-dom';
import MathLoader from '../../components/MathLoader';
import DashboardNav from '../../components/DashboardNav';
import { useTheme } from '../../context/ThemeContext';

import { API_BASE } from '../../config';
const API = API_BASE;

/* ── Icon resolver ── */
const ICON_MAP = {
  target: Target, code: Code, 'book-open': BookOpen, cloud: Cloud, server: Server,
  terminal: Terminal, 'git-branch': GitBranch, shield: Shield, users: Users, mic: Mic,
  'folder-code': FolderCode, 'file-text': FileText, hammer: Hammer, brain: Brain,
  rocket: Rocket, search: Search, repeat: Repeat, layout: Layout, 'pen-tool': PenTool,
  'check-circle': CheckCircle2, dumbbell: Dumbbell, apple: Apple, moon: Moon,
  'clipboard-list': ClipboardList, 'message-circle': MessageCircle, heart: Heart,
  brush: Paintbrush, flower: Flower2, trend: TrendingUp,
};

function getGoalIcon(templateId, index) {
  const fallbackIcons = [Target, Rocket, Brain, Code, BookOpen, Sparkles];
  const FallbackIcon = fallbackIcons[index % fallbackIcons.length];
  return <FallbackIcon color="var(--text-name)" size={26} strokeWidth={2.2} />;
}

/* ── Color palette for goal orbs ── */
const ORB_COLORS = [
  { bg: 'radial-gradient(circle at 30% 30%, #b4fc5d, #e7ffe0)', border: '#7ab648' },
  { bg: 'radial-gradient(circle at 30% 30%, #fdfdc8, #fbfff0)', border: '#c5df8b' },
  { bg: 'radial-gradient(circle at 30% 30%, #ffffff, #f0fdf0)', border: '#a4cc49' },
  { bg: 'radial-gradient(circle at 30% 30%, #d8f553, #f5ffc4)', border: '#8ea73e' },
  { bg: 'radial-gradient(circle at 30% 30%, #c8f5d0, #e0ffe5)', border: '#4aa02c' },
  { bg: 'radial-gradient(circle at 30% 30%, #e8e0ff, #f5f0ff)', border: '#ab47bc' },
];

export default function GoalUniverse() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [intents, setIntents] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredGoal, setHoveredGoal] = useState(null);

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().toLocaleString('default', { month: 'long' });
  const [isEditingFocus, setIsEditingFocus] = useState(false);
  const [focusTitle, setFocusTitle] = useState("Deep Vitality & Nutrition");
  const [focusDesc, setFocusDesc] = useState(`prioritize regenerative rest and functional fuel this ${currentMonth}.`);
  const [focusImage, setFocusImage] = useState("https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80");
  const [isHoveringPic, setIsHoveringPic] = useState(false);

  const [scale, setScale] = useState(1);
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w < 500) setScale(w / 550);
      else setScale(1);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setFocusImage(url);
    }
  };

  const getUserInitials = () => {
    if (!userProfile) return '?';
    if (userProfile.name) {
      const parts = userProfile.name.trim().split(/\s+/);
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return parts[0][0].toUpperCase();
    }
    if (userProfile.email) return userProfile.email.charAt(0).toUpperCase();
    return '?';
  };

  useEffect(() => {
    if (!getToken()) return;
    const headers = { "Authorization": `Bearer ${token}` };

    Promise.all([
      apiFetch(`${API}/intents/stats`, { headers }).then(r => r.json()),
      apiFetch(`${API}/profile`, { headers }).then(r => r.json())
    ]).then(([intentData, profileData]) => {
      if (Array.isArray(intentData)) setIntents(intentData);
      if (profileData && !profileData.error) setUserProfile(profileData);
    }).catch(err => {
      console.error('GoalUniverse fetch error:', err);
    }).finally(() => setLoading(false));
  }, []);

  // Calculate global progress across all intents
  const globalStats = intents.reduce((acc, i) => {
    acc.totalTasks += i.stats?.totalTasks || 0;
    acc.completedTasks += i.stats?.completedTasks || 0;
    acc.completedMinutes += i.stats?.completedMinutes || 0;
    return acc;
  }, { totalTasks: 0, completedTasks: 0, completedMinutes: 0 });
  const globalProgress = globalStats.totalTasks > 0
    ? Math.round((globalStats.completedTasks / globalStats.totalTasks) * 100)
    : 0;

  if (loading) {
    return (
      <div style={{
        width: '100%', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-page)',
        fontFamily: "'Inter', sans-serif"
      }}>
        <MathLoader text="Loading your universe..." />
      </div>
    );
  }

  return (
    <div style={{
      position: 'relative', width: '100%', minHeight: '100vh', overflow: 'hidden',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between',
      padding: '60px 0 40px 0',
      background: 'var(--bg-page)', transition: 'background-color 0.5s',
      fontFamily: "'Inter', sans-serif"
    }}>
      {/* Shared Nav */}
      <div style={{ position: 'relative', zIndex: 30, width: '100%' }}>
        <DashboardNav />
      </div>

      {/* Add Goal Button */}
      <div style={{ position: 'absolute', top: 88, right: 40, zIndex: 30 }}>
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/goals/new')}
          style={{ 
            background: 'var(--accent)', border: 'none', 
            padding: '12px 24px', borderRadius: 24, cursor: 'pointer', 
            fontWeight: 700, color: 'var(--bg-primary)', boxShadow: 'var(--shadow-md)', 
            transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 14
          }}
        >
          <Plus size={18} strokeWidth={2.5} /> New Goal
        </motion.button>
      </div>

      {/* Top Header */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 10, flexShrink: 0 }}>
        <h1 style={{ fontSize: 56, letterSpacing: '-2px', color: 'var(--text-heading)', margin: 0 }}>
          Your Goals <span style={{ fontStyle: 'italic', color: 'var(--accent)' }}>Universe</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, maxWidth: 380, margin: '16px auto', lineHeight: 1.6, fontWeight: 500 }}>
          {intents.length > 0
            ? `${intents.length} active goal${intents.length !== 1 ? 's' : ''} orbiting your core. Every orbit brings you closer to your center.`
            : 'Start your journey. Add your first goal and let AI craft a personalized plan for you.'
          }
        </p>
      </div>

      {/* Orbit System */}
      <div style={{
        position: 'relative', flex: 1, width: '100%', minHeight: 550, 
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5, transform: `translateY(-10px) scale(${scale})`
      }}>
         {/* The 0x0 centering origin */}
         <div style={{ position: 'relative', width: 0, height: 0 }}>
           <motion.div
             animate={{ rotate: 360 }}
             transition={{ repeat: Infinity, duration: 120, ease: "linear" }}
             style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
           >
              {/* The dashed orbit rings */}
              {intents.length > 0 && (
                <>
                  <div style={{ position: 'absolute', width: 300, height: 300, border: '1.5px dashed var(--border-glass)', borderRadius: '50%', transform: 'translate(-50%, -50%)' }} />
                  <div style={{ position: 'absolute', width: 480, height: 480, border: '1.5px dashed var(--border-glass)', borderRadius: '50%', transform: 'translate(-50%, -50%)' }} />
                </>
              )}
              
              {/* The Goal Nodes */}
              {intents.map((intent, i) => {
                 const radius = i % 2 === 0 ? 150 : 240;
                 const angleDeg = (i * (360 / Math.max(intents.length, 1))) + 45;
                 const angleRad = angleDeg * (Math.PI / 180);
                 const x = Math.cos(angleRad) * radius;
                 const y = Math.sin(angleRad) * radius;
                 const colors = ORB_COLORS[i % ORB_COLORS.length];
                 const progress = intent.stats?.progress || 0;
                 const isHovered = hoveredGoal === intent._id;

                 return (
                   <div key={intent._id} style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ repeat: Infinity, duration: 120, ease: "linear" }}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}
                        onClick={() => navigate(`/goals/${intent._id}`)}
                        onHoverStart={() => setHoveredGoal(intent._id)}
                        onHoverEnd={() => setHoveredGoal(null)}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                      >
                         {/* Node Bubble with progress ring */}
                         <div style={{ position: 'relative' }}>
                           {/* Progress ring SVG */}
                           <svg
                             width={i % 2 === 0 ? 128 : 98}
                             height={i % 2 === 0 ? 128 : 98}
                             style={{ position: 'absolute', top: -4, left: -4, transform: 'rotate(-90deg)' }}
                           >
                             <circle
                               cx={(i % 2 === 0 ? 128 : 98) / 2}
                               cy={(i % 2 === 0 ? 128 : 98) / 2}
                               r={(i % 2 === 0 ? 128 : 98) / 2 - 4}
                               fill="none"
                               stroke="var(--border-glass)"
                               strokeWidth="3"
                             />
                             <motion.circle
                               cx={(i % 2 === 0 ? 128 : 98) / 2}
                               cy={(i % 2 === 0 ? 128 : 98) / 2}
                               r={(i % 2 === 0 ? 128 : 98) / 2 - 4}
                               fill="none"
                               stroke="var(--accent)"
                               strokeWidth="3"
                               strokeLinecap="round"
                               strokeDasharray={2 * Math.PI * ((i % 2 === 0 ? 128 : 98) / 2 - 4)}
                               initial={{ strokeDashoffset: 2 * Math.PI * ((i % 2 === 0 ? 128 : 98) / 2 - 4) }}
                               animate={{ strokeDashoffset: 2 * Math.PI * ((i % 2 === 0 ? 128 : 98) / 2 - 4) * (1 - progress / 100) }}
                               transition={{ duration: 1.2, delay: i * 0.15, ease: 'easeOut' }}
                             />
                           </svg>
                           <div style={{
                             width: i % 2 === 0 ? 120 : 90, 
                             height: i % 2 === 0 ? 120 : 90, 
                             borderRadius: '50%',
                             background: 'var(--bg-card)',
                             border: '1px solid var(--border-card)',
                             display: 'flex', alignItems: 'center', justifyContent: 'center',
                             boxShadow: isHovered 
                               ? 'var(--shadow-xl)' 
                               : 'var(--shadow-md)',
                             transition: 'box-shadow 0.3s'
                           }}>
                             {getGoalIcon(intent.templateId, i)}
                           </div>
                         </div>
                         
                         {/* Pill Label */}
                         <div style={{
                           marginTop: -16, padding: '8px 14px', background: 'var(--bg-card-solid)', borderRadius: 20,
                           boxShadow: isHovered 
                             ? 'var(--shadow-lg)' 
                             : 'var(--shadow-md)', 
                           display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden',
                           minWidth: 80, maxWidth: 140, transition: 'box-shadow 0.3s'
                         }}>
                           <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.2px', textAlign: 'center', lineHeight: 1.3, wordBreak: 'break-word' }}>
                             {intent.title}
                           </span>
                           {/* Progress bar */}
                           <div style={{ height: 4, background: 'var(--border-glass)', borderRadius: 2, marginTop: 8, width: '100%' }}>
                             <motion.div 
                               initial={{ width: 0 }} 
                               animate={{ width: `${progress}%` }} 
                               transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                               style={{ height: '100%', background: 'var(--accent)', borderRadius: 2 }} 
                             />
                           </div>
                         </div>
                      </motion.div>
                   </div>
                 );
              })}

              {/* Empty state: "Add Goal" hint orbit node */}
              {intents.length === 0 && (
                <div style={{ position: 'absolute', left: 150, top: 0, width: 0, height: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ repeat: Infinity, duration: 120, ease: "linear" }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}
                    onClick={() => navigate('/goals/new')}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div style={{
                      width: 100, height: 100, borderRadius: '50%',
                      background: 'var(--bg-card)',
                      border: '2px dashed var(--border-card)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: 'var(--shadow-sm)'
                    }}>
                      <Plus size={32} color="var(--accent)" strokeWidth={2} />
                    </div>
                    <div style={{
                      marginTop: -12, padding: '8px 16px', background: 'var(--bg-primary)', borderRadius: 20,
                      boxShadow: 'var(--shadow-sm)'
                    }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)' }}>Add First Goal</span>
                    </div>
                  </motion.div>
                </div>
              )}
           </motion.div>

            {/* Core Self fixed in center */}
            <div style={{
              position: 'absolute', transform: 'translate(-50%, -50%)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10
            }}>
                <div style={{
                   width: 90, height: 90, borderRadius: '50%', padding: 5, background: 'var(--bg-card)',
                   boxShadow: 'var(--shadow-lg)'
                }}>
                  {userProfile && userProfile.avatar ? (
                    <img src={userProfile.avatar} referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} alt="Core Self" />
                  ) : (
                    <div style={{ 
                      width: '100%', height: '100%', borderRadius: '50%', 
                      background: 'var(--accent)', 
                      display: 'flex', alignItems: 'center', justifyContent: 'center' 
                    }}>
                      <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--bg-page)', letterSpacing: '-0.5px' }}>{getUserInitials()}</span>
                    </div>
                  )}
                </div>
                <div style={{ marginTop: 12, fontSize: 10, fontWeight: 800, color: 'var(--text-secondary)', letterSpacing: '1px' }}>CORE SELF</div>
            </div>
         </div>
      </div>

      {/* Bottom dashboard metrics */}
      <div className="flex flex-col lg:flex-row items-center lg:items-stretch relative z-20 w-[90%] max-w-[900px] shrink-0 gap-6 mb-8 mt-4">
         {/* Progress card */}
         <div className="w-full lg:w-[280px] shrink-0" style={{
           background: 'var(--bg-card-solid)', backdropFilter: 'blur(10px)',
           borderRadius: 32, padding: 32, boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border-card)'
         }}>
            <div style={{ background: 'var(--accent-bg)', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 color="var(--accent)" size={20} />
            </div>
            <h3 style={{ marginTop: 24, color: 'var(--text-heading)', fontSize: 16, fontWeight: 700 }}>Overall Progress</h3>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 12 }}>
               <span style={{ fontSize: 48, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-1.5px' }}>{globalProgress}%</span>
               <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>
                 {globalStats.completedTasks} of {globalStats.totalTasks} tasks
               </span>
            </div>
            {globalStats.completedMinutes > 0 && (
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <BarChart3 size={14} color="var(--accent)" />
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)' }}>
                  {Math.round(globalStats.completedMinutes / 60)}h invested
                </span>
              </div>
            )}
         </div>

         {/* Focus of the month */}
         <div className="flex-1 flex flex-col sm:flex-row items-center sm:justify-between w-full gap-6 sm:gap-0" style={{
           background: 'var(--accent)', 
           borderRadius: 32, padding: '28px 32px',
           boxShadow: 'var(--shadow-xl)'
         }}>
            <div style={{ paddingRight: 24, width: '100%' }}>
               <h3 style={{ color: 'var(--bg-primary)', fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>Focus of the Month</h3>
               {isEditingFocus ? (
                 <div style={{ marginTop: 12 }}>
                   <input 
                     value={focusTitle} 
                     onChange={e => setFocusTitle(e.target.value)} 
                     style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: 'none', background: 'rgba(0,0,0,0.1)', color: 'var(--bg-primary)', fontWeight: 700, outline: 'none', marginBottom: 8, boxSizing: 'border-box' }}
                     placeholder="Focus Title"
                   />
                   <textarea 
                     value={focusDesc} 
                     onChange={e => setFocusDesc(e.target.value)} 
                     style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: 'none', background: 'rgba(0,0,0,0.1)', color: 'var(--bg-primary)', fontSize: 14, minHeight: 60, outline: 'none', resize: 'vertical', marginBottom: 8, boxSizing: 'border-box' }}
                     placeholder="Focus Description"
                   />
                   <button onClick={() => setIsEditingFocus(false)} style={{
                     marginTop: 8, background: 'var(--bg-primary)', color: 'var(--accent)', border: 'none', borderRadius: 20, 
                     padding: '8px 20px', cursor: 'pointer', fontWeight: 600, fontSize: 13
                   }}>
                     Save Focus
                   </button>
                 </div>
               ) : (
                 <>
                   <p style={{ color: 'var(--bg-primary)', marginTop: 12, lineHeight: 1.5, fontSize: 14, fontWeight: 500, opacity: 0.9 }}>
                      "{focusTitle}" — {focusDesc}
                   </p>
                   <button style={{
                     marginTop: 24, background: 'var(--bg-primary)', color: 'var(--accent)', border: 'none', borderRadius: 24, 
                     padding: '12px 24px', cursor: 'pointer', fontWeight: 600, fontSize: 14,
                     transition: 'all 0.2s'
                   }}
                   onClick={() => setIsEditingFocus(true)}
                   >
                     Adjust Focus
                   </button>
                 </>
               )}
            </div>
            <div 
              style={{ position: 'relative', cursor: 'pointer', display: 'flex', flexShrink: 0 }}
              onMouseEnter={() => setIsHoveringPic(true)}
              onMouseLeave={() => setIsHoveringPic(false)}
            >
               <input 
                 type="file" 
                 accept="image/*" 
                 onChange={handleImageUpload} 
                 style={{ display: 'none' }} 
                 id="focus-image-upload" 
               />
               <label htmlFor="focus-image-upload" style={{ display: 'block', cursor: 'pointer', margin: 0 }}>
                 <img 
                   src={focusImage} 
                   style={{ borderRadius: 20, width: 200, height: 140, objectFit: 'cover', boxShadow: '0 20px 30px rgba(0,0,0,0.2)', display: 'block' }} 
                   alt="Monthly Focus" 
                   onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80"; }}
                 />
                 {isHoveringPic && (
                   <div style={{
                     position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
                     color: 'rgba(255,255,255,0.8)', borderRadius: 20, 
                     display: 'flex', alignItems: 'center', justifyContent: 'center',
                     transition: 'all 0.2s', background: 'rgba(0,0,0,0.3)'
                   }}>
                     <Edit3 size={28} />
                   </div>
                 )}
               </label>
            </div>
         </div>
      </div>

    </div>
  );
}
