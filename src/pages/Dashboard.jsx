import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { Bell, Settings, ArrowRight, Zap } from "lucide-react";

const API_BASE = "http://localhost:5000/api";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function Dashboard() {
  const nav = useNavigate();
  const [userName, setUserName] = useState("User");
  const [moodEntries, setMoodEntries] = useState([]);
  const [focusSessions, setFocusSessions] = useState([]);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    fetch(`${API_BASE}/profile`, { headers })
      .then((r) => r.json())
      .then((d) => { if (d.name) setUserName(d.name); })
      .catch(() => {});

    const now = new Date();
    fetch(`${API_BASE}/entries?month=${now.getMonth() + 1}&year=${now.getFullYear()}`, { headers })
      .then((r) => r.json())
      .then((d) => setMoodEntries(Array.isArray(d) ? d : []))
      .catch(() => {});

    fetch(`${API_BASE}/focus`, { headers })
      .then((r) => r.json())
      .then((d) => setFocusSessions(Array.isArray(d) ? d : []))
      .catch(() => {});

    fetch(`${API_BASE}/goals?category=yearly&parentId=null`, { headers })
      .then((r) => r.json())
      .then((d) => setGoals(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, []);

  const todayStr = new Date().toDateString();

  const totalFocusMinutes = useMemo(
    () => focusSessions
      .filter((s) => s.status === "completed" && new Date(s.sessionDate).toDateString() === todayStr)
      .reduce((a, s) => a + (s.duration || 0), 0),
    [focusSessions, todayStr]
  );

  const todaySessions = useMemo(
    () => focusSessions.filter((s) => s.status === "completed" && new Date(s.sessionDate).toDateString() === todayStr).length,
    [focusSessions, todayStr]
  );

  const completedGoals = useMemo(
    () => goals.filter((g) => g.completed).length,
    [goals]
  );
  const successRate = goals.length > 0 ? Math.round((completedGoals / goals.length) * 100) : 0;

  const todayMoodEntries = useMemo(
    () => moodEntries.filter((e) => new Date(e.entryDate).toDateString() === todayStr),
    [moodEntries, todayStr]
  );

  const moodGroups = useMemo(() => {
    const positiveIds = ["great", "good", "neutral"];
    const negativeIds = ["bad", "awful"];
    let pos = 0, neg = 0;
    moodEntries.forEach((e) => {
      const id = (e.moodId || "").toLowerCase();
      if (negativeIds.includes(id)) neg++;
      else pos++;
    });
    const total = moodEntries.length;
    const posPercent = total > 0 ? Math.round((pos / total) * 100) : 0;
    const negPercent = total > 0 ? Math.round((neg / total) * 100) : 0;
    return {
      segments: [
        { id: "positive", label: "Positive", color: "#6b9e1f", count: pos, percent: posPercent },
        { id: "negative", label: "Negative", color: "#e07460", count: neg, percent: negPercent },
      ],
      positivePercent: posPercent,
    };
  }, [moodEntries]);

  const weeklyFocusData = useMemo(() => {
    const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    const data = days.map((d) => ({ day: d, hours: 0 }));
    focusSessions
      .filter((s) => s.status === "completed")
      .forEach((s) => {
        const d = new Date(s.sessionDate || s.createdAt || s.date);
        if (isNaN(d.getTime())) return;
        const dayIdx = (d.getDay() + 6) % 7;
        if (dayIdx >= 0 && dayIdx < 7 && data[dayIdx]) {
          data[dayIdx].hours += (s.duration || 0) / 60;
        }
      });
    return data;
  }, [focusSessions]);

  const maxFocusHours = Math.max(...weeklyFocusData.map((d) => d.hours), 1);

  const moodProgressData = useMemo(() => {
    const total = moodEntries.length;
    if (total === 0) return 0;
    const half = Math.ceil(total / 2);
    const filled = Math.min(todayMoodEntries.length, 4);
    return filled;
  }, [todayMoodEntries, moodEntries]);

  const navLinks = [
    { to: "/dashboard", label: "Home" },
    { to: "/mood", label: "Mood" },
    { to: "/focus", label: "Focus" },
    { to: "/goals", label: "Goals" },
  ];

  const quickAccess = [
    { label: "Mood", icon: "😊", color: "#a4cc49", to: "/mood" },
    { label: "Focus", icon: "⚡", color: "#6b9e1f", to: "/focus" },
    { label: "Goals", icon: "🌿", color: "#8ea73e", to: "/goals" },
    { label: "Vision", icon: "👁", color: "#5c8a1a", to: "/vision" },
  ];

  const subtitles = [
    "The mind is a garden. Let's cultivate focus and clarity tonight.",
    "Your potential is limitless. Let's make today count.",
    "Small steps lead to big changes. Keep going.",
  ];

  return (
    <div className="min-h-screen font-sans relative overflow-x-hidden" style={{ background: "linear-gradient(135deg, #f6fae8 0%, #edf5d8 30%, #e8f2cc 60%, #f0f7e0 100%)" }}>

      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/50 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#BED773]/15 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute bottom-40 -left-40 w-96 h-96 bg-[#E2F4C6]/30 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute top-1/2 right-20 w-64 h-64 bg-[#d2eba1]/15 rounded-full blur-[80px] pointer-events-none z-0"></div>

      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <div className="flex items-center justify-between">
          <span className="text-xl font-black text-slate-800 tracking-tight">humanOS</span>

          <nav className="hidden md:flex items-center gap-1 bg-white/40 backdrop-blur-xl border border-white/50 rounded-full px-2 py-1.5 shadow-sm">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                    isActive
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button className="w-10 h-10 bg-white/50 backdrop-blur-xl border border-white/50 rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-all">
              <Bell size={18} className="text-slate-500" />
            </button>
            <button onClick={() => nav("/profile")} className="w-10 h-10 bg-white/50 backdrop-blur-xl border border-white/50 rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-all">
              <Settings size={18} className="text-slate-500" />
            </button>
            <button onClick={() => nav("/profile")} className="w-10 h-10 bg-[#c5df8b] rounded-full flex items-center justify-center shadow-sm hover:bg-[#b4d455] transition-all">
              <span className="text-white font-bold text-sm">{userName.charAt(0).toUpperCase()}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 mt-8 pb-6">

        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-800 leading-tight">
            {getGreeting()}, <span className="italic" style={{ fontFamily: "Georgia, serif", color: "#36510aff"  }}>{userName}</span> <span className="text-2xl"></span>
          </h1>
          <p className="text-slate-500 mt-2 text-base font-medium max-w-lg">{subtitles[0]}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-10">
          <StatCard
            label="Success Rate"
            value={`${successRate}%`}
            sub={goals.length === 0 ? "No goals met yet" : `${completedGoals} of ${goals.length} goals`}
            icon={null}
            type="donut"
            donutPercent={successRate}
          />
          <StatCard
            label="Focus Time"
            value={`${totalFocusMinutes}m`}
            sub="Start your first session"
            icon="🔵"
            type="highlight"
            highlighted
          />
          <StatCard
            label="Today's Sessions"
            value={todaySessions}
            sub="Completed"
            icon="≡"
            type="plain"
          />
          <StatCard
            label="Mood Entries"
            value=""
            sub={todayMoodEntries.length >= 4 ? "Almost half-way there" : `${todayMoodEntries.length} entries today`}
            icon="😊"
            type="mood-bar"
            moodCount={todayMoodEntries.length}
          />
        </div>

        <div className="mb-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-3">
            <div>
              <span className="inline-block px-3 py-1 bg-[#e2f4c6] text-[#5c8a1a] text-xs font-bold rounded-full uppercase tracking-wider mb-2">Consistent Growth</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">Weekly Equilibrium</h2>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white/60 backdrop-blur-md border border-white/60 rounded-xl hover:bg-white transition-all shadow-sm">Export PDF</button>
              <button className="px-4 py-2 text-sm font-bold text-white bg-[#3d5a0f] rounded-xl hover:bg-[#2d4408] transition-all shadow-sm">Share Journey</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white/50 backdrop-blur-xl border border-white/50 rounded-[24px] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-800">Mood Distribution</h3>
                <button className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-sm hover:bg-white transition-all">
                  <Settings size={14} className="text-slate-400" />
                </button>
              </div>
              <div className="flex flex-col items-center">
                <MultiDonutChart segments={moodGroups.segments} centerPercent={moodGroups.positivePercent} />
                <div className="flex items-center gap-4 mt-5 flex-wrap justify-center">
                  <Legend color="#6b9e1f" label="Positive" />
                  <Legend color="#e07460" label="Negative" />
                </div>
              </div>
            </div>

            <div className="bg-white/50 backdrop-blur-xl border border-white/50 rounded-[24px] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Focus Hours</h3>
                  <p className="text-xs text-slate-400 font-medium">Deep work activity per day</p>
                </div>
                <span className="text-xs font-bold text-[#3d5a0f] bg-[#e2f4c6] px-3 py-1 rounded-full uppercase tracking-wider">This Week</span>
              </div>
              <div className="flex items-end justify-between gap-2 mt-6" style={{ height: 160 }}>
                {weeklyFocusData.map((d, i) => (
                  <div key={d.day} className="flex flex-col items-center flex-1 gap-1">
                    <div
                      className="w-full rounded-xl transition-all duration-500"
                      style={{
                        height: `${Math.max((d.hours / maxFocusHours) * 130, 8)}px`,
                        background: d.hours > 0
                          ? "linear-gradient(180deg, #3d5a0f 0%, #6b9e1f 100%)"
                          : "rgba(200,220,170,0.3)",
                        minWidth: 20,
                        maxWidth: 36,
                        margin: "0 auto",
                        borderRadius: 8,
                      }}
                    />
                    <span className="text-[10px] font-bold text-slate-400 uppercase mt-1">{d.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Quick Access</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {quickAccess.map((item) => (
              <button
                key={item.label}
                onClick={() => nav(item.to)}
                className="group bg-white/50 backdrop-blur-xl border border-white/50 rounded-2xl p-4 flex items-center gap-3 shadow-sm hover:bg-white hover:shadow-md transition-all text-left"
              >
                <span className="w-9 h-9 rounded-full flex items-center justify-center text-lg" style={{ background: `${item.color}20` }}>
                  {item.icon}
                </span>
                <span className="text-sm font-bold text-slate-700 flex-1">{item.label}</span>
                <ArrowRight size={16} className="text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all" />
              </button>
            ))}
          </div>
        </div>

        <div
          className="rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md"
          style={{
            background: "linear-gradient(135deg, #d4e8a0 0%, #c0dc70 40%, #a8cf50 100%)",
          }}
        >
          <div>
            <p className="text-xs font-bold text-[#3d5a0f]/70 uppercase tracking-widest mb-1">Keep showing up 🌿</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#2d4408] leading-snug max-w-md">
              Consistency is the secret<br />ingredient to your success.
            </h3>
          </div>
          <button
            onClick={() => nav("/focus")}
            className="px-6 py-3 bg-[#3d5a0f] text-white font-bold rounded-full shadow-lg hover:bg-[#2d4408] transition-all whitespace-nowrap text-sm"
          >
            Start Focusing
          </button>
        </div>

        <div className="flex items-center justify-center gap-6 mt-12 mb-2">
          <a href="#" className="text-sm text-[#6b9e1f] font-medium hover:underline">Privacy</a>
          <a href="#" className="text-sm text-[#6b9e1f] font-medium hover:underline">Terms</a>
          <a href="#" className="text-sm text-[#6b9e1f] font-medium hover:underline">Support</a>
        </div>

      </main>

      <FooterBranding />
    </div>
  );
}


function StatCard({ label, value, sub, icon, type, donutPercent, highlighted, moodCount }) {
  return (
    <div
      className={`rounded-[20px] p-4 sm:p-5 flex flex-col justify-between shadow-sm border transition-all ${
        highlighted
          ? "bg-[#c5df8b] border-[#b4d455]/60 text-white"
          : "bg-white/50 backdrop-blur-xl border-white/50"
      }`}
      style={{ minHeight: 140 }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className={`text-xs font-bold ${highlighted ? "text-white/90" : "text-slate-500"}`}>
          {label}
        </span>
        {icon && <span className="text-base">{icon}</span>}
      </div>

      {type === "donut" && (
        <div className="flex flex-col items-start">
          <MiniDonut percent={donutPercent || 0} size={48} />
          <span className="text-xs text-slate-400 mt-2 font-medium">{sub}</span>
        </div>
      )}

      {type === "highlight" && (
        <div>
          <span className={`text-3xl sm:text-4xl font-black ${highlighted ? "text-white" : "text-slate-800"}`}>{value}</span>
          <p className={`text-xs mt-1 font-medium ${highlighted ? "text-white/80" : "text-slate-400"}`}>{sub}</p>
        </div>
      )}

      {type === "plain" && (
        <div>
          <span className="text-3xl sm:text-4xl font-black text-slate-800">{value}</span>
          <p className="text-xs mt-1 text-slate-400 font-medium">{sub}</p>
        </div>
      )}

      {type === "mood-bar" && (
        <div>
          <div className="flex items-center gap-1 mt-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-3 flex-1 rounded-full transition-all duration-500"
                style={{
                  background: i < (moodCount || 0)
                    ? i < 2 ? "#e74c3c" : "#f39c12"
                    : "rgba(200,210,190,0.3)",
                }}
              />
            ))}
          </div>
          <p className="text-xs mt-2 text-slate-400 font-medium">{sub}</p>
        </div>
      )}
    </div>
  );
}


function MiniDonut({ percent, size = 48 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(200,210,190,0.3)" strokeWidth={4} />
      <circle
        cx={size/2} cy={size/2} r={r}
        fill="none" stroke="#6b9e1f" strokeWidth={4}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: "stroke-dashoffset 1s ease" }}
      />
      <text x={size/2} y={size/2 + 4} textAnchor="middle" fontSize={12} fontWeight="800" fill="#3d5a0f">
        {percent}%
      </text>
    </svg>
  );
}


function MultiDonutChart({ segments, centerPercent }) {
  const size = 180;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const total = segments.reduce((a, s) => a + s.count, 0);

  let accumulated = 0;
  const arcs = segments
    .filter((s) => s.count > 0)
    .map((s) => {
      const frac = total > 0 ? s.count / total : 0;
      const dashLen = frac * circ;
      const gap = circ - dashLen;
      const rotation = -90 + (accumulated / total) * 360;
      accumulated += s.count;
      return { ...s, dashLen, gap, rotation };
    });

  return (
    <div className="relative">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(200,210,190,0.25)" strokeWidth={stroke} />
        {arcs.map((arc) => (
          <circle
            key={arc.id}
            cx={size/2} cy={size/2} r={r}
            fill="none"
            stroke={arc.color}
            strokeWidth={stroke}
            strokeDasharray={`${arc.dashLen} ${arc.gap}`}
            strokeLinecap="butt"
            transform={`rotate(${arc.rotation} ${size/2} ${size/2})`}
            style={{ transition: "stroke-dasharray 1.2s ease, transform 1.2s ease" }}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black text-slate-800">{centerPercent}%</span>
        <span className="text-xs font-semibold text-slate-400">Positive</span>
      </div>
    </div>
  );
}


function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
      <span className="text-xs font-semibold text-slate-500">{label}</span>
    </div>
  );
}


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
    <div ref={footerRef} className="relative z-10 mt-4">
      <div className="relative overflow-hidden pt-10 pb-12 bg-gradient-to-b from-transparent via-[#d6e8b0]/30 to-[#c5df8b]/25">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-48 bg-[#b4d455]/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-[#a4cc49]/8 rounded-full blur-[80px] pointer-events-none"></div>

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

        <div className="text-center mt-4">
          <span className="text-xs font-medium text-slate-400">humanOS © {new Date().getFullYear()}</span>
        </div>
      </div>
    </div>
  );
}