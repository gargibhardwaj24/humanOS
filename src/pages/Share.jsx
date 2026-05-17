import { apiFetch } from "../utils/api";
import { getToken } from "../utils/authToken";
import { useState, useEffect, useMemo, useRef } from "react";
import { NavLink } from "react-router-dom";
import { ArrowLeft, Download, Image as ImageIcon, FileText, CheckCircle2, XCircle, Brain, Zap, Target, TrendingUp, BarChart3, Activity } from "lucide-react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import DashboardNav from "../components/DashboardNav";
import { useTheme } from "../context/ThemeContext";
import { useUser } from "../context/UserContext";
import { API_BASE } from "../config";

export default function Share() {
  const reportRef = useRef(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { user } = useUser();
  const userName = user.name;

  const [moodEntries, setMoodEntries] = useState([]);
  const [focusSessions, setFocusSessions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [weeklyTasks, setWeeklyTasks] = useState([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!getToken()) return;

    const now = new Date();
    apiFetch(`${API_BASE}/entries?month=${now.getMonth() + 1}&year=${now.getFullYear()}`)
      .then((r) => r.json())
      .then((d) => setMoodEntries(Array.isArray(d) ? d : []))
      .catch(() => {});

    apiFetch(`${API_BASE}/focus`)
      .then((r) => r.json())
      .then((d) => setFocusSessions(Array.isArray(d) ? d : []))
      .catch(() => {});

    apiFetch(`${API_BASE}/goals?category=yearly&parentId=null`)
      .then((r) => r.json())
      .then((d) => setGoals(Array.isArray(d) ? d : []))
      .catch(() => {});

    apiFetch(`${API_BASE}/tasks/history?days=7`)
      .then((r) => r.json())
      .then((d) => setWeeklyTasks(Array.isArray(d) ? d : []))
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

  const weekLabel = `${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} — ${weekEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${now.getFullYear()}`;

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

  let dominantLabel = "You had a pretty neutral week. Let's put our minds to productivity and find our rhythm again.";
  if (moodGroups.posPercent >= 80) {
    dominantLabel = `Your rhythm is exceptionally high, ${userName}. You've cultivated a garden of positive intentions this week. The balance between deep work and recovery is visible.`;
  } else if (moodGroups.posPercent < 50 && moodGroups.total > 0) {
    dominantLabel = `You had a rough week, ${userName}. Give yourself a little break! It's okay to slow down and prioritize recovery.`;
  } else if (moodGroups.total === 0) {
    dominantLabel = "Your mind is a blank canvas this week. Remember to pause and log your state to cultivate self-awareness.";
  }

  const weeklyFocusHours = useMemo(() => {
    let total = 0;
    focusSessions.forEach((s) => {
      const d = new Date(s.sessionDate || s.createdAt || s.date);
      if (isNaN(d.getTime())) return;
      if (d >= weekStart && d < new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000)) {
        total += (s.actualDuration != null ? s.actualDuration : (s.duration || 0));
      }
    });
    return total;
  }, [focusSessions, weekStart]);

  const lastWeekFocusHours = useMemo(() => {
    const lwStart = new Date(weekStart);
    lwStart.setDate(weekStart.getDate() - 7);
    const lwEnd = new Date(weekStart);

    let total = 0;
    focusSessions.forEach((s) => {
      const d = new Date(s.sessionDate || s.createdAt || s.date);
      if (isNaN(d.getTime())) return;
      if (d >= lwStart && d < lwEnd) {
        total += (s.actualDuration != null ? s.actualDuration : (s.duration || 0));
      }
    });
    return total;
  }, [focusSessions, weekStart]);

  const focusDiffMins = weeklyFocusHours - lastWeekFocusHours;
  const focusDiffHours = (Math.abs(focusDiffMins) / 60).toFixed(1);
  const focusGrowth = lastWeekFocusHours > 0 ? Math.round((focusDiffMins / lastWeekFocusHours) * 100) : (focusDiffMins > 0 ? 100 : 0);

  const completedSessions = useMemo(() => {
    const sessions = focusSessions.filter(s => s.status === "completed");
    const unique = [];
    const seen = new Set();
    for (const s of sessions) {
      const name = s.taskName || 'Deep Work Session';
      if (!seen.has(name)) {
        seen.add(name);
        unique.push(s);
      }
    }
    return unique;
  }, [focusSessions]);

  const abandonedSessions = useMemo(() => {
    const sessions = focusSessions.filter(s => s.status === "abandoned");
    const unique = [];
    const seen = new Set();
    for (const s of sessions) {
      const name = s.taskName || 'Focus Task';
      if (!seen.has(name)) {
        seen.add(name);
        unique.push(s);
      }
    }
    return unique;
  }, [focusSessions]);

  const flowEfficiency = useMemo(() => {
    let totalPlanned = 0, totalActual = 0;
    focusSessions.forEach(s => {
      totalPlanned += (s.duration || 0);
      totalActual += (s.actualDuration != null ? s.actualDuration : (s.duration || 0));
    });
    if (totalPlanned === 0) return 0;
    return Math.round((totalActual / totalPlanned) * 100);
  }, [focusSessions]);

  const completedWeeklyTasks = useMemo(() => weeklyTasks.filter(t => t.status === "completed").length, [weeklyTasks]);
  const totalWeeklyTasks = weeklyTasks.length;
  const taskCompletionRate = totalWeeklyTasks > 0 ? Math.round((completedWeeklyTasks / totalWeeklyTasks) * 100) : 0;

  const handleExportImage = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const el = reportRef.current;
      const origOverflow = el.style.overflow;
      const origMaxH = el.style.maxHeight;
      el.style.overflow = 'visible';
      el.style.maxHeight = 'none';

      await new Promise(r => requestAnimationFrame(r));

      const dataUrl = await toPng(el, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: isDark ? "#0A0A0A" : "#F6FAE8",
        width: el.scrollWidth,
        height: el.scrollHeight,
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
          overflow: "visible",
          maxHeight: "none",
        },
      });

      el.style.overflow = origOverflow;
      el.style.maxHeight = origMaxH;

      const link = document.createElement("a");
      link.download = `humanOS-weekly-${weekLabel.replace(/[^a-zA-Z0-9]/g, "")}.png`;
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
      // Force the browser to lay out the full element without clipping
      const el = reportRef.current;
      const origOverflow = el.style.overflow;
      const origMaxH = el.style.maxHeight;
      el.style.overflow = 'visible';
      el.style.maxHeight = 'none';

      // Wait one frame for layout to settle
      await new Promise(r => requestAnimationFrame(r));

      const captureWidth = el.scrollWidth;
      const captureHeight = el.scrollHeight;

      const dataUrl = await toPng(el, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: isDark ? "#0A0A0A" : "#F6FAE8",
        width: captureWidth,
        height: captureHeight,
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
          overflow: "visible",
          maxHeight: "none",
        },
      });

      // Restore original styles
      el.style.overflow = origOverflow;
      el.style.maxHeight = origMaxH;

      const img = new window.Image();
      img.src = dataUrl;
      await new Promise((resolve) => { img.onload = resolve; });

      const pdfWidth = 210; // A4 width in mm
      const imgAspect = img.height / img.width;
      const contentHeightMm = pdfWidth * imgAspect;
      const pageHeight = 297; // A4 height in mm

      if (contentHeightMm <= pageHeight) {
        // Content fits on a single page
        const pdf = new jsPDF("p", "mm", [pdfWidth, contentHeightMm]);
        pdf.addImage(dataUrl, "PNG", 0, 0, pdfWidth, contentHeightMm);
        pdf.save(`humanOS-weekly-${weekLabel.replace(/[^a-zA-Z0-9]/g, "")}.pdf`);
      } else {
        // Split across multiple A4 pages
        const pdf = new jsPDF("p", "mm", "a4");
        const totalPages = Math.ceil(contentHeightMm / pageHeight);

        for (let page = 0; page < totalPages; page++) {
          if (page > 0) pdf.addPage();
          const yOffset = -(page * pageHeight);
          pdf.addImage(dataUrl, "PNG", 0, yOffset, pdfWidth, contentHeightMm);
        }
        pdf.save(`humanOS-weekly-${weekLabel.replace(/[^a-zA-Z0-9]/g, "")}.pdf`);
      }
    } catch (err) {
      console.error("Export PDF failed:", err);
    }
    setExporting(false);
  };

  const neonGreen = "#a4cc49";

  return (
    <div className="min-h-screen transition-colors duration-500 font-sans" style={{ background: 'var(--bg-page)', color: 'var(--text-primary)' }}>
      {!exporting && <DashboardNav />}

      <div className="w-full max-w-5xl mx-auto px-6 sm:px-10 pb-20 pt-10" ref={reportRef}>
        
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-6">
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight" style={{ color: 'var(--text-heading)' }}>
              Weekly Equilibrium
            </h1>
            <p className="mt-2 text-sm font-semibold flex items-center gap-2" style={{ color: neonGreen }}>
              <span className="w-2 h-2 rounded-sm border border-current opacity-80" />
              {weekLabel}
            </p>
          </div>
          
          <div className={`flex items-center gap-3 ${exporting ? 'opacity-0' : 'opacity-100'}`}>
            <button
              onClick={handleExportImage}
              disabled={exporting}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all shadow-sm disabled:opacity-50 border"
              style={{ background: 'var(--bg-card-solid)', color: 'var(--text-primary)', borderColor: 'var(--border-card)' }}
            >
              <ImageIcon size={14} /> Export PNG
            </button>
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-black transition-all shadow-sm disabled:opacity-50"
              style={{ background: neonGreen }}
            >
              <FileText size={14} /> Export PDF
            </button>
          </div>
        </div>

        {/* Grid Layout */}
        <div className="flex flex-col gap-5">
          
          {/* Top Row: Mood (60%) & Focus (40%) */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
            
            {/* Mood Reflection Coach */}
            <div className="md:col-span-3 rounded-[32px] p-8 flex flex-col justify-between shadow-sm relative overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
              <div className="flex items-center justify-between mb-8 relative z-10">
                <div className="flex items-center gap-2">
                  <Brain size={16} color={neonGreen} />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Mood Reflection Coach</h3>
                </div>
                <CircularProgress value={moodGroups.posPercent} color={neonGreen} />
              </div>
              
              <div className="flex items-end gap-3 mb-6 relative z-10">
                <span className="text-7xl font-black leading-none tracking-tighter" style={{ color: 'var(--text-heading)' }}>
                  {moodGroups.posPercent}<span className="text-4xl text-slate-400">%</span>
                </span>
                <span className="text-sm font-semibold pb-2" style={{ color: neonGreen }}>Positive Ratio</span>
              </div>

              <div className="rounded-[20px] p-6 relative z-10 border" style={{ background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', borderColor: 'var(--border-card)' }}>
                <p className="text-[15px] leading-relaxed font-medium" style={{ color: 'var(--text-secondary)' }}>
                  "{dominantLabel}"
                </p>
              </div>
            </div>

            {/* Focus Performance */}
            <div className="md:col-span-2 rounded-[32px] p-8 flex flex-col justify-between shadow-sm" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
              <div>
                <div className="flex items-center gap-2 mb-8">
                  <Zap size={16} className="text-slate-400" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Focus Performance</h3>
                </div>
                <p className="text-xs font-semibold text-slate-500 mb-1">Total Focus Time</p>
                <div className="text-4xl font-black mb-3" style={{ color: 'var(--text-heading)' }}>
                  {Math.floor(weeklyFocusHours / 60)}h {weeklyFocusHours % 60}m
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-bold" style={{ background: `${neonGreen}20`, color: neonGreen }}>
                  <TrendingUp size={12} />
                  {focusDiffMins >= 0 ? "+" : "-"}{focusDiffHours}h from last week ({focusDiffMins >= 0 ? "+" : ""}{focusGrowth}%)
                </div>
              </div>

              <div className="mt-12 p-5 rounded-[20px] border" style={{ background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', borderColor: 'var(--border-card)' }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-medium text-slate-400">Flow State Efficiency</span>
                  <span className="text-lg font-black" style={{ color: 'var(--text-heading)' }}>{flowEfficiency}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: isDark ? '#333' : '#e2e8f0' }}>
                  <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${flowEfficiency}%`, background: neonGreen }} />
                </div>
              </div>
            </div>
          </div>

          {/* Middle Row: Radar Chart (30%) & Focus Breakdown (70%) */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
            
            {/* Goal Sectors (Radar Chart) */}
            <div className="md:col-span-2 rounded-[32px] p-8 flex flex-col items-center justify-between shadow-sm" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
              <div className="w-full flex items-center gap-2 mb-6">
                <Target size={16} className="text-slate-400" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Goal Sectors</h3>
              </div>
              
              {goals.length >= 6 && (
                <div className="w-full flex justify-center items-center py-6">
                  <RadarChart color={neonGreen} completionRate={taskCompletionRate} goals={goals} />
                </div>
              )}

              <div className="w-full rounded-[20px] p-5 border text-center mt-auto" style={{ background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', borderColor: 'var(--border-card)' }}>
                <p className="text-[10px] text-slate-500 font-semibold mb-1">Micro-tasks Completed (Weekly)</p>
                <div className="text-3xl font-black mb-1" style={{ color: 'var(--text-heading)' }}>{taskCompletionRate}%</div>
                <p className="text-xs text-slate-500 font-medium mb-3">{completedWeeklyTasks} / {totalWeeklyTasks} tasks</p>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex-1 h-1.5 rounded-full" style={{ background: i < Math.ceil((taskCompletionRate / 100) * 4) ? neonGreen : (isDark ? '#333' : '#e2e8f0') }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Focus Breakdown Bar Chart */}
            <div className="md:col-span-3 rounded-[32px] p-8 flex flex-col justify-between shadow-sm" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
              <div className="flex items-center gap-2 mb-8">
                <BarChart3 size={16} className="text-slate-400" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Focus Breakdown</h3>
              </div>

              <div className="flex-1 flex justify-between items-end px-2 sm:px-8 mt-10 h-[180px]">
                {(() => {
                  const days = ["M", "T", "W", "T", "F", "S", "S"];
                  const data = days.map(d => ({ day: d, hours: 0 }));
                  const wStart = new Date(weekStart);
                  const wEnd = new Date(weekStart); wEnd.setDate(wStart.getDate() + 7);
                  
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
                    <div key={i} className="flex flex-col items-center gap-4 relative group h-full justify-end">
                      
                      {/* Bar Container */}
                      <div className="relative w-1.5 h-[150px] rounded-full">
                        {/* Ghost Bar */}
                        <div className="absolute inset-0 rounded-full opacity-20" style={{ background: isDark ? '#444' : '#ccc' }} />
                        
                        {/* Active Bar */}
                        <div 
                          className="absolute bottom-0 left-0 right-0 rounded-full z-10 transition-all duration-700" 
                          style={{ height: Math.max((d.hours / maxH) * 150, 4), background: i === todayIdx || d.hours > 0 ? neonGreen : 'transparent' }}
                        >
                          {d.hours > 0 && <div className="absolute -top-1 -left-1 w-3.5 h-3.5 rounded-full opacity-40" style={{ background: neonGreen, filter: 'blur(4px)' }} />}
                        </div>
                      </div>
                      
                      <span className={`text-[10px] font-bold z-10 ${i === todayIdx ? 'text-white' : 'text-slate-500'}`}>
                        {d.day}
                      </span>
                    </div>
                  ));
                })()}
              </div>
              <div className="w-full h-[1px] mt-2" style={{ background: 'var(--border-card)' }} />
            </div>
          </div>

          {/* Bottom Row: Top Wins & Abandoned Sessions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Top Wins */}
            <div className="rounded-[32px] p-8 shadow-sm" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: neonGreen, color: '#000' }}>
                  <Activity size={12} />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Top Wins</h3>
              </div>
              <div className="flex flex-col gap-3">
                {completedSessions.length === 0 ? (
                  <p className="text-xs text-slate-500 p-4 border rounded-2xl" style={{ borderColor: 'var(--border-card)' }}>No wins recorded yet this week.</p>
                ) : (
                  completedSessions.slice(0, 2).map((s, i) => (
                    <div key={i} className="rounded-[20px] p-4 flex items-center gap-4 border transition-all hover:bg-white/5" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', borderColor: 'var(--border-card)' }}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${neonGreen}15`, color: neonGreen }}>
                        {i === 0 ? <CheckCircle2 size={18} /> : <Target size={18} />}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold line-clamp-1" style={{ color: 'var(--text-heading)' }}>{s.taskName || 'Deep Work Session'}</h4>
                        <p className="text-[10px] text-slate-500 font-medium">{s.actualDuration || s.duration}m continuous flow state</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Abandoned Sessions */}
            <div className="rounded-[32px] p-8 shadow-sm" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
              <div className="flex items-center gap-2 mb-6">
                <XCircle size={16} className="text-slate-400" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Abandoned Sessions</h3>
              </div>
              <div className="flex flex-col gap-3">
                {abandonedSessions.length === 0 ? (
                  <p className="text-xs text-slate-500 p-4 border rounded-2xl" style={{ borderColor: 'var(--border-card)' }}>Great job! No abandoned sessions this week.</p>
                ) : (
                  abandonedSessions.slice(0, 2).map((s, i) => (
                    <div key={i} className="rounded-[20px] p-4 flex items-center gap-4 border" style={{ background: isDark ? 'rgba(255,255,255,0.01)' : 'rgba(0,0,0,0.01)', borderColor: 'var(--border-card)' }}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-slate-800/30 text-slate-500">
                        <ArrowLeft size={16} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold line-clamp-1" style={{ color: 'var(--text-heading)' }}>{s.taskName || 'Focus Task'}</h4>
                        <p className="text-[10px] text-slate-500 font-medium">Energy levels depleted or interrupted</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* Footer Branding */}
          <div className="mt-16 flex flex-col items-center justify-center text-center overflow-hidden relative">
            {/* Massive watermark text */}
            <div 
              className="font-black tracking-tighter w-1/2 text-center leading-none select-none opacity-5"
              style={{ fontSize: 'clamp(50px, 10vw, 180px)', color: 'var(--text-primary)', marginTop: '-20px', marginBottom: '-40px', marginRight: '200px' }}
            >
              humanOS
            </div>
            
            <div className="relative z-10 flex flex-col items-center gap-10">
              <div className="flex items-center gap-6 text-xs font-medium text-slate-500 mt-16">
                <span className="hover:text-slate-300 cursor-pointer">Privacy</span>
                <span className="hover:text-slate-300 cursor-pointer">Terms of Use</span>
                <span className="hover:text-slate-300 cursor-pointer">Support</span>
              </div>
              <p className="text-[10px] text-slate-600">© {now.getFullYear()} humanOS — Designed for Clarity</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// Custom components

function CircularProgress({ value, color }) {
  const size = 100;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="var(--border-card)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease-in-out" }}
        />
      </svg>
      <div className="absolute text-xl" style={{ color }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
          <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
          <line x1="9" y1="9" x2="9.01" y2="9"/>
          <line x1="15" y1="9" x2="15.01" y2="9"/>
        </svg>
      </div>
    </div>
  );
}

function RadarChart({ color, completionRate, goals = [] }) {
  const size = 180;
  const center = size / 2;
  const radius = (size - 40) / 2;

  let points = [];
  if (goals.length >= 3) {
    const displayGoals = goals.slice(0, 6);
    points = displayGoals.map((g, i) => {
      const label = g.title.length > 10 ? g.title.substring(0, 10) + '...' : g.title;
      return {
        label,
        angle: (i / displayGoals.length) * 2 * Math.PI - Math.PI / 2,
        val: g.isCompleted ? 1.0 : (completionRate > 0 ? completionRate / 100 : 0.4)
      };
    });
  } else {
    points = [
      { label: "Wellness", angle: -Math.PI / 2, val: 0.8 },
      { label: "Creativity", angle: 0, val: 0.6 },
      { label: "Growth", angle: Math.PI / 2, val: completionRate > 0 ? completionRate / 100 : 0.4 },
      { label: "Career", angle: Math.PI, val: 0.9 },
    ];
  }

  // Grid
  const gridLevels = 3;
  const grids = Array.from({ length: gridLevels }).map((_, i) => {
    const r = radius * ((i + 1) / gridLevels);
    const pts = points.map(p => `${center + r * Math.cos(p.angle)},${center + r * Math.sin(p.angle)}`).join(" ");
    return <polygon key={i} points={pts} fill="none" stroke="var(--border-card)" strokeWidth="1" />;
  });

  // Data Polygon
  const dataPts = points.map(p => `${center + radius * p.val * Math.cos(p.angle)},${center + radius * p.val * Math.sin(p.angle)}`).join(" ");

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
      {/* Background radial lines */}
      {points.map((p, i) => (
        <line key={`l-${i}`} x1={center} y1={center} x2={center + radius * Math.cos(p.angle)} y2={center + radius * Math.sin(p.angle)} stroke="var(--border-card)" strokeWidth="1" />
      ))}
      
      {/* Grid Polygons */}
      {grids}

      {/* Actual Data Area */}
      <polygon points={dataPts} fill={`${color}20`} stroke={color} strokeWidth="2" />
      
      {/* Labels */}
      {points.map((p, i) => {
        const x = center + (radius + 20) * Math.cos(p.angle);
        const y = center + (radius + 15) * Math.sin(p.angle);
        return (
          <text key={`txt-${i}`} x={x} y={y} fill="var(--text-muted)" fontSize="8" fontWeight="600" textAnchor="middle" alignmentBaseline="middle">
            {p.label}
          </text>
        );
      })}
    </svg>
  );
}
