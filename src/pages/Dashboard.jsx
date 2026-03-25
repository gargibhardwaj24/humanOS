import { useState, useEffect, useRef } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { LogOut, Palette, Target, Flag, Sparkles, ArrowRight, CheckCircle, XCircle, TrendingUp, Clock } from "lucide-react";

import moodImg from "../assets/mood.png";
import focusImg from "../assets/bullseye.png";
import goalsImg from "../assets/goal.png";
import visionImg from "../assets/star.png";

export default function Dashboard() {
  const nav = useNavigate();
  const [focusStats, setFocusStats] = useState({ completed: 0, abandoned: 0, totalMinutes: 0 });
  const [moodCount, setMoodCount] = useState(0);

  useEffect(() => {
    // Fetch today's focus sessions
    const fetchFocusStats = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/focus?today=true");
        if (res.ok) {
          const data = await res.json();
          const completed = data.filter(s => s.status === 'completed').length;
          const abandoned = data.filter(s => s.status === 'abandoned').length;
          const totalMinutes = data.filter(s => s.status === 'completed').reduce((acc, s) => acc + s.duration, 0);
          setFocusStats({ completed, abandoned, totalMinutes });
        }
      } catch (err) {
        console.error("Failed to fetch focus stats:", err);
      }
    };

    // Fetch this month's mood entries
    const fetchMoodStats = async () => {
      try {
        const now = new Date();
        const res = await fetch(`http://localhost:5000/api/entries?month=${now.getMonth() + 1}&year=${now.getFullYear()}`);
        if (res.ok) {
          const data = await res.json();
          setMoodCount(data.length);
        }
      } catch (err) {
        console.error("Failed to fetch mood stats:", err);
      }
    };

    fetchFocusStats();
    fetchMoodStats();
  }, []);

  const navLinks = [
    { to: "/dashboard", label: "Home" },
    { to: "/mood", label: "Mood" },
    { to: "/focus", label: "Focus" },
    { to: "/goals", label: "Goals" },
  ];

  const featureCards = [
    { label: "Mood", icon: moodImg, route: "/mood", description: "Track your daily emotions", color: "from-[#F9E4C8] to-[#F5D0A9]", iconBg: "bg-orange-100", lucideIcon: <Palette className="text-orange-400" size={20} /> },
    { label: "Focus", icon: focusImg, route: "/focus", description: "Deep work sessions", color: "from-[#D2EBA1] to-[#B4D455]", iconBg: "bg-green-100", lucideIcon: <Target className="text-green-600" size={20} /> },
    { label: "Goals", icon: goalsImg, route: "/goals", description: "Set & achieve your targets", color: "from-[#C8DCFA] to-[#A9C4F5]", iconBg: "bg-blue-100", lucideIcon: <Flag className="text-blue-500" size={20} /> },
    { label: "Vision", icon: visionImg, route: "/vision", description: "Your bigger picture", color: "from-[#F5D5F0] to-[#E8B8E2]", iconBg: "bg-purple-100", lucideIcon: <Sparkles className="text-purple-500" size={20} /> },
  ];

  const formatTime = (minutes) => {
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f0f8e3] to-[#e4f1cd] font-sans relative overflow-hidden">

      {/* Background blobs */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/60 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#BED773]/20 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute bottom-40 -left-40 w-96 h-96 bg-[#E2F4C6]/40 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute top-1/2 right-20 w-64 h-64 bg-[#d2eba1]/20 rounded-full blur-[80px] pointer-events-none z-0"></div>

      {/* Navigation Bar */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-8 md:pt-12">
        <div className="flex items-center justify-between">
          <nav className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-full px-2 py-2 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex items-center gap-1">
            {navLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${
                    isActive
                      ? "bg-[#c5df8b] text-white shadow-md"
                      : "text-slate-500 hover:text-slate-800 hover:bg-white/60"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/";
            }}
            className="p-3 bg-white/50 backdrop-blur-xl border border-white/60 rounded-full shadow-sm hover:bg-red-50 hover:border-red-200 transition-all group"
            title="Logout"
          >
            <LogOut size={20} className="text-slate-400 group-hover:text-red-500 transition-colors" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 md:mt-16">

        {/* Hero Header */}
        <div className="mb-10 md:mb-14">
          <h1 className="text-4xl sm:text-5xl font-black text-slate-800 tracking-tight leading-tight">
            Good {new Date().getHours() < 12 ? "Morning" : new Date().getHours() < 17 ? "Afternoon" : "Evening"} 👋
          </h1>
          <p className="text-slate-500 font-medium text-lg mt-2">Here's an overview of your day.</p>
        </div>

        {/* Stats Row — Visual Rich Cards */}
        {(() => {
          const totalSessions = focusStats.completed + focusStats.abandoned;
          const successRate = totalSessions > 0 ? Math.round((focusStats.completed / totalSessions) * 100) : 0;
          const focusGoalMinutes = 240; // 4h daily goal
          const focusProgress = Math.min(100, Math.round((focusStats.totalMinutes / focusGoalMinutes) * 100));
          const moodGoal = 30; // monthly mood entries goal
          const moodProgress = Math.min(100, Math.round((moodCount / moodGoal) * 100));
          // SVG donut helper
          const donutRadius = 40;
          const donutCircumference = 2 * Math.PI * donutRadius;

          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-10 md:mb-14">

              {/* Card 1: Session Success Rate — Donut Chart */}
              <div className="bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-[28px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] group hover:shadow-xl transition-all relative overflow-hidden">
                <div className="absolute -top-8 -right-8 w-24 h-24 bg-green-200/30 rounded-full blur-2xl"></div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Success Rate</p>
                <div className="flex items-center justify-center mb-4">
                  <svg width="110" height="110" viewBox="0 0 100 100" className="drop-shadow-sm -rotate-90">
                    <circle cx="50" cy="50" r={donutRadius} fill="none" stroke="#e2e8f0" strokeWidth="10" opacity="0.5" />
                    <circle
                      cx="50" cy="50" r={donutRadius} fill="none"
                      stroke="url(#greenGrad)" strokeWidth="10" strokeLinecap="round"
                      strokeDasharray={donutCircumference}
                      strokeDashoffset={donutCircumference - (donutCircumference * successRate / 100)}
                      className="transition-all duration-1000"
                    />
                    <defs>
                      <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#a4cc49" />
                        <stop offset="100%" stopColor="#6b9e1f" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-black text-slate-800">{successRate}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#a4cc49] inline-block"></span> Done {focusStats.completed}</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-300 inline-block"></span> Left {focusStats.abandoned}</span>
                </div>
              </div>

              {/* Card 2: Focus Time — Progress Bar + Big Number */}
              <div className="bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-[28px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] group hover:shadow-xl transition-all relative overflow-hidden">
                <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-[#d2eba1]/30 rounded-full blur-2xl"></div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Focus Time</p>
                  <div className="w-8 h-8 rounded-full bg-[#f0f8e3] flex items-center justify-center">
                    <Clock className="text-[#8fa747]" size={16} />
                  </div>
                </div>
                <p className="text-4xl font-black text-slate-800 mt-3 mb-1">{formatTime(focusStats.totalMinutes)}</p>
                <p className="text-xs text-slate-400 font-medium mb-4">of {formatTime(focusGoalMinutes)} daily goal</p>
                <div className="w-full h-3 bg-slate-100/80 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#c5df8b] to-[#6b9e1f] transition-all duration-1000"
                    style={{ width: `${focusProgress}%` }}
                  ></div>
                </div>
                <p className="text-right text-xs font-bold text-[#8fa747] mt-2">{focusProgress}%</p>
              </div>

              {/* Card 3: Today's Sessions — Mini Bar Chart */}
              <div className="bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-[28px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] group hover:shadow-xl transition-all relative overflow-hidden">
                <div className="absolute -top-8 -left-8 w-24 h-24 bg-[#BED773]/20 rounded-full blur-2xl"></div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Sessions</p>
                </div>
                <p className="text-4xl font-black text-slate-800 mt-1 mb-4">{totalSessions}</p>
                {/* Mini bar chart visualization */}
                <div className="flex items-end gap-2 h-16">
                  {[focusStats.completed, focusStats.abandoned].map((val, i) => {
                    const maxVal = Math.max(focusStats.completed, focusStats.abandoned, 1);
                    const barH = Math.max(8, (val / maxVal) * 100);
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                        <div
                          className={`w-full rounded-lg transition-all duration-700 ${i === 0 ? 'bg-gradient-to-t from-[#6b9e1f] to-[#c5df8b]' : 'bg-gradient-to-t from-red-400 to-red-200'}`}
                          style={{ height: `${barH}%` }}
                        ></div>
                        <span className="text-[10px] font-bold text-slate-400">{i === 0 ? '✓' : '✗'}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between mt-3 text-xs font-bold text-slate-400">
                  <span>Completed</span>
                  <span>Abandoned</span>
                </div>
              </div>

              {/* Card 4: Mood Tracker — Donut + Count */}
              <div className="bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-[28px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] group hover:shadow-xl transition-all relative overflow-hidden">
                <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-orange-100/40 rounded-full blur-2xl"></div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mood Entries</p>
                  <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center">
                    <TrendingUp className="text-orange-500" size={16} />
                  </div>
                </div>
                <div className="flex items-center gap-5 mt-3">
                  <svg width="80" height="80" viewBox="0 0 100 100" className="drop-shadow-sm -rotate-90 shrink-0">
                    <circle cx="50" cy="50" r={donutRadius} fill="none" stroke="#fde8d0" strokeWidth="10" opacity="0.6" />
                    <circle
                      cx="50" cy="50" r={donutRadius} fill="none"
                      stroke="url(#orangeGrad)" strokeWidth="10" strokeLinecap="round"
                      strokeDasharray={donutCircumference}
                      strokeDashoffset={donutCircumference - (donutCircumference * moodProgress / 100)}
                      className="transition-all duration-1000"
                    />
                    <defs>
                      <linearGradient id="orangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fb923c" />
                        <stop offset="100%" stopColor="#f97316" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div>
                    <p className="text-3xl font-black text-slate-800">{moodCount}</p>
                    <p className="text-xs text-slate-400 font-medium">of {moodGoal} this month</p>
                    <p className="text-xs font-bold text-orange-500 mt-1">{moodProgress}% tracked</p>
                  </div>
                </div>
              </div>

            </div>
          );
        })()}

        {/* Feature Navigation Cards */}
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-slate-800 mb-6">Quick Access</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {featureCards.map((card, i) => (
            <div
              key={card.label}
              onClick={() => nav(card.route)}
              className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-[28px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] cursor-pointer group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
            >
              {/* Subtle gradient accent */}
              <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${card.color} rounded-full opacity-30 blur-2xl group-hover:opacity-50 transition-opacity`}></div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-5">
                  <div className="w-14 h-14 bg-[#f0f8e3] rounded-2xl flex items-center justify-center shadow-sm border border-white/80 group-hover:scale-110 transition-transform">
                    <img src={card.icon} alt={card.label} className="w-8 h-8 object-contain" />
                  </div>
                  <ArrowRight size={20} className="text-slate-300 group-hover:text-[#a4cc49] group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-1">{card.label}</h3>
                <p className="text-sm text-slate-400 font-medium">{card.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Motivational Footer Card */}
        <div className="mt-10 md:mt-14 bg-gradient-to-br from-[#c5df8b] to-[#a4cc49] p-8 sm:p-10 rounded-[40px] shadow-[0_10px_40px_rgba(164,204,73,0.3)] text-white relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl sm:text-3xl font-black mb-2">Keep showing up. 🌱</h3>
              <p className="text-white/80 font-medium text-base sm:text-lg max-w-lg">
                Small daily improvements compound into incredible results. Track your mood, stay focused, and keep building the life you want.
              </p>
            </div>
            <button
              onClick={() => nav("/focus")}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold px-8 py-4 rounded-2xl border border-white/30 shadow-sm transition-all shrink-0 flex items-center gap-2 hover:-translate-y-0.5"
            >
              Start Focusing <ArrowRight size={20} />
            </button>
          </div>
        </div>

      </div>

      {/* ─── Footer Branding ─── */}
      <FooterBranding />
    </div>
  );
}

/* ─── Footer Branding Component with scroll-triggered rise animation ─── */
function FooterBranding() {
  const footerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.15 }
    );
    if (footerRef.current) observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={footerRef} className="relative z-10 mt-16">
      {/* Themed footer area */}
      <div className="relative overflow-hidden pt-10 pb-12 bg-gradient-to-b from-transparent via-[#d6e8b0]/30 to-[#c5df8b]/25">
        {/* Subtle glow accents */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-48 bg-[#b4d455]/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-[#a4cc49]/8 rounded-full blur-[80px] pointer-events-none"></div>

        {/* Giant "humanOS" text — slow rise animation */}
        <div className="relative flex items-center justify-center overflow-hidden select-none" style={{ height: '180px' }}>
          <span
            style={{
              fontSize: 'clamp(100px, 15vw, 220px)',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              background: 'linear-gradient(180deg, rgba(100,150,20,0.35) 0%, rgba(139,187,39,0.18) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              userSelect: 'none',
              transform: isVisible ? 'translateY(0)' : 'translateY(80px)',
              opacity: isVisible ? 1 : 0,
              transition: 'transform 1.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 2s ease',
            }}
          >
            humanOS
          </span>

          {/* Bottom 30% blur/fade mask */}
          <div
            className="absolute bottom-0 left-0 w-full pointer-events-none"
            style={{
              height: '30%',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              maskImage: 'linear-gradient(to bottom, transparent 0%, black 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 100%)',
              background: 'linear-gradient(to bottom, transparent 0%, rgba(228,241,205,0.6) 40%, rgba(228,241,205,0.95) 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}