import { apiFetch } from "../utils/api";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, CheckCircle, Clock, Plus, Target, Check, Briefcase, XCircle, Edit2, Trash2 } from 'lucide-react';
import FlipClock from '../features/vision/FlipClock';
import ActivityGraph from '../features/vision/ActivityGraph';

// helper for tags
const getTag = (name) => {
   const lower = name.toLowerCase();
   if (lower.includes('brand') || lower.includes('design') || lower.includes('creative') || lower.includes('strategy')) return { label: 'STRATEGIC', bg: 'bg-[#a3e665]', text: 'text-[#31561f]' };
   if (lower.includes('review') || lower.includes('analyze') || lower.includes('audit')) return { label: 'REVIEW', bg: 'bg-[#d3e3c8]', text: 'text-[#467023]' };
   return { label: 'FOCUS', bg: 'bg-[#dcead0]', text: 'text-[#31561f]' };
};

export default function Focus() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('focusPendingTasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [heatmapTrigger, setHeatmapTrigger] = useState(0);
  
  useEffect(() => {
    const fetchFocusTasks = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await apiFetch("http://localhost:5000/api/focus?today=true", {
          headers: { "Authorization": `Bearer ${token}` }
        });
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
  const [timeLeft, setTimeLeft] = useState(0); 
  const [focusDbId, setFocusDbId] = useState(() => localStorage.getItem('focusDbId') || null);
  const [isPaused, setIsPaused] = useState(false);
  const [activeTaskName, setActiveTaskName] = useState(() => localStorage.getItem('focusTaskName') || '');
  const [activeTaskDuration, setActiveTaskDuration] = useState(() => Number(localStorage.getItem('focusTaskDuration')) || 0);
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  const taskFromList = tasks.find(t => t.id === activeTaskId);
  const activeTask = taskFromList || (activeTaskId ? { name: activeTaskName, duration: activeTaskDuration } : null);
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const abandonedTasks = tasks.filter(t => t.status === 'abandoned');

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
            setTimeLeft(0);
            setIsPaused(true);
            setShowCompletionModal(true);
            clearInterval(interval);
          }
        }
      }, 1000);

      syncInterval = setInterval(async () => {
         if (focusDbId && activeTask) {
             const startTime = Number(localStorage.getItem('focusStartTime'));
             const actualMins = startTime ? Math.round((Date.now() - startTime) / 60000) : 0;
             try {
               await apiFetch(`http://localhost:5000/api/focus/${focusDbId}`, {
                 method: "PUT",
                 headers: { "Content-Type": "application/json", "Authorization": `Bearer ${localStorage.getItem("token")}` },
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
      const endTime = Number(localStorage.getItem('focusEndTime'));
      if (endTime) {
        const remaining = Math.floor((endTime - Date.now()) / 1000);
        if (remaining > 0) {
          setTimeLeft(remaining);
        } else {
          setTimeLeft(0);
          setIsPaused(true);
          setShowCompletionModal(true);
        }
      }
    }
  }, []);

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
  };

  const handleStartTask = async (taskId, duration) => {
    setActiveTaskId(taskId);
    setIsFocusMode(true);
    setIsPaused(false);
    const taskObj = tasks.find(t => t.id === taskId);
    
    const endTime = Date.now() + duration * 60 * 1000;
    localStorage.setItem('focusEndTime', endTime);
    localStorage.setItem('focusTaskId', taskId);
    localStorage.setItem('isFocusMode', 'true');
    localStorage.setItem('focusTaskName', taskObj.name);
    localStorage.setItem('focusTaskDuration', taskObj.duration);
    localStorage.setItem('focusStartTime', Date.now().toString());
    
    setActiveTaskName(taskObj.name);
    setActiveTaskDuration(taskObj.duration);
    setTimeLeft(duration * 60);

    try {
      const resp = await apiFetch("http://localhost:5000/api/focus", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${localStorage.getItem("token")}` },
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
      }
    } catch(err) { console.error(err); }
  };

  const handleStopFocus = async () => {
    const startTime = Number(localStorage.getItem('focusStartTime'));
    const currentDbId = focusDbId;
    const currentTaskId = activeTaskId;
    const actualDuration = startTime ? Math.round((Date.now() - startTime) / 60000) : 
      Math.max(0, (activeTask ? activeTask.duration : activeTaskDuration) - Math.floor(timeLeft / 60));

    if (currentTaskId) {
      setTasks(prev => prev.map(t => t.id === currentTaskId ? { ...t, status: 'abandoned', actualDuration } : t));
    }

    if (currentTaskId && currentDbId) {
      try {
        await apiFetch(`http://localhost:5000/api/focus/${currentDbId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${localStorage.getItem("token")}` },
          body: JSON.stringify({ actualDuration, status: "abandoned" })
        });
        setHeatmapTrigger(prev => prev + 1);
      } catch (err) { console.error('Failed to save abandoned session:', err); }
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
    const startTime = Number(localStorage.getItem('focusStartTime'));
    const actualDuration = startTime ? Math.round((Date.now() - startTime) / 60000) : 
      Math.max(0, (activeTask ? activeTask.duration : activeTaskDuration) - Math.floor(timeLeft / 60));

    if (activeTaskId) {
      setTasks(prev => prev.map(t => t.id === activeTaskId ? { ...t, status: 'completed', actualDuration } : t));
    }

    if (currentDbId) {
      try {
        await apiFetch(`http://localhost:5000/api/focus/${currentDbId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${localStorage.getItem("token")}` },
          body: JSON.stringify({ actualDuration, status: "completed" })
        });
        setHeatmapTrigger(prev => prev + 1);
      } catch (err) { console.error('Failed to save completed session:', err); }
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
  };

  const togglePause = () => {
    if (isPaused) {
      setIsPaused(false);
      const newEndTime = Date.now() + timeLeft * 1000;
      localStorage.setItem('focusEndTime', newEndTime);
    } else {
      setIsPaused(true);
    }
  };

  const hoursDisplay = Math.floor(timeLeft / 3600);
  const minutesDisplay = Math.floor((timeLeft % 3600) / 60);

  return (
    <div className="min-h-screen bg-[#f1f6ea] font-sans pb-20 relative overflow-hidden pt-16 sm:pt-24 selection:bg-[#4f801e] selection:text-white">

      <div className={`w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 z-10 relative transition-all duration-700 ${isFocusMode ? 'blur-md opacity-40 scale-[0.98]' : 'opacity-100 scale-100'}`}>
        
        <div className="text-center mb-16">
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-serif italic text-[#31561f] mb-4 tracking-tight leading-none drop-shadow-sm">Deep Work</h1>
          <p className="text-[#849a7a] italic text-lg sm:text-xl font-serif">Embrace the stillness of focused intention.</p>
        </div>

        <div className="mb-16 max-w-3xl mx-auto">
          <ActivityGraph heatmapTrigger={heatmapTrigger} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 max-w-5xl mx-auto">
          
          {/* Left Column: Priority Flow */}
          <div className="lg:col-span-7 flex flex-col space-y-6">
            <div className="flex justify-between items-end mb-2 pl-2">
               <h2 className="text-3xl font-serif italic text-[#31561f]">Priority Flow</h2>
               <span className="text-[10px] sm:text-xs uppercase tracking-widest text-[#7c9a72] font-bold mb-1">{pendingTasks.length} REMAINING</span>
            </div>

            <div className="space-y-4">
               {pendingTasks.length === 0 ? (
                 <div className="text-center bg-white/50 rounded-[32px] p-8 border border-[#dce9d5]">
                    <p className="text-[#7c9a72] font-medium font-serif italic text-lg">No pending tasks. What's your next focus?</p>
                 </div>
               ) : (
                 pendingTasks.map(task => {
                    const tagInfo = getTag(task.name);
                    return (
                      <div key={task.id} className="bg-white rounded-[40px] p-5 sm:p-6 flex items-center justify-between shadow-[0_4px_20px_rgba(49,86,31,0.03)] border border-transparent hover:border-[#d5ead0] transition-all group">
                        <div className="flex items-center gap-4 sm:gap-6">
                            <button 
                              onClick={() => handleStartTask(task.id, task.duration)} 
                              className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-[#d5ebd0] hover:border-[#31561f] flex items-center justify-center transition-colors shrink-0 group-hover:bg-[#f3f9ef]"
                              title="Start Focus Session"
                            >
                              <Play className="text-[#31561f] opacity-0 group-hover:opacity-100 transition-opacity ml-0.5" size={14} fill="currentColor" />
                            </button>
                            <div>
                              <h4 className="text-slate-800 text-lg font-serif">{task.name}</h4>
                              <p className="text-[11px] sm:text-xs text-[#7c9a72] uppercase tracking-wider mt-1">Deep work session: {task.duration} minutes</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                          <span className={`${tagInfo.bg} ${tagInfo.text} text-[9px] sm:text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest hidden sm:block`}>
                            {tagInfo.label}
                          </span>
                          
                          {/* Actions on Hover */}
                          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity gap-1 sm:gap-2">
                            <button onClick={() => handleEditTask(task)} className="p-1 sm:p-2 text-[#a8bda0] hover:text-[#31561f] transition-colors"><Edit2 size={16} /></button>
                            <button onClick={() => handleDeleteTask(task.id)} className="p-1 sm:p-2 text-[#a8bda0] hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                          </div>
                        </div>
                      </div>
                    );
                 })
               )}
            </div>

            {/* Completed Flow */}
            {completedTasks.length > 0 && (
               <div className="mt-8 pt-8 border-t border-[#d8e6cb]">
                  <h3 className="text-xl font-serif italic text-[#4b7a32] mb-4 pl-2 opacity-80">Completed Today</h3>
                  <div className="space-y-3">
                     {completedTasks.map(task => (
                        <div key={task.id} className="bg-white/40 rounded-[32px] p-4 flex items-center justify-between shadow-sm border border-[#eafdcd]/50">
                           <div className="flex items-center gap-4 sm:gap-5">
                              <div className="w-6 h-6 rounded-full bg-[#e8f1de] flex items-center justify-center shrink-0">
                                 <Check size={14} className="text-[#649e41]" strokeWidth={3} />
                              </div>
                              <span className="text-[#7c9a72] font-serif line-through decoration-[#b5cda5] text-base">{task.name}</span>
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
                        <div key={task.id} className="bg-red-50/50 rounded-[32px] p-4 flex items-center justify-between border border-red-100/50">
                           <div className="flex items-center gap-4 sm:gap-5">
                              <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                                 <XCircle size={14} className="text-red-500" strokeWidth={3} />
                              </div>
                              <span className="text-red-500/80 font-serif text-base">{task.name}</span>
                           </div>
                           <button 
                             onClick={() => handleStartTask(task.id, task.duration)}
                             className="text-white bg-red-400 hover:bg-red-500 text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider transition-colors shadow-sm"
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
            <div className="bg-[#416e20] p-8 sm:p-10 rounded-[40px] shadow-sm text-white group relative z-10 transition-transform">
              <h3 className="text-2xl font-serif italic mb-6 text-[#d9ebd0]">Today's Intent</h3>
              <p className="text-[17px] font-serif italic text-white/90 leading-relaxed group-hover:text-white transition-colors">
                "Simplicity is the ultimate sophistication. Focus on the core pillars of growth without the noise of distraction."
              </p>
            </div>

            {/* "+" Button overlap in mockup between nodes */}
            <div className="hidden lg:flex absolute right-0 top-[260px] translate-x-4 -translate-y-1/2 z-30 w-14 h-14 bg-[#416e20] text-white rounded-full items-center justify-center shadow-lg border-[6px] border-[#f1f6ea] pointer-events-none">
              <Plus size={24} strokeWidth={3} />
            </div>

            {/* New Objective */}
            <div className="bg-[#eff5e9] p-8 sm:p-10 rounded-[40px] shadow-sm border border-[#d6e5cc] relative z-10 mt-2">
              <h3 className="text-2xl font-serif italic text-[#31561f] mb-6">New Objective</h3>
              <div className="space-y-4">
                 <input 
                   type="text" 
                   value={newTaskName}
                   onChange={(e) => setNewTaskName(e.target.value)}
                   placeholder="What is your focus?" 
                   className="w-full bg-white text-slate-700 rounded-full px-6 py-4 outline-none transition-all shadow-sm font-serif italic placeholder:text-slate-300 focus:ring-2 focus:ring-[#8fa747] border-none"
                 />
                 
                 <div className="flex gap-3 pt-2">
                   <button 
                     onClick={handleAddTask}
                     disabled={!newTaskName.trim()}
                     className="bg-[#416e20] hover:bg-[#31561f] text-white rounded-full px-5 py-4 transition-all shadow-sm cursor-pointer flex-1 disabled:opacity-50 disabled:cursor-not-allowed group">
                     <span className="font-bold tracking-wide text-[11px] uppercase w-full text-center">Anchor Goal</span>
                   </button>
                   <div className="flex items-center bg-white rounded-full px-4 py-2 shadow-sm shrink-0 border border-transparent focus-within:border-[#8fa747] focus-within:ring-2 focus-within:ring-[#8fa747]/20 transition-all">
                       <Clock className="text-[#aebfa1]" size={16} />
                       <input 
                         type="number" 
                         value={newTaskDuration}
                         onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                         className="bg-transparent border-none text-[#31561f] outline-none font-bold ml-2 w-10 text-center text-sm"
                         min="1" max="120"
                       />
                       <span className="text-[#aebfa1] text-[9px] font-bold">MIN</span>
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
            <div className="flex gap-8 mb-10">
               <a href="#" className="text-xs font-semibold text-[#849a7a] hover:text-[#31561f] transition-colors">Privacy</a>
               <a href="#" className="text-xs font-semibold text-[#849a7a] hover:text-[#31561f] transition-colors">Terms</a>
               <a href="#" className="text-xs font-semibold text-[#849a7a] hover:text-[#31561f] transition-colors">Support</a>
            </div>
            
            <h1 className="text-7xl sm:text-9xl font-black text-[#849a7a] opacity-10 tracking-tight select-none mb-4">humanOS</h1>
            <p className="text-[10px] text-[#849a7a] font-serif italic text-center w-full pb-8">
               Focused with humanOS © 2024
            </p>
        </div>

      </div>

      <AnimatePresence>
        {isFocusMode && activeTask && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#f1f6ea] px-4 overflow-x-hidden overflow-y-auto custom-scrollbar"
          >
            {/* Animated Gradient Background */}
            <motion.div 
               className="absolute inset-0 z-0 opacity-60 mix-blend-multiply fixed"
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
              <div className="mb-4 sm:mb-8 flex items-center justify-center bg-white/60 backdrop-blur-md border border-[#d6e5cc] px-6 py-2.5 rounded-full shadow-sm text-[#4b7a32] shrink-0 mt-auto">
                 <div className="relative flex h-3 w-3 items-center justify-center mr-3">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8fa747] opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4b7a32]"></span>
                 </div>
                <span className="text-xs sm:text-sm font-bold tracking-widest uppercase">Deep Work Session</span>
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-sans font-black text-[#2a3d24] mb-6 sm:mb-10 text-center tracking-tight drop-shadow-sm max-w-4xl leading-[1.1] shrink-0">
                {activeTask.name}
              </h1>

              {/* Cards Timer */}
              <div className="mb-8 sm:mb-10 shrink-0">
                <FlipClock hours={hoursDisplay} minutes={minutesDisplay} />
              </div>

              {/* Glassmorphism Panel */}
              <div className="w-full max-w-2xl bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_20px_50px_rgba(49,86,31,0.06)] rounded-[40px] p-6 sm:p-4 flex flex-col items-center shrink-0 mb-auto">
                 
                 {/* Progress Bar */}
                 <div className="w-full mb-6 sm:mb-8">
                    <div className="flex justify-between items-center mb-2.5 px-2">
                       <span className="text-[10px] sm:text-xs font-bold text-[#6a875a] uppercase tracking-widest">Session Progress</span>
                       <span className="text-[10px] sm:text-xs font-black text-[#4b7a32]">
                          {Math.round(Math.max(0, ((activeTask.duration * 60 - timeLeft) / (activeTask.duration * 60)) * 100))}%
                       </span>
                    </div>
                    <div className="w-full h-3 sm:h-4 bg-[#e8efdf] rounded-full overflow-hidden shadow-inner">
                       <motion.div 
                         className="h-full bg-[#416e20] rounded-full relative"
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
                      className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-white/70 hover:bg-white rounded-full shadow-sm border border-white transition-transform hover:scale-105 text-[#6a875a] hover:text-red-500"
                      title="Abandon Session"
                    >
                       <Square className="fill-current" size={14} />
                    </button>
                    <button 
                      onClick={togglePause}
                      className="w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center bg-[#416e20] hover:bg-[#31561f] text-white rounded-full shadow-lg border border-[#52872a] transition-transform hover:scale-105"
                    >
                       {isPaused ? <Play size={28} className="fill-current ml-1.5" /> : <div className="flex gap-1.5"><div className="w-1.5 h-6 bg-white rounded-full" /><div className="w-1.5 h-6 bg-white rounded-full" /></div>}
                    </button>
                    <button 
                      onClick={handleCompleteSession}
                      className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-white/70 hover:bg-white rounded-full shadow-sm border border-white transition-transform hover:scale-105 text-[#6a875a] hover:text-[#416e20]"
                      title="Mark Complete"
                    >
                       <CheckCircle className="fill-current" size={18} />
                    </button>
                 </div>

                 {/* Stats Footer */}
                 <div className="w-full flex justify-between items-center px-2 sm:px-10 pt-6 border-t border-[#d8e6cb]/60">
                    <div className="text-center">
                       <span className="block text-[9px] font-bold text-[#6a875a] uppercase tracking-widest mb-1.5 drop-shadow-sm">Concentration</span>
                       <span className="text-sm sm:text-base font-black text-[#2a3d24]">High</span>
                    </div>
                    <div className="text-center">
                       <span className="block text-[9px] font-bold text-[#6a875a] uppercase tracking-widest mb-1.5 drop-shadow-sm">Target</span>
                       <span className="text-sm sm:text-base font-black text-[#2a3d24]">{activeTask.duration} min</span>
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
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-md bg-white rounded-[32px] p-8 sm:p-10 shadow-[0_30px_80px_rgba(0,0,0,0.15)] text-center"
            >
              {/* Celebration Icon */}
              <div className="w-16 h-16 mx-auto mb-6 bg-[#e8f1de] rounded-full flex items-center justify-center">
                <CheckCircle size={32} className="text-[#416e20]" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[#2a3d24] mb-2">Time's Up!</h2>
              <p className="text-[#6a875a] text-sm sm:text-base mb-8">
                Your <span className="font-bold text-[#31561f]">{activeTask.duration} min</span> session for <span className="font-bold text-[#31561f]">{activeTask.name}</span> is complete.
              </p>

              {/* Complete Button */}
              <button
                onClick={handleCompleteSession}
                className="w-full bg-[#416e20] hover:bg-[#31561f] text-white font-bold py-4 px-6 rounded-full shadow-md transition-all hover:-translate-y-0.5 mb-4 text-sm uppercase tracking-wider"
              >
                <span className="flex items-center justify-center gap-2">
                  <Check size={18} strokeWidth={3} />
                  Mark Session Complete
                </span>
              </button>

              {/* Add More Time */}
              <p className="text-[10px] font-bold text-[#849a7a] uppercase tracking-widest mb-3">Need more time?</p>
              <div className="flex gap-2 justify-center">
                {[5, 10, 15].map(mins => (
                  <button
                    key={mins}
                    onClick={() => handleAddMoreTime(mins)}
                    className="flex items-center gap-1.5 bg-[#f1f6ea] hover:bg-[#e8f1de] text-[#31561f] font-bold py-2.5 px-4 rounded-full border border-[#d6e5cc] transition-all hover:scale-105 text-xs"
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