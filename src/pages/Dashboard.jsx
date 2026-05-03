import { apiFetch } from "../utils/api";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { Bell, Settings, ArrowRight, Zap, ChevronLeft, ChevronRight } from "lucide-react";

const API_BASE = "http://localhost:5000/api";
const SERVER = "http://localhost:5000";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function Dashboard() {
  const nav = useNavigate();
  const [userName, setUserName] = useState("User");
  const [userAvatar, setUserAvatar] = useState("");
  const [moodEntries, setMoodEntries] = useState([]);
  const [focusSessions, setFocusSessions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [visionPins, setVisionPins] = useState([]);
  const [dailyMoodGoal, setDailyMoodGoal] = useState(() => {
    return parseInt(localStorage.getItem("dailyMoodGoal")) || 4;
  });

  useEffect(() => {
    localStorage.setItem("dailyMoodGoal", dailyMoodGoal);
  }, [dailyMoodGoal]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    apiFetch(`${API_BASE}/profile`, { headers })
      .then((r) => r.json())
      .then((d) => { 
        if (d.name) setUserName(d.name);
        if (d.avatar) setUserAvatar(d.avatar);
      })
      .catch(() => {});

    const now = new Date();
    apiFetch(`${API_BASE}/entries?month=${now.getMonth() + 1}&year=${now.getFullYear()}`, { headers })
      .then((r) => r.json())
      .then((d) => setMoodEntries(Array.isArray(d) ? d : []))
      .catch(() => {});

    apiFetch(`${API_BASE}/focus`, { headers })
      .then((r) => r.json())
      .then((d) => setFocusSessions(Array.isArray(d) ? d : []))
      .catch(() => {});

    apiFetch(`${API_BASE}/goals?category=yearly&parentId=null`, { headers })
      .then((r) => r.json())
      .then((d) => setGoals(Array.isArray(d) ? d : []))
      .catch(() => {});

    apiFetch(`${API_BASE}/vision`, { headers })
      .then((r) => r.json())
      .then((d) => setVisionPins(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, []);

  const todayStr = new Date().toDateString();

  const totalFocusMinutes = useMemo(
    () => focusSessions
      .filter((s) => new Date(s.sessionDate).toDateString() === todayStr)
      .reduce((a, s) => a + (s.actualDuration != null ? s.actualDuration : (s.duration || 0)), 0),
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
    const data = days.map((d) => ({ day: d, hours: 0, lastWeekHours: 0 }));

    const now = new Date();
    const currentDay = now.getDay();
    const diffToMonday = currentDay === 0 ? 6 : currentDay - 1;
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - diffToMonday);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    const lastWeekStart = new Date(weekStart);
    lastWeekStart.setDate(weekStart.getDate() - 7);
    const lastWeekEnd = new Date(weekStart);

    focusSessions
      .forEach((s) => {
        const d = new Date(s.sessionDate || s.createdAt || s.date);
        if (isNaN(d.getTime())) return;
        const dayIdx = (d.getDay() + 6) % 7;
        const minutes = s.actualDuration != null ? s.actualDuration : (s.duration || 0);
        
        if (d >= weekStart && d < weekEnd) {
          if (dayIdx >= 0 && dayIdx < 7 && data[dayIdx]) {
            data[dayIdx].hours += minutes / 60;
          }
        } else if (d >= lastWeekStart && d < lastWeekEnd) {
          if (dayIdx >= 0 && dayIdx < 7 && data[dayIdx]) {
            data[dayIdx].lastWeekHours += minutes / 60;
          }
        }
      });
    return data;
  }, [focusSessions]);

  const maxFocusHours = Math.max(...weeklyFocusData.flatMap((d) => [d.hours, d.lastWeekHours]), 1);

  const moodProgressData = useMemo(() => {
    const total = moodEntries.length;
    if (total === 0) return 0;
    const half = Math.ceil(total / 2);
    const filled = Math.min(todayMoodEntries.length, 4);
    return filled;
  }, [todayMoodEntries, moodEntries]);

  const isWeekendReminder = useMemo(() => {
    const day = new Date().getDay();
    return day === 5 || day === 6 || day === 0; // 5=Friday, 6=Saturday, 0=Sunday
  }, []);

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
            <button onClick={() => nav("/profile")} className="w-10 h-10 bg-[#c5df8b] rounded-full flex items-center justify-center shadow-sm hover:bg-[#b4d455] transition-all overflow-hidden">
              {userAvatar ? (
                <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <span className="text-white font-bold text-sm">{userName.charAt(0).toUpperCase()}</span>
              )}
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
            sub={
              todayMoodEntries.length === 0 ? "No entries yet" :
              todayMoodEntries.length < Math.floor(dailyMoodGoal / 2) ? "Just getting started" :
              todayMoodEntries.length === Math.floor(dailyMoodGoal / 2) ? "Halfway there" :
              todayMoodEntries.length < dailyMoodGoal ? "Almost there" :
              "Daily goal reached!"
            }
            icon="😊"
            type="mood-bar"
            moodCount={todayMoodEntries.length}
            dailyGoal={dailyMoodGoal}
            setDailyGoal={setDailyMoodGoal}
          />
        </div>

        <div className="mb-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-3">
            <div>
              <span className="inline-block px-3 py-1 bg-[#e2f4c6] text-[#5c8a1a] text-xs font-bold rounded-full uppercase tracking-wider mb-2">Consistent Growth</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">Weekly Equilibrium</h2>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => nav("/share")} className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white/60 backdrop-blur-md border border-white/60 rounded-full hover:bg-white transition-all shadow-sm">Export PDF</button>
              <button onClick={() => nav("/share")} className="px-4 py-2 text-sm font-bold text-white bg-[#3d5a0f] rounded-full hover:bg-[#2d4408] transition-all shadow-sm">Share Journey</button>
            </div>
          </div>

          {isWeekendReminder && (
            <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-[#e2f4c6]/80 to-[#d2eba1]/80 backdrop-blur-md border border-[#c5df8b]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#3d5a0f]/10 flex items-center justify-center text-lg">✨</div>
                <div>
                  <h4 className="font-extrabold text-[#3d5a0f] text-sm">Time to Reflect & Share!</h4>
                  <p className="text-xs font-semibold text-[#5c8a1a] mt-0.5">The week is wrapping up. Check your progress and share your journey.</p>
                </div>
              </div>
              <button onClick={() => nav("/share")} className="whitespace-nowrap px-4 py-2 text-xs font-bold text-white bg-[#5c8a1a] rounded-full shadow-sm hover:bg-[#486b14] transition-all w-full sm:w-auto">
                Share Progress
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white/50 backdrop-blur-xl border border-white/50 rounded-[24px] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-800">Mood Distribution</h3>
                <button className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-sm hover:bg-white transition-all">
                  <Settings size={14} className="text-slate-400" />
                </button>
              </div>
              <div className="flex flex-col items-center">
                <MultiDonutChart segments={moodGroups.segments} />
                <div className="flex items-center gap-4 mt-5 flex-wrap justify-center">
                  {moodEntries.length === 0 ? (
                    <span className="text-xs font-semibold text-slate-400">No entries this month</span>
                  ) : moodGroups.positivePercent >= 50 ? (
                    <Legend color="#6b9e1f" label="Positive" />
                  ) : (
                    <Legend color="#e07460" label="Negative" />
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white/50 backdrop-blur-xl border border-white/50 rounded-[24px] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Focus Hours</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">Deep work activity per day</p>
                </div>
                <span className="text-[10px] font-bold text-[#5c8a1a] bg-[#edf5e1] px-3 py-1.5 rounded-full uppercase tracking-widest">This Week</span>
              </div>
              <div className="flex items-end justify-between mt-6" style={{ height: 160, gap: '2%' }}>
                {weeklyFocusData.map((d, i) => {
                  const isToday = new Date().getDay() === (i === 6 ? 0 : i + 1);
                  return (
                    <div key={d.day} className="flex flex-col items-center flex-1 gap-2">
                      <div className="relative flex items-end justify-center w-full" style={{ height: 130 }}>
                        <div
                          title={`Last Week: ${Math.round(d.lastWeekHours * 10) / 10}h`}
                          className="absolute bottom-0 rounded-t-full transition-all duration-500 z-10"
                          style={{
                            height: `${(d.lastWeekHours / maxFocusHours) * 130}px`,
                            width: "100%",
                            maxWidth: "40px",
                            background: "#cbe0baff",
                            minHeight: d.lastWeekHours > 0 ? "8px" : "0px",
                          }}
                        />
                        <div
                          title={`This Week: ${Math.round(d.hours * 10) / 10}h`}
                          className="absolute bottom-0 rounded-t-full transition-all duration-500 z-20"
                          style={{
                            height: `${(d.hours / maxFocusHours) * 130}px`,
                            width: "100%",
                            maxWidth: "40px",
                            background: "#3e620d",
                            minHeight: d.hours > 0 ? "8px" : "0px",
                          }}
                        />
                      </div>
                      <span className={`text-[10px] font-bold uppercase transition-colors ${isToday ? "text-[#5c8a1a]" : "text-slate-400"}`}>
                        {d.day}
                      </span>
                    </div>
                  );
                })}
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

        {/* Vision Board */}
        {visionPins.length >= 4 && <VisionCarousel pins={visionPins} onNavigate={() => nav('/vision')} />}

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
          <NavLink to="/privacy" className="text-sm text-[#6b9e1f] font-medium hover:underline">Privacy</NavLink>
          <NavLink to="/terms" className="text-sm text-[#6b9e1f] font-medium hover:underline">Terms</NavLink>
          <NavLink to="/support" className="text-sm text-[#6b9e1f] font-medium hover:underline">Support</NavLink>
        </div>

      </main>

      <FooterBranding />
    </div>
  );
}


function StatCard({ label, value, sub, icon, type, donutPercent, highlighted, moodCount, dailyGoal, setDailyGoal }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tempGoal, setTempGoal] = useState(dailyGoal || 4);

  return (
    <>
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
          <div className="flex items-center justify-between mt-2 mb-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Goal: {dailyGoal || 4}</span>
            <button 
              className="text-[10px] text-[#5c8a1a] hover:underline font-bold" 
              onClick={() => {
                setTempGoal(dailyGoal || 4);
                setIsModalOpen(true);
              }}
            >
              Edit
            </button>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: dailyGoal || 4 }).map((_, i) => (
              <div
                key={i}
                className="h-3 flex-1 rounded-full transition-all duration-500"
                style={{
                  background: i < (moodCount || 0)
                    ? i < Math.ceil((dailyGoal || 4) / 2) ? "#e74c3c" : "#f39c12"
                    : "rgba(200,210,190,0.3)",
                }}
              />
            ))}
          </div>
          <p className="text-xs mt-2 text-slate-400 font-medium">{sub}</p>
        </div>
      )}
    </div>

    {isModalOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl border border-white/50 animate-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-800">Daily Mood Goal</h3>
            <button 
              onClick={() => setIsModalOpen(false)}
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
            >
              ✕
            </button>
          </div>
          <div className="mb-8">
            <label className="block text-sm font-medium text-slate-500 mb-4 text-center">How many times do you ideally want to log your mood each day?</label>
            <div className="flex items-center justify-center gap-6">
              <button 
                onClick={() => setTempGoal(Math.max(1, tempGoal - 1))}
                className="w-12 h-12 rounded-2xl bg-[#edf5e1] text-[#3d5a0f] flex items-center justify-center text-2xl font-bold hover:bg-[#e2eccf] transition-all"
              >-</button>
              <div className="w-16 text-center text-5xl font-black text-slate-800 tracking-tight">
                {tempGoal}
              </div>
              <button 
                onClick={() => setTempGoal(Math.min(10, tempGoal + 1))}
                className="w-12 h-12 rounded-2xl bg-[#edf5e1] text-[#3d5a0f] flex items-center justify-center text-2xl font-bold hover:bg-[#e2eccf] transition-all"
              >+</button>
            </div>
          </div>
          <button 
            onClick={() => {
              if (setDailyGoal) setDailyGoal(tempGoal);
              setIsModalOpen(false);
            }}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#3d5a0f] to-[#6b9e1f] text-white font-bold text-lg hover:shadow-lg hover:shadow-[#6b9e1f]/30 transition-all active:scale-[0.98]"
          >
            Save Goal
          </button>
        </div>
      </div>
    )}
    </>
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


