import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Paintbrush, Flower2, TrendingUp, CheckCircle2, Edit3, Plus, X, Target, Code, BookOpen, Cloud, Server, Terminal, GitBranch, Shield, Users, Mic, FolderCode, FileText, Hammer, Brain, Rocket, Search, Repeat, Layout, PenTool, Dumbbell, Apple, Moon, ClipboardList, MessageCircle, Sparkles, ArrowRight, BarChart3 } from 'lucide-react';
import { apiFetch } from "../../utils/api";
import { useNavigate } from 'react-router-dom';
import MathLoader from '../../components/MathLoader';

const API = 'http://localhost:5000/api';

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
  return <FallbackIcon color="#2b5a1a" size={26} strokeWidth={2.2} />;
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
    const token = localStorage.getItem("token");
    if (!token) return;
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
        background: 'radial-gradient(circle at 50% 20%, #effff1 0%, #d5eed7 100%)',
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
      background: 'radial-gradient(circle at 50% 20%, #effff1 0%, #d5eed7 100%)',
      fontFamily: "'Inter', sans-serif"
    }}>
      {/* humanOS Branding */}
      <div style={{ position: 'absolute', top: 32, left: 40, fontWeight: 700, fontSize: 20, color: '#2b5a1a', letterSpacing: '-0.5px' }}>
         human<span style={{ fontWeight: 400 }}>OS</span>
      </div>

      {/* Add Goal Button */}
      <div style={{ position: 'absolute', top: 32, right: 40, zIndex: 30 }}>
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/goals/new')}
          style={{ 
            background: 'linear-gradient(135deg, #3d5a0f, #6b9e1f)', border: 'none', 
            padding: '12px 24px', borderRadius: 24, cursor: 'pointer', 
            fontWeight: 700, color: '#fff', boxShadow: '0 8px 24px rgba(61,90,15,0.25)', 
            transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 14
          }}
        >
          <Plus size={18} strokeWidth={2.5} /> New Goal
        </motion.button>
      </div>

      {/* Top Header */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 10, flexShrink: 0 }}>
        <h1 style={{ fontSize: 56, letterSpacing: '-2px', color: '#1a331a', margin: 0 }}>
          Your Goals <span style={{ fontStyle: 'italic', color: '#387c1c' }}>Universe</span>
        </h1>
        <p style={{ color: '#5b755b', fontSize: 13, maxWidth: 380, margin: '16px auto', lineHeight: 1.6, fontWeight: 500 }}>
          {intents.length > 0
            ? `${intents.length} active goal${intents.length !== 1 ? 's' : ''} orbiting your core. Every orbit brings you closer to your center.`
            : 'Start your journey. Add your first goal and let AI craft a personalized plan for you.'
          }
        </p>
      </div>

      {/* Orbit System */}
      <div style={{
        position: 'relative', flex: 1, width: '100%', minHeight: 550, 
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5, transform: 'translateY(-10px)'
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
                  <div style={{ position: 'absolute', width: 300, height: 300, border: '1.5px dashed rgba(60,140,70,0.15)', borderRadius: '50%', transform: 'translate(-50%, -50%)' }} />
                  <div style={{ position: 'absolute', width: 480, height: 480, border: '1.5px dashed rgba(60,140,70,0.1)', borderRadius: '50%', transform: 'translate(-50%, -50%)' }} />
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
                               stroke="rgba(74,160,44,0.15)"
                               strokeWidth="3"
                             />
                             <motion.circle
                               cx={(i % 2 === 0 ? 128 : 98) / 2}
                               cy={(i % 2 === 0 ? 128 : 98) / 2}
                               r={(i % 2 === 0 ? 128 : 98) / 2 - 4}
                               fill="none"
                               stroke="#4aa02c"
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
                             background: colors.bg,
                             display: 'flex', alignItems: 'center', justifyContent: 'center',
                             boxShadow: isHovered 
                               ? '0 20px 48px rgba(0,0,0,0.12)' 
                               : '0 20px 40px rgba(0,0,0,0.06)',
                             transition: 'box-shadow 0.3s'
                           }}>
                             {getGoalIcon(intent.templateId, i)}
                           </div>
                         </div>
                         
                         {/* Pill Label */}
                         <div style={{
                           marginTop: -16, padding: '8px 14px', background: '#fff', borderRadius: 20,
                           boxShadow: isHovered 
                             ? '0 12px 32px rgba(0,0,0,0.12)' 
                             : '0 8px 24px rgba(0,0,0,0.08)', 
                           display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden',
                           minWidth: 80, maxWidth: 140, transition: 'box-shadow 0.3s'
                         }}>
                           <span style={{ fontSize: 10, fontWeight: 700, color: '#1a331a', letterSpacing: '0.2px', textAlign: 'center', lineHeight: 1.3, wordBreak: 'break-word' }}>
                             {intent.title}
                           </span>
                           {/* Progress bar */}
                           <div style={{ height: 4, background: 'rgba(0,0,0,0.06)', borderRadius: 2, marginTop: 8, width: '100%' }}>
                             <motion.div 
                               initial={{ width: 0 }} 
                               animate={{ width: `${progress}%` }} 
                               transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                               style={{ height: '100%', background: '#4aa02c', borderRadius: 2 }} 
                             />
                           </div>
                           {/* Stats row */}
                           {/* <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
                             <span style={{ fontSize: 9, fontWeight: 600, color: '#94a3b8' }}>
                               {progress}% done
                             </span>
                             <span style={{ fontSize: 9, fontWeight: 600, color: '#6b9e1f' }}>
                               {intent.systemCount || 0} systems
                             </span>
                           </div> */}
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
                      background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(10px)',
                      border: '2px dashed rgba(107,158,31,0.4)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 12px 32px rgba(0,0,0,0.06)'
                    }}>
                      <Plus size={32} color="#6b9e1f" strokeWidth={2} />
                    </div>
                    <div style={{
                      marginTop: -12, padding: '8px 16px', background: '#fff', borderRadius: 20,
                      boxShadow: '0 8px 20px rgba(0,0,0,0.08)'
                    }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#3d5a0f' }}>Add First Goal</span>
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
                   width: 90, height: 90, borderRadius: '50%', padding: 5, background: '#fff',
                   boxShadow: '0 15px 35px rgba(0,80,30,0.1)'
                }}>
                  {userProfile && userProfile.avatar ? (
                    <img src={userProfile.avatar} referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} alt="Core Self" />
                  ) : (
                    <div style={{ 
                      width: '100%', height: '100%', borderRadius: '50%', 
                      background: 'linear-gradient(135deg, #c5df8b, #7ab648)', 
                      display: 'flex', alignItems: 'center', justifyContent: 'center' 
                    }}>
                      <span style={{ fontSize: 28, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>{getUserInitials()}</span>
                    </div>
                  )}
                </div>
                <div style={{ marginTop: 12, fontSize: 10, fontWeight: 800, color: '#2b5a1a', letterSpacing: '1px' }}>CORE SELF</div>
            </div>
         </div>
      </div>

      {/* Bottom dashboard metrics */}
      <div style={{
        position: 'relative', display: 'flex', gap: 24, zIndex: 20, width: '90%', maxWidth: 900, flexShrink: 0
      }}>
         {/* Progress card */}
         <div style={{
           flex: '0 0 280px', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)',
           borderRadius: 32, padding: 32, boxShadow: '0 20px 40px rgba(0,80,30,0.04)'
         }}>
            <div style={{ background: '#f0ffe8', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 color="#4aa02c" size={20} />
            </div>
            <h3 style={{ marginTop: 24, color: '#334a2e', fontSize: 16, fontWeight: 700 }}>Overall Progress</h3>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 12 }}>
               <span style={{ fontSize: 48, fontWeight: 800, color: '#1a331a', letterSpacing: '-1.5px' }}>{globalProgress}%</span>
               <span style={{ fontSize: 12, fontWeight: 500, color: '#5b755b' }}>
                 {globalStats.completedTasks} of {globalStats.totalTasks} tasks
               </span>
            </div>
            {globalStats.completedMinutes > 0 && (
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <BarChart3 size={14} color="#6b9e1f" />
                <span style={{ fontSize: 12, fontWeight: 600, color: '#6b9e1f' }}>
                  {Math.round(globalStats.completedMinutes / 60)}h invested
                </span>
              </div>
            )}
         </div>

         {/* Focus of the month */}
         <div style={{
           flex: 1, background: 'linear-gradient(135deg, #c4fa66 0%, #a4f54e 100%)', 
           borderRadius: 32, padding: '28px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
           boxShadow: '0 20px 40px rgba(130,220,50,0.2)'
         }}>
            <div style={{ paddingRight: 24, width: '100%' }}>
               <h3 style={{ color: '#2b5a1a', fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>Focus of the Month</h3>
               {isEditingFocus ? (
                 <div style={{ marginTop: 12 }}>
                   <input 
                     value={focusTitle} 
                     onChange={e => setFocusTitle(e.target.value)} 
                     style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #a4f54e', background: 'rgba(255,255,255,0.6)', color: '#2b5a1a', fontWeight: 700, outline: 'none', marginBottom: 8, boxSizing: 'border-box' }}
                     placeholder="Focus Title"
                   />
                   <textarea 
                     value={focusDesc} 
                     onChange={e => setFocusDesc(e.target.value)} 
                     style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #a4f54e', background: 'rgba(255,255,255,0.6)', color: '#447a2a', fontSize: 14, minHeight: 60, outline: 'none', resize: 'vertical', marginBottom: 8, boxSizing: 'border-box' }}
                     placeholder="Focus Description"
                   />
                   <button onClick={() => setIsEditingFocus(false)} style={{
                     marginTop: 8, background: '#2b5a1a', color: '#fff', border: 'none', borderRadius: 20, 
                     padding: '8px 20px', cursor: 'pointer', fontWeight: 600, fontSize: 13, boxShadow: '0 4px 10px rgba(40,90,20,0.3)'
                   }}>
                     Save Focus
                   </button>
                 </div>
               ) : (
                 <>
                   <p style={{ color: '#447a2a', marginTop: 12, lineHeight: 1.5, fontSize: 14, fontWeight: 500 }}>
                      "{focusTitle}" — {focusDesc}
                   </p>
                   <button style={{
                     marginTop: 24, background: '#2b5a1a', color: '#fff', border: 'none', borderRadius: 24, 
                     padding: '12px 24px', cursor: 'pointer', fontWeight: 600, fontSize: 14, boxShadow: '0 10px 20px rgba(40,90,20,0.3)',
                     transition: 'background 0.2s'
                   }}
                   onClick={() => setIsEditingFocus(true)}
                   onMouseEnter={e => e.currentTarget.style.background = '#1a331a'}
                   onMouseLeave={e => e.currentTarget.style.background = '#2b5a1a'}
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
                   style={{ borderRadius: 20, width: 200, height: 140, objectFit: 'cover', boxShadow: '0 20px 30px rgba(0,60,20,0.1)', display: 'block' }} 
                   alt="Monthly Focus" 
                   onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80"; }}
                 />
                 {isHoveringPic && (
                   <div style={{
                     position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
                     backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, 
                     display: 'flex', alignItems: 'center', justifyContent: 'center',
                     transition: 'all 0.2s'
                   }}>
                     <Edit3 color="#fff" size={28} />
                   </div>
                 )}
               </label>
            </div>
         </div>
      </div>

    </div>
  );
}
