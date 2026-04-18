import { apiFetch } from "../utils/api";
import { useState, useEffect, useMemo, useRef } from "react";
import { NavLink } from "react-router-dom";
import { ArrowLeft, Download, Image, FileText, CheckCircle2, XCircle, Sparkles, Zap, Target, Brain } from "lucide-react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

const API_BASE = "http://localhost:5000/api";

export default function Share() {
  const reportRef = useRef(null);
  const [userName, setUserName] = useState("User");
  const [moodEntries, setMoodEntries] = useState([]);
  const [focusSessions, setFocusSessions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    apiFetch(`${API_BASE}/profile`, { headers })
      .then((r) => r.json())
      .then((d) => { if (d.name) setUserName(d.name); })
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
  }, []);

  const now = new Date();
  const currentDay = now.getDay();
  const diffToMonday = currentDay === 0 ? 6 : currentDay - 1;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - diffToMonday);
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const weekLabel = `${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${weekEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

  const moodGroups = useMemo(() => {
    const negativeIds = ["bad", "awful"];
    let pos = 0, neg = 0;
    moodEntries.forEach((e) => {
      const id = (e.moodId || "").toLowerCase();
      if (negativeIds.includes(id)) neg++; else pos++;
    });
    const total = moodEntries.length;
    const posPercent = total > 0 ? Math.round((pos / total) * 100) : 0;
    const negPercent = total > 0 ? Math.round((neg / total) * 100) : 0;
    return { pos, neg, posPercent, negPercent, total };
  }, [moodEntries]);

  const dominantMood = moodGroups.posPercent >= 50 ? "Positive" : "Negative";
  const dominantLabel = moodGroups.posPercent >= 50
    ? "Predominantly Focused and Serene"
    : "Predominantly Restless and Tense";

  const weeklyFocusHours = useMemo(() => {
    const wStart = new Date(now);
    const cd = now.getDay();
    const dtm = cd === 0 ? 6 : cd - 1;
    wStart.setDate(now.getDate() - dtm);
    wStart.setHours(0, 0, 0, 0);
    const wEnd = new Date(wStart);
    wEnd.setDate(wStart.getDate() + 7);

    let total = 0;
    focusSessions.forEach((s) => {
      const d = new Date(s.sessionDate || s.createdAt || s.date);
      if (isNaN(d.getTime())) return;
      if (d >= wStart && d < wEnd) {
        total += (s.actualDuration != null ? s.actualDuration : (s.duration || 0));
      }
    });
    return (total / 60).toFixed(1);
  }, [focusSessions]);

  const lastWeekFocusHours = useMemo(() => {
    const wStart = new Date(now);
    const cd = now.getDay();
    const dtm = cd === 0 ? 6 : cd - 1;
    wStart.setDate(now.getDate() - dtm);
    wStart.setHours(0, 0, 0, 0);

    const lwStart = new Date(wStart);
    lwStart.setDate(wStart.getDate() - 7);
    const lwEnd = new Date(wStart);

    let total = 0;
    focusSessions.forEach((s) => {
      const d = new Date(s.sessionDate || s.createdAt || s.date);
      if (isNaN(d.getTime())) return;
      if (d >= lwStart && d < lwEnd) {
        total += (s.actualDuration != null ? s.actualDuration : (s.duration || 0));
      }
    });
    return (total / 60).toFixed(1);
  }, [focusSessions]);

  const focusDiff = (parseFloat(weeklyFocusHours) - parseFloat(lastWeekFocusHours)).toFixed(1);

  const completedSessions = useMemo(() =>
    focusSessions.filter(s => s.status === "completed"), [focusSessions]);
  const abandonedSessions = useMemo(() =>
    focusSessions.filter(s => s.status === "abandoned"), [focusSessions]);

  const completedGoals = useMemo(() => goals.filter(g => g.completed).length, [goals]);
  const totalGoals = goals.length;

  const weeklyConsistency = useMemo(() => {
    const totalSessions = completedSessions.length + abandonedSessions.length;
    if (totalSessions === 0) return 0;
    return Math.round((completedSessions.length / totalSessions) * 100);
  }, [completedSessions, abandonedSessions]);

  const flowEfficiency = useMemo(() => {
    let totalPlanned = 0, totalActual = 0;
    focusSessions.forEach(s => {
      totalPlanned += (s.duration || 0);
      totalActual += (s.actualDuration != null ? s.actualDuration : (s.duration || 0));
    });
    if (totalPlanned === 0) return 0;
    return Math.round((totalActual / totalPlanned) * 100);
  }, [focusSessions]);

  const handleExportImage = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(reportRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: "#f0f8e3",
      });
      const link = document.createElement("a");
      link.download = `humanOS-weekly-${weekLabel.replace(/\s/g, "")}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Export image failed:", err);
    }
    setExporting(false);
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(reportRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: "#f0f8e3",
      });
      const img = new window.Image();
      img.src = dataUrl;
      await new Promise((resolve) => { img.onload = resolve; });

      const pdfWidth = 210;
      const pdfHeight = (img.height * pdfWidth) / img.width;
      const pdf = new jsPDF("p", "mm", [pdfWidth, pdfHeight]);
      pdf.addImage(dataUrl, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`humanOS-weekly-${weekLabel.replace(/\s/g, "")}.pdf`);
    } catch (err) {
      console.error("Export PDF failed:", err);
    }
    setExporting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f0f8e3] to-[#e4f1cd] font-sans text-slate-800 pb-20 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/60 to-transparent pointer-events-none z-0"></div>

      <div className={`fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-white/60 px-4 sm:px-8 py-4 flex items-center justify-between shadow-sm ${exporting ? 'hidden' : ''}`}>
        <NavLink to="/dashboard" className="flex items-center gap-3 text-[#5c8a1a] font-bold hover:text-[#3d5a0f] transition-colors">
          <ArrowLeft size={20} strokeWidth={2.5} />
          Back to Dashboard
        </NavLink>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportImage}
            disabled={exporting}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-full text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm disabled:opacity-50"
          >
            <Image size={16} /> Save as Image
          </button>
          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#3d5a0f] rounded-full text-sm font-bold text-white hover:bg-[#2d4408] transition-all shadow-sm disabled:opacity-50"
          >
            <FileText size={16} /> Export PDF
          </button>
        </div>
      </div>

      <div ref={reportRef} className="w-full max-w-4xl mx-auto px-6 sm:px-10 pt-28 pb-16 relative z-10">

        <header className="mb-16">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#8ea73e] uppercase tracking-[0.2em] mb-3">
                Weekly Digest • {weekLabel}
              </p>
              <h1 className="text-5xl sm:text-6xl font-black text-slate-800 leading-[1.1] tracking-tight">
                Your Weekly<br />Equilibrium
              </h1>
              <p className="mt-4 text-slate-500 font-medium max-w-md leading-relaxed">
                A synthesis of your mental state, creative output, and milestone progress. You moved with <strong>{weeklyConsistency}% efficiency</strong> this week.
              </p>
            </div>
            <div className="hidden sm:flex flex-col items-center bg-white/60 backdrop-blur-xl border border-white/80 rounded-[28px] px-8 py-6 shadow-sm">
              <span className="text-5xl font-black text-[#5c8a1a]">{weeklyConsistency}%</span>
              <span className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">Weekly<br/>Consistency</span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-[28px] p-8 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-800">Mood Reflection</h3>
              <div className="w-10 h-10 rounded-full bg-[#e2f4c6] flex items-center justify-center">
                <Brain size={18} className="text-[#6b9e1f]" />
              </div>
            </div>
            <p className="text-sm text-slate-500 font-medium mb-8">{dominantLabel}</p>

            <div className="flex items-end gap-1 h-24 mb-4">
              {moodGroups.posPercent > 0 && (
                <div
                  className="rounded-xl flex-1 transition-all"
                  style={{
                    height: `${Math.max(moodGroups.posPercent, 15)}%`,
                    background: "linear-gradient(to top, #5c8a1a, #a4cc49)",
                  }}
                />
              )}
              {moodGroups.negPercent > 0 && (
                <div
                  className="rounded-xl flex-1 transition-all"
                  style={{
                    height: `${Math.max(moodGroups.negPercent, 15)}%`,
                    background: "linear-gradient(to top, #c0392b, #e07460)",
                  }}
                />
              )}
              {moodGroups.total === 0 && (
                <div className="rounded-xl flex-1 h-full bg-slate-100" />
              )}
            </div>
            <div className="flex items-center gap-6 text-xs text-slate-500 font-bold">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#6b9e1f]"></span>{moodGroups.posPercent}% Positive</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#e07460]"></span>{moodGroups.negPercent}% Negative</span>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-[28px] p-8 shadow-sm flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-bold text-slate-800">Focus Performance</h3>
                <div className="w-10 h-10 rounded-full bg-[#e2f4c6] flex items-center justify-center">
                  <Zap size={18} className="text-[#6b9e1f]" />
                </div>
              </div>
              <div className="flex items-end gap-2 mb-3">
                <span className="text-5xl font-black text-slate-800">{weeklyFocusHours}</span>
                <span className="text-xl font-bold text-slate-400 pb-1">hours</span>
              </div>
              <p className="text-sm text-slate-500 font-medium mb-6">
                {parseFloat(focusDiff) >= 0
                  ? <span className="text-[#6b9e1f]">↗ +{focusDiff}h from last week</span>
                  : <span className="text-[#e07460]">↘ {focusDiff}h from last week</span>
                }
              </p>
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                  <span>FLOW STATE EFFICIENCY</span>
                  <span>{flowEfficiency}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${flowEfficiency}%`,
                      background: "linear-gradient(to right, #5c8a1a, #a4cc49)",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#c5df8b] to-[#a4cc49] rounded-[28px] p-6 shadow-sm text-white relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <div className="relative z-10">
                <h3 className="text-sm font-bold text-white/80 uppercase tracking-wider mb-1">Goal Progress</h3>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-black">{completedGoals}/{totalGoals}</span>
                  <span className="text-sm font-bold text-white/70 pb-1">goals completed</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-[28px] p-8 shadow-sm mb-8">
          <h3 className="text-xl font-bold text-slate-800 mb-6">Weekly Focus Breakdown</h3>
          <div className="flex items-end justify-between gap-2 h-40">
            {(() => {
              const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
              const data = days.map(d => ({ day: d, hours: 0 }));
              const wStart = new Date(now);
              const cd = now.getDay();
              const dtm = cd === 0 ? 6 : cd - 1;
              wStart.setDate(now.getDate() - dtm);
              wStart.setHours(0, 0, 0, 0);
              const wEnd = new Date(wStart); wEnd.setDate(wStart.getDate() + 7);
              focusSessions.forEach(s => {
                const d = new Date(s.sessionDate || s.createdAt || s.date);
                if (isNaN(d.getTime())) return;
                const dayIdx = (d.getDay() + 6) % 7;
                if (d >= wStart && d < wEnd && dayIdx >= 0 && dayIdx < 7) {
                  data[dayIdx].hours += (s.actualDuration != null ? s.actualDuration : (s.duration || 0)) / 60;
                }
              });
              const maxH = Math.max(...data.map(d => d.hours), 1);
              const todayIdx = (now.getDay() + 6) % 7;
              return data.map((d, i) => (
                <div key={d.day} className="flex flex-col items-center gap-2 flex-1">
                  <div className="w-full flex justify-center">
                    <div
                      className="rounded-t-xl transition-all duration-500"
                      style={{
                        width: 32,
                        height: Math.max((d.hours / maxH) * 140, 8),
                        background: i === todayIdx
                          ? "linear-gradient(to top, #3d5a0f, #6b9e1f)"
                          : "linear-gradient(to top, #c5df8b, #e2f4c6)",
                      }}
                    />
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${i === todayIdx ? "text-[#3d5a0f]" : "text-slate-400"}`}>
                    {d.day}
                  </span>
                </div>
              ));
            })()}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-1 bg-white/50 backdrop-blur-xl border border-white/60 rounded-[28px] p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-1">Quarterly Target</h3>
            <p className="text-xs text-slate-400 font-medium mb-4">
              Maintaining growth trajectory across all metrics
            </p>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-[#e2f4c6] text-[#5c8a1a] text-xs font-bold rounded-full">
                {completedGoals > 0 ? "ON TRACK" : "GET STARTED"}
              </span>
              <span className="px-3 py-1 border border-slate-200 text-slate-400 text-xs font-bold rounded-full">
                Q{Math.ceil((now.getMonth() + 1) / 3)} {now.getFullYear()}
              </span>
            </div>
            <div className="flex gap-2">
              <div className="flex-1 bg-slate-50 rounded-xl p-3 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Sessions</p>
                <p className="text-lg font-black text-slate-800">{completedSessions.length}</p>
              </div>
              <div className="flex-1 bg-slate-50 rounded-xl p-3 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Goals</p>
                <p className="text-lg font-black text-slate-800">{completedGoals}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-[28px] p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-600 flex items-center gap-2 mb-4">
              <CheckCircle2 size={16} className="text-[#6b9e1f]" /> Key Highlights
            </h3>
            <ul className="space-y-3">
              {completedSessions.slice(0, 3).map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="text-[#a4cc49] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-700 line-clamp-1">{s.taskName}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{s.actualDuration || s.duration} min focused</p>
                  </div>
                </li>
              ))}
              {completedSessions.length === 0 && (
                <p className="text-sm text-slate-400 font-medium">No completed sessions yet.</p>
              )}
            </ul>
          </div>

          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-[28px] p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-600 flex items-center gap-2 mb-4">
              <XCircle size={16} className="text-[#e07460]" /> Abandoned Tasks
            </h3>
            <ul className="space-y-3">
              {abandonedSessions.slice(0, 3).map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <XCircle size={14} className="text-[#e07460] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-700 line-clamp-1">{s.taskName}</p>
                    <p className="text-[10px] text-slate-400 font-medium">Stopped at {s.actualDuration || 0} min</p>
                  </div>
                </li>
              ))}
              {abandonedSessions.length === 0 && (
                <p className="text-sm text-slate-400 font-medium">No abandoned sessions. Great!</p>
              )}
            </ul>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#2d3a1a] to-[#1a2410] rounded-[28px] p-8 sm:p-10 text-white relative overflow-hidden mb-12">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#6b9e1f]/20 rounded-full blur-3xl"></div>
          <div className="relative z-10 max-w-lg">
            <h3 className="text-xl font-bold mb-3">Looking Ahead</h3>
            <p className="text-white/70 font-medium leading-relaxed mb-6 italic">
              "The secret of change is to focus all of your energy, not on fighting the old, but on building the new."
            </p>
            <div className="flex items-center gap-3">
              <Sparkles size={18} className="text-[#a4cc49]" />
              <div>
                <p className="font-bold text-[#c5df8b] text-sm">Next Week's Mantra</p>
                <p className="text-xs text-white/50 font-bold uppercase tracking-widest">RUTHLESS PRIORITIZATION</p>
              </div>
            </div>
          </div>
        </div>

        <footer className="text-center">
          <h2 className="text-6xl sm:text-8xl font-black text-[#c5df8b]/40 tracking-tight mb-4">humanOS</h2>
          <div className="flex items-center justify-center gap-6 mb-4">
            <NavLink to="/privacy" className="text-sm text-[#6b9e1f] font-medium hover:underline">Privacy</NavLink>
            <NavLink to="/terms" className="text-sm text-[#6b9e1f] font-medium hover:underline">Terms</NavLink>
            <NavLink to="/support" className="text-sm text-[#6b9e1f] font-medium hover:underline">Support</NavLink>
          </div>
          <p className="text-xs text-slate-400 font-medium">© {new Date().getFullYear()} humanOS. Designed for growth.</p>
        </footer>

      </div>
    </div>
  );
}