function MultiDonutChart({ segments }) {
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

  const posSeg = segments.find((s) => s.id === "positive");
  const negSeg = segments.find((s) => s.id === "negative");
  const posPercent = posSeg ? posSeg.percent : 0;
  const negPercent = negSeg ? negSeg.percent : 0;
  
  const isPositiveDominant = posPercent >= 50;
  const displayPercent = isPositiveDominant ? posPercent : negPercent;
  const displayLabel = isPositiveDominant ? "Positive" : "Negative";
  const displayColor = isPositiveDominant ? "text-slate-800" : "text-[#e07460]";

  return (
    <div className="relative">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(200,210,190,0.25)" strokeWidth={stroke} />
        {arcs.map((arc) => {
          const isHidden = (isPositiveDominant && arc.id === "negative") || (!isPositiveDominant && arc.id === "positive");
          return (
            <circle
              key={arc.id}
              cx={size/2} cy={size/2} r={r}
              fill="none"
              stroke={isHidden ? "transparent" : arc.color}
              strokeWidth={stroke}
              strokeDasharray={`${arc.dashLen} ${arc.gap}`}
              strokeLinecap="butt"
              transform={`rotate(${arc.rotation} ${size/2} ${size/2})`}
              style={{ transition: "stroke 1.2s ease, stroke-dasharray 1.2s ease, transform 1.2s ease" }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {total === 0 ? (
          <>
            <span className="text-2xl font-black text-slate-800">0 entries</span>
            <span className="text-xs font-semibold mt-1 text-slate-400">Log your mood</span>
          </>
        ) : (
          <>
            <span className={`text-3xl font-black ${displayColor}`}>{displayPercent}%</span>
            <span className={`text-xs font-semibold mt-1 ${isPositiveDominant ? "text-slate-400" : "text-[#e07460]/80"}`}>{displayLabel}</span>
          </>
        )}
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


function VisionCarousel({ pins, onNavigate }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const resolveUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${SERVER}${url}`;
  };

  const handlePreviewClick = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onNavigate();
    }, 400); // Wait for zoom animation to complete
  };

  if (pins.length === 0) return null;

  // Show up to 5 pins in the preview
  const previewPins = pins.slice(0, 5);

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="inline-block px-3 py-1 bg-[#e2f4c6] text-[#5c8a1a] text-xs font-bold rounded-full uppercase tracking-wider mb-2">Dream Board</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">Vision Board </h2>
        </div>
        <button
          onClick={onNavigate}
          className="px-4 py-2 text-sm font-bold text-[#3d5a0f] bg-white/60 backdrop-blur-md border border-white/60 rounded-full hover:bg-white transition-all shadow-sm flex items-center gap-2"
        >
          Open Board <ArrowRight size={14} />
        </button>
      </div>

      <div 
        onClick={handlePreviewClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative rounded-[24px] bg-white/40 backdrop-blur-md border border-white/50 shadow-sm p-4 cursor-pointer overflow-hidden transition-all duration-500"
        style={{ 
          transform: isAnimating ? 'scale(1.05)' : isHovered ? 'scale(1.01)' : 'scale(1)',
          opacity: isAnimating ? 0 : 1,
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        <div className="flex gap-3 h-[200px]">
          {/* Column 1: Large image (takes up 50% width) */}
          <div className="w-1/2 h-full rounded-[16px] overflow-hidden relative shadow-sm border border-white/60 transition-transform duration-500" style={{ transform: isHovered ? 'scale(1.02)' : 'scale(1)' }}>
            {previewPins[0] && (
              <img src={resolveUrl(previewPins[0].imageUrl)} alt="Vision 1" className="w-full h-full object-cover" />
            )}
          </div>
          
          {/* Column 2: Two stacked images (takes up 25% width) */}
          <div className="w-1/4 h-full flex flex-col gap-3">
            <div className="h-[45%] rounded-[16px] overflow-hidden relative shadow-sm border border-white/60 transition-transform duration-500 delay-75" style={{ transform: isHovered ? 'scale(1.03)' : 'scale(1)' }}>
              {previewPins[1] ? (
                 <img src={resolveUrl(previewPins[1].imageUrl)} alt="Vision 2" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-white/30 backdrop-blur-sm" />
              )}
            </div>
            <div className="h-[55%] rounded-[16px] overflow-hidden relative shadow-sm border border-white/60 transition-transform duration-500 delay-100" style={{ transform: isHovered ? 'scale(1.03)' : 'scale(1)' }}>
               {previewPins[2] ? (
                 <img src={resolveUrl(previewPins[2].imageUrl)} alt="Vision 3" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-white/30 backdrop-blur-sm" />
              )}
            </div>
          </div>

          {/* Column 3: Two stacked images, inverted ratio (takes up 25% width) */}
          <div className="w-1/4 h-full flex flex-col gap-3">
            <div className="h-[60%] rounded-[16px] overflow-hidden relative shadow-sm border border-white/60 transition-transform duration-500 delay-150" style={{ transform: isHovered ? 'scale(1.04)' : 'scale(1)' }}>
              {previewPins[3] ? (
                 <img src={resolveUrl(previewPins[3].imageUrl)} alt="Vision 4" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-white/30 backdrop-blur-sm" />
              )}
            </div>
            <div className="h-[40%] rounded-[16px] overflow-hidden relative shadow-sm border border-white/60 transition-transform duration-500 delay-200" style={{ transform: isHovered ? 'scale(1.04)' : 'scale(1)' }}>
               {previewPins[4] ? (
                 <img src={resolveUrl(previewPins[4].imageUrl)} alt="Vision 5" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-white/30 backdrop-blur-sm" />
              )}
            </div>
          </div>
        </div>

        {/* Overlay on hover */}
        <div 
          className="absolute inset-0 bg-white/10 backdrop-blur-[2px] flex items-center justify-center transition-opacity duration-300 rounded-[24px]"
          style={{ opacity: isHovered ? 1 : 0, pointerEvents: 'none' }}
        >
          <div className="px-6 py-3 bg-white shadow-lg rounded-full flex items-center gap-2 transform transition-transform duration-300" style={{ transform: isHovered ? 'translateY(0)' : 'translateY(10px)' }}>
            <span className="font-bold text-[#3d5a0f]">Enter Vision Board</span>
            <ArrowRight size={16} color="#3d5a0f" />
          </div>
        </div>
      </div>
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