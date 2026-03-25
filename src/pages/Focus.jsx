import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, CheckCircle, Clock, Plus, Target, Check, Briefcase, XCircle, Edit2, Trash2 } from 'lucide-react';
import FlipClock from '../features/vision/FlipClock';
import ActivityGraph from '../features/vision/ActivityGraph';

export default function Focus() {
  const [tasks, setTasks] = useState([]);
  const [heatmapTrigger, setHeatmapTrigger] = useState(0);
  
  // Fetch today's focus sessions from the database
  useEffect(() => {
    const fetchFocusTasks = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/focus?today=true");
        if (response.ok) {
          const data = await response.json();
          setTasks(prev => {
            const pending = prev.filter(t => t.status === 'pending');
            const dbTasks = data.map(d => ({
              id: d._id,
              name: d.taskName,
              duration: d.duration,
              status: d.status
            }));
            // Merge pending with DB tasks
            return [...pending, ...dbTasks];
          });
        }
      } catch (err) {
        console.error("Failed to fetch focus sessions:", err);
      }
    };
    fetchFocusTasks();
  }, []);
  
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskDuration, setNewTaskDuration] = useState(25);
  
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0); 

  // Derived state
  const activeTask = tasks.find(t => t.id === activeTaskId);
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const abandonedTasks = tasks.filter(t => t.status === 'abandoned');

  // Timer tick effect
  useEffect(() => {
    let interval = null;
    if (isFocusMode && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isFocusMode && timeLeft === 0) {
      handleCompleteSession();
    }
    return () => clearInterval(interval);
  }, [isFocusMode, timeLeft]);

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

  const handleStartTask = (taskId, duration) => {
    setActiveTaskId(taskId);
    setTimeLeft(duration * 60);
    setIsFocusMode(true);
  };

  const handleStopFocus = async () => {
    setIsFocusMode(false);
    if (activeTaskId) {
      const taskToUpdate = tasks.find(t => t.id === activeTaskId);
      setTasks(prev => prev.map(t => 
        t.id === activeTaskId ? { ...t, status: 'abandoned' } : t
      ));
      
      try {
        await fetch("http://localhost:5000/api/focus", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            taskName: taskToUpdate.name,
            duration: taskToUpdate.duration,
            status: "abandoned"
          })
        });
        setHeatmapTrigger(prev => prev + 1);
      } catch (err) {
        console.error("Failed to save abandoned session:", err);
      }
    }
    setActiveTaskId(null);
    setTimeLeft(0);
  };

  const handleCompleteSession = async () => {
    setIsFocusMode(false);
    if (activeTaskId) {
      const taskToUpdate = tasks.find(t => t.id === activeTaskId);
      setTasks(prev => prev.map(t => 
        t.id === activeTaskId ? { ...t, status: 'completed' } : t
      ));

      try {
        await fetch("http://localhost:5000/api/focus", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            taskName: taskToUpdate.name,
            duration: taskToUpdate.duration,
            status: "completed"
          })
        });
        setHeatmapTrigger(prev => prev + 1);
      } catch (err) {
        console.error("Failed to save completed session:", err);
      }
    }
    setActiveTaskId(null);
    setTimeLeft(0);
  };

  const hoursDisplay = Math.floor(timeLeft / 3600);
  const minutesDisplay = Math.floor((timeLeft % 3600) / 60);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f0f8e3] to-[#e4f1cd] font-sans pb-20 relative overflow-hidden">
      
      {/* Background blobs */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/60 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#BED773]/20 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute bottom-40 -left-40 w-96 h-96 bg-[#E2F4C6]/40 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* Main Focus UI Background Context */}
      <div className={`w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 md:mt-16 z-10 relative transition-all duration-700 ${isFocusMode ? 'blur-md opacity-40 scale-[0.98]' : 'opacity-100 scale-100'}`}>
        
        <div className="mb-8">
           <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800">Focus Dashboard</h1>
           <p className="text-slate-500 font-medium">Select a task and enter deep work mode.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column: Task List */}
          <div className="lg:col-span-7 flex flex-col space-y-8">
            
            {/* Add Task Input Card */}
            <div className="bg-white/40 backdrop-blur-xl border border-white/60 p-6 sm:p-8 rounded-[32px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] w-full">
              <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Target className="text-[#a4cc49]" /> 
                Set a New Goal
              </h3>
              
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <input 
                  type="text" 
                  value={newTaskName}
                  onChange={(e) => setNewTaskName(e.target.value)}
                  placeholder="Task Name" 
                  className="w-full bg-white/60 focus:bg-white border-2 border-white/80 focus:border-[#c5df8b] text-slate-800 rounded-2xl px-5 py-4 outline-none transition-all shadow-sm font-medium"
                />
                <div className="flex items-center gap-3 bg-white/60 rounded-2xl px-4 py-1 border-2 border-white/80 focus-within:bg-white focus-within:border-[#c5df8b] transition-all shadow-sm shrink-0 w-full sm:w-auto h-[60px]">
                  <Clock className="text-slate-400" size={20} />
                  <input 
                    type="number" 
                    value={newTaskDuration}
                    onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                    className="bg-transparent border-none text-slate-800 outline-none font-bold text-lg w-16"
                    min="1"
                    max="120"
                  />
                  <span className="text-slate-400 font-bold text-sm">MIN</span>
                </div>
                <button 
                  onClick={handleAddTask}
                  disabled={!newTaskName.trim()}
                  className="w-full sm:w-auto h-[60px] bg-[#c5df8b] hover:bg-[#b4d455] text-white font-black px-6 rounded-2xl shadow-md transition-all shrink-0 disabled:opacity-50 flex items-center justify-center"
                >
                  <Plus strokeWidth={3} />
                </button>
              </div>
            </div>

            {/* Pending Tasks List */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-700 pl-2">Pending Tasks Today</h3>
              {pendingTasks.length === 0 ? (
                <div className="text-center bg-white/30 backdrop-blur-sm rounded-3xl p-8 border border-white/60 shadow-sm">
                   <p className="text-slate-500 font-medium">No pending tasks! You're all caught up.</p>
                </div>
              ) : (
                pendingTasks.map(task => (
                  <div key={task.id} className="bg-white/60 hover:bg-white transition-all backdrop-blur-md rounded-2xl p-5 flex items-center justify-between shadow-sm border border-white/80 group">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#f0f8e3] flex items-center justify-center shadow-inner pt-1 shrink-0">
                          <Briefcase className="text-[#a4cc49]" size={22} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-lg line-clamp-1">{task.name}</h4>
                          <span className="text-sm text-slate-500 font-medium">{task.duration} mins block</span>
                        </div>
                     </div>
                     <div className="flex items-center gap-1 sm:gap-2 shrink-0 ml-2 sm:ml-4">
                       <button 
                         onClick={() => handleEditTask(task)}
                         className="p-2 rounded-xl text-slate-400 hover:text-[#8ea73e] hover:bg-[#c5df8b]/20 transition-all focus:outline-none"
                         title="Edit Task"
                       >
                         <Edit2 size={18} />
                       </button>
                       <button 
                         onClick={() => handleDeleteTask(task.id)}
                         className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all focus:outline-none"
                         title="Delete Task"
                       >
                         <Trash2 size={18} />
                       </button>
                       <button 
                         onClick={() => handleStartTask(task.id, task.duration)}
                         className="bg-[#c5df8b]/20 hover:bg-[#c5df8b] text-[#8ea73e] hover:text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold shadow-sm transition-all flex items-center gap-2"
                       >
                         <Play size={18} fill="currentColor" />
                         <span className="hidden sm:inline">Focus</span>
                       </button>
                     </div>
                  </div>
                ))
              )}
            </div>

          </div>

          {/* Right Column: Stats Panel */}
          <div className="lg:col-span-5">
             <div className="bg-gradient-to-br from-[#c5df8b] to-[#a4cc49] p-8 rounded-[40px] shadow-[0_10px_40px_rgba(164,204,73,0.3)] text-white relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-2xl"></div>
                <div className="relative z-10">
                   <h3 className="text-xl font-extrabold mb-1">Weekly Focus Stats</h3>
                   <p className="text-white/80 font-medium text-sm mb-8">Keep the momentum going!</p>
                   
                   <div className="flex items-end gap-3 mb-8">
                     <span className="text-7xl font-black leading-none">{completedTasks.length}</span>
                     <span className="text-xl font-bold pb-2 text-white/90">Tasks <br/>Completed</span>
                   </div>

                   <div className="space-y-3">
                     <h4 className="font-bold text-white/90 text-sm uppercase tracking-wider mb-4">Completed Today</h4>
                     <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 scrollbar-themed">
                       {completedTasks.length === 0 ? (
                          <p className="text-white/60 text-sm font-medium">Nothing logged today yet.</p>
                       ) : (
                          completedTasks.map(task => (
                             <div key={task.id} className="bg-white/20 backdrop-blur-md rounded-xl p-4 flex items-center justify-between border border-white/20">
                               <span className="font-semibold line-clamp-1 pr-4">{task.name}</span>
                               <CheckCircle size={18} className="text-[#eaf5d4] shrink-0" />
                             </div>
                          ))
                       )}
                     </div>
                   </div>

                   {/* Abandoned Tasks */}
                   {abandonedTasks.length > 0 && (
                     <div className="space-y-3 mt-6 pt-6 border-t border-white/20">
                       <h4 className="font-bold text-red-100/90 text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
                         <XCircle size={16} /> Abandoned Today
                       </h4>
                       <div className="space-y-3 max-h-[160px] overflow-y-auto pr-2 scrollbar-themed">
                         {abandonedTasks.map(task => (
                             <div key={task.id} className="bg-red-500/20 backdrop-blur-md rounded-xl p-3 sm:p-4 flex items-center justify-between border border-red-500/30 group">
                               <span className="font-semibold line-clamp-1 pr-3 text-red-50">{task.name}</span>
                               <button 
                                 onClick={() => handleStartTask(task.id, task.duration)}
                                 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500 hover:text-white text-red-200 text-xs font-bold transition-all shadow-sm shrink-0"
                               >
                                 <Play size={12} fill="currentColor" />
                                 Retry
                               </button>
                             </div>
                         ))}
                       </div>
                     </div>
                   )}
                </div>
             </div>
          </div>
        </div>

        {/* Contribution Activity Graph */}
        <ActivityGraph heatmapTrigger={heatmapTrigger} />
      </div>

      {/* Extreme Blur Interstitial Modal - FOCUS MODE */}
      <AnimatePresence>
        {isFocusMode && activeTask && (
          <motion.div 
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(40px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#f0f8e3]/80 px-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="flex flex-col items-center w-full"
            >
              <div className="mb-12 sm:mb-20 text-center">
                <h2 className="text-xl sm:text-2xl font-bold text-[#8fa747] mb-2 tracking-widest uppercase">Deep Focus actively running</h2>
                <h1 className="text-4xl sm:text-6xl font-black text-slate-800 drop-shadow-sm max-w-3xl mx-auto leading-tight">
                  {activeTask.name}
                </h1>
              </div>

              <FlipClock hours={hoursDisplay} minutes={minutesDisplay} />

              <div className="mt-20 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                 <button 
                   onClick={handleStopFocus}
                   className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/40 backdrop-blur-md hover:bg-white/60 text-slate-600 font-bold px-8 py-4 rounded-2xl shadow-sm border border-white/60 transition-all hover:text-red-500 group"
                 >
                   <Square className="group-hover:fill-red-500 transition-colors shrink-0" size={20} />
                   Abandon Session
                 </button>
                 <button 
                   onClick={handleCompleteSession}
                   className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#a4cc49] hover:bg-[#96bd3f] text-white font-bold px-8 py-4 rounded-2xl shadow-lg border border-[#c5df8b] transition-all transform hover:-translate-y-1"
                 >
                   <Check size={24} strokeWidth={3} className="shrink-0" />
                   Mark Complete
                 </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}