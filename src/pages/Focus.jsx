import { apiFetch } from "../utils/api";
import { getToken } from "../utils/authToken";
import { API_BASE } from "../config";
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, CheckCircle, Clock, Plus, Target, Check, Briefcase, XCircle, Edit2, Trash2 } from 'lucide-react';
import FlipClock from '../features/vision/FlipClock';
import ActivityGraph from '../features/vision/ActivityGraph';
import DashboardNav from '../components/DashboardNav';
import { useTheme } from '../context/ThemeContext';
import { useToast } from "../context/ToastContext";

// helper for tags
const getTag = (name) => {
   const lower = name.toLowerCase();
   if (lower.includes('brand') || lower.includes('design') || lower.includes('creative') || lower.includes('strategy')) return { label: 'STRATEGIC', bg: 'bg-[color:var(--bg-card-hover)]', text: 'text-[color:var(--text-name)]' };
   if (lower.includes('review') || lower.includes('analyze') || lower.includes('audit')) return { label: 'REVIEW', bg: 'bg-[color:var(--bg-glass)]', text: 'text-[color:var(--text-name)]' };
   return { label: 'FOCUS', bg: 'bg-[color:var(--bg-glass)]', text: 'text-[color:var(--text-name)]' };
};

export default function Focus() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const toast = useToast();

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('focusPendingTasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [heatmapTrigger, setHeatmapTrigger] = useState(0);
  
  useEffect(() => {
    const fetchFocusTasks = async () => {
      try {
        const response = await apiFetch(`${API_BASE}/focus?today=true`);
        if (response.ok) {
          const data = await response.json();
          setTasks(prev => {
            const pending = prev.filter(t => t.status === 'pending');
            const dbTasks = data.map(d => ({
              id: d._id,
              name: d.taskName,
              duration: d.duration,
              actualDuration: d.actualDuration,
              status: d.status
            }));

            return [...pending, ...dbTasks];
          });
        }
      } catch (err) {
        console.error("Failed to fetch focus sessions:", err);
      }
    };
    fetchFocusTasks();
  }, []);
  
  useEffect(() => {
    const pending = tasks.filter(t => t.status === 'pending');
    localStorage.setItem('focusPendingTasks', JSON.stringify(pending));
  }, [tasks]);

  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskDuration, setNewTaskDuration] = useState(25);
  
  const [activeTaskId, setActiveTaskId] = useState(() => localStorage.getItem('focusTaskId') || null);
  const [isFocusMode, setIsFocusMode] = useState(() => localStorage.getItem('isFocusMode') === 'true');
  const [timeLeft, setTimeLeft] = useState(() => {
    const savedPaused = localStorage.getItem('focusIsPaused') === 'true';
    if (savedPaused) {
      return Number(localStorage.getItem('focusTimeLeft')) || 0;
    }
    return 0;
  }); 
  const [focusDbId, setFocusDbId] = useState(() => localStorage.getItem('focusDbId') || null);
  const [isPaused, setIsPaused] = useState(() => localStorage.getItem('focusIsPaused') === 'true');

  const getActiveFocusTime = () => {
    const totalActive = Number(localStorage.getItem('focusTotalActiveMs')) || 0;
    const periodStart = Number(localStorage.getItem('focusCurrentPeriodStart'));
    const savedPaused = localStorage.getItem('focusIsPaused') === 'true';
    if (!savedPaused && periodStart) {
      return totalActive + (Date.now() - periodStart);
    }
    return totalActive;
  };

  // Flush the in-flight period into the running total. Must be called whenever
  // we transition from "running" to "paused" — including the auto-pause when
  // the timer hits 0. Otherwise the natural-completion path leaves the current
  // period unaccounted for, and handleCompleteSession sees actualDuration = 0.
  const flushActivePeriod = () => {
    const start = Number(localStorage.getItem('focusCurrentPeriodStart'));
    if (start) {
      const elapsed = Date.now() - start;
      const prevTotal = Number(localStorage.getItem('focusTotalActiveMs')) || 0;
      localStorage.setItem('focusTotalActiveMs', (prevTotal + elapsed).toString());
      localStorage.removeItem('focusCurrentPeriodStart');
    }
  };
  const [activeTaskName, setActiveTaskName] = useState(() => localStorage.getItem('focusTaskName') || '');
  const [activeTaskDuration, setActiveTaskDuration] = useState(() => Number(localStorage.getItem('focusTaskDuration')) || 0);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const wakeLockRef = useRef(null);

  const taskFromList = tasks.find(t => t.id === activeTaskId);
  const activeTask = taskFromList || (activeTaskId ? { name: activeTaskName, duration: activeTaskDuration } : null);
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const abandonedTasks = tasks.filter(t => t.status === 'abandoned').filter((t, index, self) => index === self.findIndex((obj) => obj.name === t.name));

  useEffect(() => {
    let interval = null;
    let syncInterval = null;
    
    if (isFocusMode && !isPaused) {
      interval = setInterval(() => {
        const endTime = Number(localStorage.getItem('focusEndTime'));
        if (endTime) {
          const remaining = Math.floor((endTime - Date.now()) / 1000);
          if (remaining > 0) {
            setTimeLeft(remaining);
          } else {
            flushActivePeriod();
            setTimeLeft(0);
            setIsPaused(true);
            localStorage.setItem('focusIsPaused', 'true');
            localStorage.setItem('focusTimeLeft', '0');
            setShowCompletionModal(true);
            clearInterval(interval);
          }
        }
      }, 1000);

      syncInterval = setInterval(async () => {
         if (focusDbId && activeTask) {
             const actualMins = Math.round(getActiveFocusTime() / 60000);
             try {
                await apiFetch(`${API_BASE}/focus/${focusDbId}`, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
                  body: JSON.stringify({ actualDuration: actualMins, status: 'in_progress' })
                });
             } catch (err) {}
         }
      }, 30000);
    }
    return () => {
       clearInterval(interval);
       if (syncInterval) clearInterval(syncInterval);
    };
  }, [isFocusMode, isPaused, activeTaskId, focusDbId, activeTask]);
  
  useEffect(() => {
    if (isFocusMode && activeTaskId) {
      const savedPaused = localStorage.getItem('focusIsPaused') === 'true';
      if (savedPaused) {
        return;
      }
      const endTime = Number(localStorage.getItem('focusEndTime'));
      if (endTime) {
        const remaining = Math.floor((endTime - Date.now()) / 1000);
        if (remaining > 0) {
          setTimeLeft(remaining);
        } else {
          flushActivePeriod();
          setTimeLeft(0);
          setIsPaused(true);
          localStorage.setItem('focusIsPaused', 'true');
          localStorage.setItem('focusTimeLeft', '0');
          setShowCompletionModal(true);
        }
      }
    }
  }, []);

  // Screen Wake Lock to prevent the screen from sleeping while the focus timer is active
  useEffect(() => {
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
          wakeLockRef.current.addEventListener('release', () => {
            console.log('Wake Lock was released');
            wakeLockRef.current = null;
          });
        }
      } catch (err) {
        console.error(`${err.name}, ${err.message}`);
      }
    };

    const releaseWakeLock = async () => {
      if (wakeLockRef.current !== null) {
        try {
          await wakeLockRef.current.release();
          wakeLockRef.current = null;
        } catch (err) {
          console.error(`${err.name}, ${err.message}`);
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isFocusMode && !isPaused) {
         if (!wakeLockRef.current) requestWakeLock();
      }
    };

    if (isFocusMode && !isPaused) {
      if (!wakeLockRef.current) {
        requestWakeLock();
      }
    } else {
      releaseWakeLock();
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseWakeLock();
    };
  }, [isFocusMode, isPaused]);

  const handleAddTask = () => {
    if (!newTaskName.trim() || newTaskDuration <= 0) return;
    setTasks(prev => [{
      id: Date.now().toString(),
      name: newTaskName,
      duration: newTaskDuration,
      status: 'pending'
    }, ...prev]);
    setNewTaskName('');
    setNewTaskDuration(25);
  };

  const handleEditTask = (task) => {
    setNewTaskName(task.name);
    setNewTaskDuration(task.duration);
    setTasks(prev => prev.filter(t => t.id !== task.id));
  };

  const handleDeleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const clearFocusStorage = () => {
    localStorage.removeItem('focusTaskId');
    localStorage.removeItem('isFocusMode');
    localStorage.removeItem('focusEndTime');
    localStorage.removeItem('focusDbId');
    localStorage.removeItem('focusTaskName');
    localStorage.removeItem('focusTaskDuration');
    localStorage.removeItem('focusStartTime');
    localStorage.removeItem('focusIsPaused');
    localStorage.removeItem('focusTimeLeft');
    localStorage.removeItem('focusTotalActiveMs');
    localStorage.removeItem('focusCurrentPeriodStart');
  };

  const handleStartTask = async (taskId, duration) => {
    setActiveTaskId(taskId);
    setIsFocusMode(true);
    setIsPaused(false);
    localStorage.setItem('focusIsPaused', 'false');
    localStorage.setItem('focusTimeLeft', (duration * 60).toString());
    const taskObj = tasks.find(t => t.id === taskId);
    
    const endTime = Date.now() + duration * 60 * 1000;
    localStorage.setItem('focusEndTime', endTime);
    localStorage.setItem('focusTaskId', taskId);
    localStorage.setItem('isFocusMode', 'true');
    localStorage.setItem('focusTaskName', taskObj.name);
    localStorage.setItem('focusTaskDuration', taskObj.duration);
    localStorage.setItem('focusStartTime', Date.now().toString());
    localStorage.setItem('focusTotalActiveMs', '0');
    localStorage.setItem('focusCurrentPeriodStart', Date.now().toString());
    
    setActiveTaskName(taskObj.name);
    setActiveTaskDuration(taskObj.duration);
    setTimeLeft(duration * 60);

    try {
      const resp = await apiFetch(`${API_BASE}/focus`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
        body: JSON.stringify({
          taskName: taskObj.name,
          duration: duration,
          actualDuration: 0,
          status: "in_progress"
        })
      });
      if (resp.ok) {
        const dbData = await resp.json();
        setFocusDbId(dbData._id);
        localStorage.setItem('focusDbId', dbData._id);
      } else {
        // Without a DB id, the completion PUT later will be skipped and the
        // session won't show up on the dashboard or rhythm graph. Warn now
        // so the user can stop or retry instead of focusing for nothing.
        toast.error("Couldn't start tracking on the server — this session won't be saved. Try again or check your connection.");
      }
    } catch(err) {
      console.error(err);
      toast.error("Couldn't start tracking on the server — this session won't be saved. Try again or check your connection.");
    }
  };

  const handleStopFocus = async () => {
    const currentDbId = focusDbId;
    const currentTaskId = activeTaskId;
    const actualDuration = Math.round(getActiveFocusTime() / 60000);

    if (currentTaskId) {
      setTasks(prev => prev.map(t => t.id === currentTaskId ? { ...t, status: 'abandoned', actualDuration } : t));
    }

    if (currentTaskId && currentDbId) {
      try {
        const resp = await apiFetch(`${API_BASE}/focus/${currentDbId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
          body: JSON.stringify({ actualDuration, status: "abandoned" })
        });
        if (!resp || !resp.ok) {
          alert("Failed to sync session with the server. Please check your connection. Your progress is saved locally.");
          return;
        }
        setHeatmapTrigger(prev => prev + 1);
      } catch (err) { 
        console.error('Failed to save abandoned session:', err);
        alert("Failed to sync session with the server. Please check your connection. Your progress is saved locally.");
        return;
      }
    }

    setIsFocusMode(false);
    clearFocusStorage();
    setActiveTaskId(null);
    setFocusDbId(null);
    setTimeLeft(0);
  };

  const handleCompleteSession = async () => {
    setShowCompletionModal(false);
    const currentDbId = focusDbId || localStorage.getItem('focusDbId');
    const actualDuration = Math.round(getActiveFocusTime() / 60000);

    if (activeTaskId) {
      setTasks(prev => prev.map(t => t.id === activeTaskId ? { ...t, status: 'completed', actualDuration } : t));
    }

    if (currentDbId) {
      try {
        const resp = await apiFetch(`${API_BASE}/focus/${currentDbId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
          body: JSON.stringify({ actualDuration, status: "completed" })
        });
        if (!resp || !resp.ok) {
          alert("Failed to sync session with the server. Please check your connection. Your progress is saved locally.");
          return;
        }
        setHeatmapTrigger(prev => prev + 1);
      } catch (err) { 
        console.error('Failed to save completed session:', err);
        alert("Failed to sync session with the server. Please check your connection. Your progress is saved locally.");
        return;
      }
    }

    setIsFocusMode(false);
    clearFocusStorage();
    setActiveTaskId(null);
    setFocusDbId(null);
    setTimeLeft(0);
  };

  const handleAddMoreTime = (extraMinutes) => {
    setShowCompletionModal(false);
    const newEndTime = Date.now() + extraMinutes * 60 * 1000;
    localStorage.setItem('focusEndTime', newEndTime);
    setTimeLeft(extraMinutes * 60);
    setIsPaused(false);
    localStorage.setItem('focusIsPaused', 'false');
    localStorage.setItem('focusCurrentPeriodStart', Date.now().toString());
  };

  const togglePause = () => {
    if (isPaused) {
      setIsPaused(false);
      localStorage.setItem('focusIsPaused', 'false');
      const newEndTime = Date.now() + timeLeft * 1000;
      localStorage.setItem('focusEndTime', newEndTime.toString());
      localStorage.setItem('focusCurrentPeriodStart', Date.now().toString());
    } else {
      setIsPaused(true);
      localStorage.setItem('focusIsPaused', 'true');
      localStorage.setItem('focusTimeLeft', timeLeft.toString());
      flushActivePeriod();
    }
  };

  // Round up to nearest minute so the last minute never reads "00".
  // It ticks down through 1 while the seconds remain, then the timer
  // hits 0 and the completion modal opens.
  const totalMinutesDisplayed = Math.ceil(timeLeft / 60);
  const hoursDisplay = Math.floor(totalMinutesDisplayed / 60);
  const minutesDisplay = totalMinutesDisplayed % 60;

  return (
    <div className="min-h-screen font-sans pb-20 relative overflow-hidden transition-colors duration-500 selection:bg-[color:var(--text-name)] selection:text-[color:var(--bg-page-focus)]" style={{ background: 'var(--bg-page-focus)' }}>

      <DashboardNav />

      <div className={`w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 z-10 relative transition-all duration-700 mt-8 ${isFocusMode ? 'blur-md opacity-40 scale-[0.98]' : 'opacity-100 scale-100'}`}>
        
        <div className="text-center mb-16">
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-serif italic mb-4 tracking-tight leading-none drop-shadow-sm" style={{ color: 'var(--text-name)' }}>Deep Work</h1>
          <p className="italic text-lg sm:text-xl font-serif" style={{ color: 'var(--text-secondary)' }}>Embrace the stillness of focused intention.</p>
        </div>

        <div className="mb-16 max-w-3xl mx-auto">
          <ActivityGraph heatmapTrigger={heatmapTrigger} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 max-w-5xl mx-auto">
          
          {/* Left Column: Priority Flow */}
          <div className="lg:col-span-7 flex flex-col space-y-6">
            <div className="flex justify-between items-end mb-2 pl-2">
               <h2 className="text-3xl font-serif italic text-[color:var(--text-primary)]">Priority Flow</h2>
               <span className="text-[10px] sm:text-xs uppercase tracking-widest text-[color:var(--text-name)] font-bold mb-1">{pendingTasks.length} REMAINING</span>
            </div>

            <div className="space-y-4">
               {pendingTasks.length === 0 ? (
                 <div className="text-center bg-[color:var(--bg-glass)] rounded-[32px] p-8 border border-[color:var(--border-glass)]">
                    <p className="text-[color:var(--text-name)] font-medium font-serif italic text-lg">No pending tasks. What's your next focus?</p>
                 </div>
               ) : (
                 pendingTasks.map(task => {
                    const tagInfo = getTag(task.name);
                    return (
                      <div key={task.id} className="bg-[color:var(--bg-card)] rounded-[40px] p-5 sm:p-6 flex items-center justify-between shadow-sm border border-transparent hover:border-[color:var(--border-card)] transition-all group">
                        <div className="flex items-center gap-4 sm:gap-6">
                            <button 
                              onClick={() => handleStartTask(task.id, task.duration)} 
                              className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-[color:var(--border-glass)] hover:border-[color:var(--text-name)] flex items-center justify-center transition-colors shrink-0 group-hover:bg-[color:var(--bg-card-hover)]"
                              title="Start Focus Session"
                            >
                              <Play className="text-[color:var(--text-name)] opacity-0 group-hover:opacity-100 transition-opacity ml-0.5" size={14} fill="currentColor" />
                            </button>
                            <div>
                              <h4 className="text-[color:var(--text-primary)] text-lg font-serif">{task.name}</h4>
                              <p className="text-[11px] sm:text-xs text-[color:var(--text-muted)] uppercase tracking-wider mt-1">Deep work session: {task.duration} minutes</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                          <span className={`${tagInfo.bg} ${tagInfo.text} text-[9px] sm:text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest hidden sm:block border border-[color:var(--border-glass)]`}>
                            {tagInfo.label}
                          </span>
                          
                          {/* Actions on Hover */}
                          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity gap-1 sm:gap-2">
                            <button onClick={() => handleEditTask(task)} className="p-1 sm:p-2 text-[color:var(--text-muted)] hover:text-[color:var(--text-name)] transition-colors"><Edit2 size={16} /></button>
                            <button onClick={() => handleDeleteTask(task.id)} className="p-1 sm:p-2 text-[color:var(--text-muted)] hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                          </div>
                        </div>
                      </div>
                    );
                 })
               )}
            </div>

            {/* Completed Flow */}
            {completedTasks.length > 0 && (
               <div className="mt-8 pt-8 border-t border-[color:var(--border-glass)]">
                  <h3 className="text-xl font-serif italic text-[color:var(--text-name)] mb-4 pl-2 opacity-80">Completed Today</h3>
                  <div className="space-y-3">
                     {completedTasks.map(task => (
                        <div key={task.id} className="bg-[color:var(--bg-card)] rounded-[32px] p-4 flex items-center justify-between shadow-sm border border-[color:var(--border-glass)]">
                           <div className="flex items-center gap-4 sm:gap-5">
                              <div className="w-6 h-6 rounded-full bg-[color:var(--bg-glass-strong)] flex items-center justify-center shrink-0">
                                 <Check size={14} className="text-[color:var(--text-name)]" strokeWidth={3} />
                              </div>
                              <span className="text-[color:var(--text-muted)] font-serif line-through decoration-[color:var(--text-name)] text-base">{task.name}</span>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            )}
            
            {abandonedTasks.length > 0 && (
              <div className="mt-4 pt-4">
                  <h3 className="text-xl font-serif italic text-red-500/80 mb-4 pl-2">Abandoned Today</h3>
                  <div className="space-y-3">
                     {abandonedTasks.map(task => (
                        <div key={task.id} className="bg-red-500/10 rounded-[32px] p-4 flex items-center justify-between border border-red-500/20">
                           <div className="flex items-center gap-4 sm:gap-5">
                              <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                                 <XCircle size={14} className="text-red-400" strokeWidth={3} />
                              </div>
                              <span className="text-red-400/80 font-serif text-base">{task.name}</span>
                           </div>
                           <button 
                             onClick={() => handleStartTask(task.id, task.duration)}
                             className="text-white bg-red-500/80 hover:bg-red-500 text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider transition-colors shadow-sm"
                           >
                             Retry
                           </button>
                        </div>
                     ))}
                  </div>
               </div>
            )}
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 flex flex-col space-y-6 relative z-20">
            
            {/* Today's Intent */}
            <div className="bg-[color:var(--bg-card)] p-8 sm:p-10 rounded-[40px] shadow-sm text-[color:var(--text-primary)] group relative z-10 transition-transform border border-[color:var(--border-card)]">
              <h3 className="text-2xl font-serif italic mb-6 text-[color:var(--text-name)]">Today's Intent</h3>
              <p className="text-[17px] font-serif italic text-[color:var(--text-secondary)] leading-relaxed group-hover:text-[color:var(--text-primary)] transition-colors">
                "Simplicity is the ultimate sophistication. Focus on the core pillars of growth without the noise of distraction."
              </p>
            </div>

            {/* "+" Button overlap in mockup between nodes */}
            <div className="hidden lg:flex absolute right-0 top-[260px] translate-x-4 -translate-y-1/2 z-30 w-14 h-14 bg-[color:var(--bg-card-hover)] text-[color:var(--text-name)] rounded-full items-center justify-center shadow-lg border-[6px] border-[color:var(--bg-page-focus)] pointer-events-none">
              <Plus size={24} strokeWidth={3} />
            </div>

            {/* New Objective */}
            <div className="bg-[color:var(--bg-card)] p-8 sm:p-10 rounded-[40px] shadow-sm border border-[color:var(--border-card)] relative z-10 mt-2">
              <h3 className="text-2xl font-serif italic text-[color:var(--text-name)] mb-6">New Objective</h3>
              <div className="space-y-4">
                 <input 
                   type="text" 
                   value={newTaskName}
                   onChange={(e) => setNewTaskName(e.target.value)}
                   placeholder="What is your focus?" 
                   className="w-full bg-[color:var(--bg-glass)] text-[color:var(--text-primary)] rounded-full px-6 py-4 outline-none transition-all shadow-sm font-serif italic placeholder:text-[color:var(--text-muted)] focus:ring-2 focus:ring-[color:var(--text-name)] border-none"
                 />
                 
                 <div className="flex gap-3 pt-2">
                   <button 
                     onClick={handleAddTask}
                     disabled={!newTaskName.trim()}
                     className="bg-[color:var(--bg-card-hover)] hover:bg-[color:var(--bg-glass-strong)] border border-[color:var(--border-glass)] text-[color:var(--text-primary)] hover:text-[color:var(--text-name)] rounded-full px-5 py-4 transition-all shadow-sm cursor-pointer flex-1 disabled:opacity-50 disabled:cursor-not-allowed group">
                     <span className="font-bold tracking-wide text-[11px] uppercase w-full text-center">Anchor Goal</span>
                   </button>
                   <div className="flex items-center bg-[color:var(--bg-glass)] rounded-full px-4 py-2 shadow-sm shrink-0 border border-transparent focus-within:border-[color:var(--text-name)] focus-within:ring-2 focus-within:ring-[color:var(--text-name)]/20 transition-all">
                       <Clock className="text-[color:var(--text-muted)]" size={16} />
                       <input 
                         type="number" 
                         value={newTaskDuration}
                         onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                         className="bg-transparent border-none text-[color:var(--text-primary)] outline-none font-bold ml-2 w-10 text-center text-sm"
                         min="1" max="120"
                       />
                       <span className="text-[color:var(--text-muted)] text-[9px] font-bold">MIN</span>
                   </div>
                 </div>
              </div>
            </div>

            {/* Daily Insight Image */}
            <div className="relative rounded-[40px] overflow-hidden shadow-sm h-[260px] group mb-8 mt-2 cursor-pointer">
               <img src="/daily_insight_desk.png" alt="Daily Insight" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
               <div className="absolute inset-0 bg-gradient-to-t from-[#203a11]/90 via-[#203a11]/30 to-transparent mix-blend-multiply"></div>
               <div className="absolute bottom-6 left-8 right-8">
                  <span className="text-[9px] font-bold text-white/70 tracking-[0.2em] uppercase mb-3 block">Daily Insight</span>
                  <p className="text-white text-xl font-serif italic drop-shadow-md">The art of doing less, better.</p>
               </div>
            </div>

          </div>
        </div>

        {/* Footer Area */}
        <div className="mt-32 text-center flex flex-col items-center">
            {/* <div classNgame="flex gap-8 mb-10">
               <a href="#" className="text-xs font-semibold text-[#849a7a] hover:text-[#31561f] transition-colors">Privacy</a>
               <a href="#" className="text-xs font-semibold text-[#849a7a] hover:text-[#31561f] transition-colors">Terms</a>
               <a href="#" className="text-xs font-semibold text-[#849a7a] hover:text-[#31561f] transition-colors">Support</a>
            </div> */}
            
            <h1 className="text-7xl sm:text-9xl font-black text-[#849a7a] opacity-10 tracking-tight select-none mb-4">humanOS</h1>
            {/* <p className="text-[10px] text-[#849a7a] font-serif italic text-center w-full pb-8">
               Focused with humanOS © {new Date().getFullYear()}
            </p> */}
        </div>

      </div>

      <AnimatePresence>
        {isFocusMode && activeTask && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[color:var(--bg-page-focus)] px-4 overflow-x-hidden overflow-y-auto custom-scrollbar"
          >
            {/* Animated Gradient Background */}
            <motion.div 
               className="absolute inset-0 z-0 opacity-20 mix-blend-screen fixed"
               animate={{ 
                 background: [
                   'radial-gradient(circle at 0% 0%, #dcead0 0%, transparent 60%)',
                   'radial-gradient(circle at 100% 100%, #dcead0 0%, transparent 60%)',
                   'radial-gradient(circle at 0% 100%, #dcead0 0%, transparent 60%)',
                   'radial-gradient(circle at 100% 0%, #dcead0 0%, transparent 60%)',
                   'radial-gradient(circle at 0% 0%, #dcead0 0%, transparent 60%)'
                 ]
               }}
               transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            />

            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="flex flex-col items-center justify-center w-full max-w-5xl relative z-10 min-h-full py-8 sm:py-12"
            >
              {/* Badge */}
              <div className="mb-4 sm:mb-8 flex items-center justify-center bg-[color:var(--bg-glass)] backdrop-blur-md border border-[color:var(--border-glass)] px-6 py-2.5 rounded-full shadow-sm text-[color:var(--text-name)] shrink-0 mt-auto">
                 <div className="relative flex h-3 w-3 items-center justify-center mr-3">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8fa747] opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4b7a32]"></span>
                 </div>
                <span className="text-xs sm:text-sm font-bold tracking-widest uppercase">Deep Work Session</span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-sans font-extrabold text-[color:var(--text-primary)] mb-6 sm:mb-10 text-center tracking-tight drop-shadow-sm w-full px-4 max-w-6xl leading-[1.1] shrink-0">
                {activeTask.name}
              </h1>

              {/* Cards Timer */}
              <div className="mb-8 sm:mb-10 shrink-0">
                <FlipClock hours={hoursDisplay} minutes={minutesDisplay} />
              </div>

              {/* Glassmorphism Panel */}
              <div className="w-full max-w-2xl bg-[color:var(--bg-glass)] backdrop-blur-xl border border-[color:var(--border-glass)] shadow-sm rounded-[40px] p-6 sm:p-4 flex flex-col items-center shrink-0 mb-auto">
                 
                 {/* Progress Bar */}
                 <div className="w-full mb-6 sm:mb-8">
                    <div className="flex justify-between items-center mb-2.5 px-2">
                       <span className="text-[10px] sm:text-xs font-bold text-[color:var(--text-muted)] uppercase tracking-widest">Session Progress</span>
                       <span className="text-[10px] sm:text-xs font-black text-[color:var(--text-name)]">
                          {Math.round(Math.max(0, ((activeTask.duration * 60 - timeLeft) / (activeTask.duration * 60)) * 100))}%
                       </span>
                    </div>
                    <div className="w-full h-3 sm:h-4 bg-[color:var(--bg-card-hover)] rounded-full overflow-hidden shadow-inner">
                       <motion.div 
                         className="h-full bg-[color:var(--text-name)] rounded-full relative"
                         initial={{ width: 0 }}
                         animate={{ width: `${Math.round(Math.max(0, ((activeTask.duration * 60 - timeLeft) / (activeTask.duration * 60)) * 100))}%` }}
                         transition={{ duration: 0.5 }}
                       >
                         {/* Subtle gloss effect on the bar */}
                         <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/20 rounded-full"></div>
                       </motion.div>
                    </div>
                 </div>

                 {/* Controls */}
                 <div className="flex items-center justify-center gap-6 sm:gap-10 mb-4 sm:mb-8">
                    <button 
                      onClick={handleStopFocus}
                      className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-[color:var(--bg-card)] hover:bg-[color:var(--bg-card-hover)] rounded-full shadow-sm border border-[color:var(--border-card)] transition-transform hover:scale-105 text-[color:var(--text-muted)] hover:text-red-500"
                      title="Abandon Session"
                    >
                       <Square className="fill-current" size={14} />
                    </button>
                    <button 
                      onClick={togglePause}
                      className="w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center bg-[color:var(--text-name)] hover:opacity-80 text-[color:var(--bg-page-focus)] rounded-full shadow-lg border border-[color:var(--border-glass)] transition-transform hover:scale-105"
                    >
                       {isPaused ? <Play size={28} className="fill-current ml-1.5" /> : <div className="flex gap-1.5"><div className="w-1.5 h-6 bg-[color:var(--bg-page-focus)] rounded-full" /><div className="w-1.5 h-6 bg-[color:var(--bg-page-focus)] rounded-full" /></div>}
                    </button>
                    <button 
                      onClick={handleCompleteSession}
                      className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-[color:var(--bg-card)] hover:bg-[color:var(--bg-card-hover)] rounded-full shadow-sm border border-[color:var(--border-card)] transition-transform hover:scale-105 text-[color:var(--text-muted)] hover:text-[color:var(--text-name)]"
                      title="Mark Complete"
                    >
                       <CheckCircle className="fill-current" size={18} />
                    </button>
                 </div>

                 {/* Stats Footer */}
                 <div className="w-full flex justify-between items-center px-2 sm:px-10 pt-6 border-t border-[color:var(--border-glass)]">
                    <div className="text-center">
                       <span className="block text-[9px] font-bold text-[color:var(--text-muted)] uppercase tracking-widest mb-1.5 drop-shadow-sm">Concentration</span>
                       <span className="text-sm sm:text-base font-black text-[color:var(--text-primary)]">High</span>
                    </div>
                    <div className="text-center">
                       <span className="block text-[9px] font-bold text-[color:var(--text-muted)] uppercase tracking-widest mb-1.5 drop-shadow-sm">Target</span>
                       <span className="text-sm sm:text-base font-black text-[color:var(--text-primary)]">{activeTask.duration} min</span>
                    </div>
                 </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Session Completion Modal */}
      <AnimatePresence>
        {showCompletionModal && activeTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              style={{background: isDark ? '#2d2828cc':'#ffffff4f'}}  
              className="w-full max-w-md bg-[color:var(--bg-card)] rounded-[32px] p-8 sm:p-10 shadow-2xl border border-[color:var(--border-card)] text-center"
            >
              {/* Celebration Icon */}
              <div className="w-16 h-16 mx-auto mb-6 bg-[color:var(--bg-glass)] border border-[color:var(--border-glass)] rounded-full flex items-center justify-center">
                <CheckCircle size={32} className="text-[color:var(--text-name)]" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[color:var(--text-primary)] mb-2">Time's Up!</h2>
              <p className="text-[color:var(--text-muted)] text-sm sm:text-base mb-8">
                Your <span className="font-bold text-[color:var(--text-name)]">{activeTask.duration} min</span> session for <span className="font-bold text-[color:var(--text-name)]">{activeTask.name}</span> is complete.
              </p>

              {/* Complete Button */}
              <button
                onClick={handleCompleteSession}
                className="w-full bg-[color:var(--text-name)] hover:opacity-80 text-[color:var(--bg-page-focus)] font-bold py-4 px-6 rounded-full shadow-md transition-all hover:-translate-y-0.5 mb-4 text-sm uppercase tracking-wider"
              >
                <span className="flex items-center justify-center gap-2">
                  <Check size={18} strokeWidth={3} />
                  Mark Session Complete
                </span>
              </button>

              {/* Add More Time */}
              <p className="text-[10px] font-bold text-[color:var(--text-muted)] uppercase tracking-widest mb-3">Need more time?</p>
              <div className="flex gap-2 justify-center">
                {[5, 10, 15].map(mins => (
                  <button
                    key={mins}
                    onClick={() => handleAddMoreTime(mins)}
                    className="flex items-center gap-1.5 bg-[color:var(--bg-card-hover)] hover:bg-[color:var(--bg-glass-strong)] text-[color:var(--text-primary)] hover:text-[color:var(--text-name)] font-bold py-2.5 px-4 rounded-full border border-[color:var(--border-card)] transition-all hover:scale-105 text-xs"
                  >
                    <Plus size={12} strokeWidth={3} />
                    {mins} min
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}