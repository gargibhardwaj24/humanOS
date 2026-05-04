import { apiFetch } from "../utils/api";
import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ArrowLeft, MoreHorizontal, ChevronLeft, ChevronRight, Bell, Settings } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import DashboardNav from '../components/DashboardNav';
import { useTheme } from '../context/ThemeContext';
import MoodScene from '../features/mood/MoodScene';
import MoodSelector, { MOODS } from '../features/mood/MoodSelector';
import JournalCard from '../features/mood/JournalCard';
import JournalModal from '../features/mood/JournalModal';
import MonthJournalModal from '../features/mood/MonthJournalModal';
import MarbleEntryModal from '../features/mood/MarbleEntryModal';

export default function Mood() {
  const nav = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [marbles, setMarbles] = useState([]);
  const [isLidOpen, setIsLidOpen] = useState(false);
  const [pendingDrop, setPendingDrop] = useState(null);
  const [isMonthViewOpen, setIsMonthViewOpen] = useState(false);
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedMarbleInfo, setSelectedMarbleInfo] = useState(null);
  const [overflowMessage, setOverflowMessage] = useState(false);
  const [userName, setUserName] = useState('User');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    apiFetch('http://localhost:5000/api/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => { if (d.name) setUserName(d.name); })
      .catch(() => {});
  }, []);


  const [journalEntries, setJournalEntries] = useState([]);


  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const d = viewDate;
        const token = localStorage.getItem("token");
        const response = await apiFetch(`http://localhost:5000/api/entries?month=${d.getMonth()+1}&year=${d.getFullYear()}`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();

          const mappedMarbles = data.map(entry => {
            const matchedMood = MOODS.find(m => m.id === entry.moodId) || MOODS.find(m => m.color === entry.color);
            let safeColor = matchedMood ? matchedMood.ballColor : entry.color;
            if (safeColor && safeColor.length === 9 && safeColor.toLowerCase().endsWith('ff')) {
              safeColor = safeColor.slice(0, 7);
            }
            return {
              id: entry._id,
              color: safeColor,
              position: entry.position?.length === 3 ? entry.position : [(Math.random() - 0.5) * 1.5, 2.8, (Math.random() - 0.5) * 1.5],
              rawDate: entry.entryDate ? new Date(entry.entryDate) : null,
              moodId: entry.moodId,
              journalEntry: entry.journal,
              reason: entry.reason
            };
          });
          setMarbles(mappedMarbles);
          

          const sortedData = [...data].sort((a,b) => new Date(b.entryDate) - new Date(a.entryDate));
          const mappedJournals = sortedData.filter(entry => entry.journal || entry.reason).map(entry => {
            const date = new Date(entry.entryDate);
            const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + date.toLocaleDateString();
            const moodIdStr = entry.moodId || 'unknown';
            const matchedMood = MOODS.find(m => m.id === entry.moodId) || MOODS.find(m => m.color === entry.color);
            return {
               id: entry._id,
               moodColor: matchedMood ? matchedMood.color : entry.color,
               moodImg: matchedMood ? matchedMood.img : MOODS[0].img,
               moodLabel: moodIdStr.charAt(0).toUpperCase() + moodIdStr.slice(1),
               reason: entry.reason || 'No reason provided',
               time: timeString,
               rawDate: date,
               journalEntry: entry.journal
            }
          });
          setJournalEntries(mappedJournals);
        }
      } catch (err) {
        console.error("Failed to fetch marbles:", err);
      }
    };
    fetchEntries();
  }, [viewDate]);

  const handleDragMarble = useCallback((isDragging) => {
    setIsLidOpen(isDragging);
  }, []);

  const handleMarbleClick = useCallback((clickedMarble) => {
    const matchedMood = MOODS.find(m => m.id === clickedMarble.moodId) || MOODS.find(m => m.ballColor === clickedMarble.color || m.color === clickedMarble.color);
    

    let timeString = 'Unknown Date';
    if (clickedMarble.rawDate) {
       timeString = clickedMarble.rawDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + clickedMarble.rawDate.toLocaleDateString();
    } else {
       const today = new Date();
       timeString = today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + today.toLocaleDateString();
    }


    const hasEntry = !!(clickedMarble.journalEntry || clickedMarble.reason);
    const displayReason = clickedMarble.reason || (hasEntry ? 'No reason provided' : 'No Entry');
    const displayJournal = clickedMarble.journalEntry || (hasEntry ? 'No detailed thoughts written for this entry.' : 'No entry was done for this marble.');

    setSelectedMarbleInfo({
      id: clickedMarble.id,
      moodColor: matchedMood ? matchedMood.color : clickedMarble.color,
      moodImg: matchedMood ? matchedMood.img : MOODS[0].img,
      moodLabel: clickedMarble.moodId ? clickedMarble.moodId.charAt(0).toUpperCase() + clickedMarble.moodId.slice(1) : 'Unknown',
      reason: displayReason,
      time: timeString,
      rawDate: clickedMarble.rawDate || new Date(),
      journalEntry: displayJournal,
      isEmpty: !hasEntry
    });
  }, []);

  const handleDropMarble = useCallback((moodId, screenX) => {
    if (marbles.length >= 60) {
      setOverflowMessage(true);
      setTimeout(() => setOverflowMessage(false), 3000);
      return;
    }

    const matchedMood = MOODS.find(m => m.id === moodId);
    if (!matchedMood) return;

    let dropX = (Math.random() - 0.5) * 1.5;
    if (typeof screenX === 'number') {
      const screenWidth = window.innerWidth;
      dropX = ((screenX / screenWidth) - 0.5) * 6;
      dropX = Math.max(-1.2, Math.min(1.2, dropX));
    }

    const newPosition = [dropX, 2.8, (Math.random() - 0.5) * 1.5];
    const tempId = Date.now().toString();

    setPendingDrop({
      moodId: matchedMood.id,
      color: matchedMood.color,
      ballColor: matchedMood.ballColor,
      position: newPosition,
      tempId
    });
  }, [marbles.length]);

  const handleCancelEntry = () => {
    setPendingDrop(null);
  };

  const handleSaveEntry = async (journalText = "", reasonText = "") => {
    if (!pendingDrop) return;

    const dropData = pendingDrop;
    setPendingDrop(null);

    try {
      const moodId = dropData.moodId || 'unknown';
      const matchedMood = MOODS.find(m => m.id === moodId);

      const token = localStorage.getItem("token");
      const res = await apiFetch("http://localhost:5000/api/entries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          moodId,
          color: matchedMood ? matchedMood.color : dropData.color,
          position: dropData.position,
          journal: journalText,
          reason: reasonText
        })
      });

      if (res.ok) {
        const responseData = await res.json();
        const date = responseData.entryDate ? new Date(responseData.entryDate) : new Date();

        setMarbles(prev => [...prev, {
          id: responseData._id || dropData.tempId,
          color: dropData.ballColor,
          position: dropData.position,
          moodId,
          journalEntry: journalText,
          reason: reasonText,
          rawDate: date
        }]);

        if (journalText.trim() || reasonText.trim()) {
          const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + date.toLocaleDateString();
          setJournalEntries(prev => [{
            id: responseData._id || Date.now(),
            moodColor: matchedMood ? matchedMood.color : dropData.color,
            moodImg: matchedMood ? matchedMood.img : MOODS[0].img,
            moodLabel: moodId.charAt(0).toUpperCase() + moodId.slice(1),
            reason: reasonText || 'No reason provided',
            time: timeString,
            rawDate: date,
            journalEntry: journalText
          }, ...prev]);
        }
      }
    } catch (err) {
      console.error("Failed to save marble to DB:", err);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await apiFetch(`http://localhost:5000/api/entries/${entryId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setJournalEntries(prev => prev.filter(e => e.id !== entryId));
        setMarbles(prev => prev.filter(m => m.id !== entryId));
      }
    } catch (err) {
      console.error("Failed to delete entry:", err);
    }
  };

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisWeeksEntries = journalEntries.filter(entry => entry.rawDate >= sevenDaysAgo);

  const handlePrevMonth = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const currentMonthName = monthNames[viewDate.getMonth()];
  const currentYear = viewDate.getFullYear();

  return (
    <div className="min-h-screen font-sans pb-20 relative overflow-hidden transition-colors duration-500" style={{ background: 'var(--bg-page-mood)' }}>

      <DashboardNav />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 mt-6 mb-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight" style={{ color: isDark?'hsla(82, 30%, 83%, 0.79)':'var(--text-heading)' }}>
          How are you feeling, <span className="italic" style={{ fontFamily: 'Georgia, serif', color: isDark?'rgba(133, 206, 16, 0.9)':'var(--text-name)' }}>{userName}?</span>
        </h1>
        <p className="mt-2 text-sm sm:text-base font-medium max-w-xl" style={{ color: isDark?'hsla(82, 30%, 83%, 0.79)':'var(--text-secondary)' }}>
          Capture your essence today. Every ripple in your mood is a step toward deeper self-awareness.
        </p>
      </div>
      

      <AnimatePresence>
        {overflowMessage && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: -20, x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, scale: 0.9, y: -20, x: "-50%" }}
            className="fixed top-8 left-1/2 z-[100] bg-orange-100/90 text-orange-700 font-bold px-6 py-3 rounded-2xl shadow-xl backdrop-blur-md border border-orange-200"
          >
            Your mood jar is filled
          </motion.div>
        )}
      </AnimatePresence>


      <div className={`absolute top-0 left-0 w-full h-96 bg-gradient-to-b ${isDark ? 'from-transparent' : 'from-white/60'} to-transparent pointer-events-none z-0`}></div>
      <div className={`absolute -top-40 -right-40 w-96 h-96 rounded-full blur-[100px] pointer-events-none z-0 ${isDark ? 'black/20' : 'bg-[#BED773]/20'}`}></div>
      <div className={`absolute bottom-40 -left-40 w-96 h-96 rounded-full blur-[100px] pointer-events-none z-0 ${isDark ? 'black/20' : 'bg-[#E2F4C6]/20'}`}></div>


      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 md:mt-16 relative z-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          

          <div className="lg:col-span-7 flex flex-col items-center w-full">
            <div className="w-full max-w-lg mx-auto z-20 relative lg:mt-6">
              <MoodSelector onDragMarble={handleDragMarble} onDropMarble={handleDropMarble} />
            </div>
            

            <div className="w-full max-w-2xl mx-auto relative z-10 -mt-28 lg:-mt-20 pointer-events-auto">
              <MoodScene 
                marbles={marbles} 
                isLidOpen={isLidOpen} 
                hasPendingDrop={!!pendingDrop}
                onMarbleClick={handleMarbleClick}
                isDark={isDark}
              />
            </div>
          </div>


          <div className="lg:col-span-5 flex flex-col relative z-40 lg:pl-4 space-y-6 lg:space-y-10 mb-20 lg:mb-10 lg:pt-6">
            

            <div className="flex flex-col sm:flex-row lg:flex-row items-center sm:items-start lg:items-center justify-center lg:justify-start gap-4 p-3 sm:p-4 rounded-3xl backdrop-blur-md">
              <div className="flex items-center gap-1 sm:gap-2">
                <button onClick={handlePrevMonth} className="p-2 bg-[color:var(--bg-glass)] backdrop-blur-md rounded-xl hover:bg-[color:var(--bg-card-hover)] shadow-sm transition-all border border-[color:var(--border-glass)]">
                  <ChevronLeft size={20} className="text-[color:var(--text-name)]" />
                </button>
                <h1 style={{color: isDark ? 'hsla(82, 30%, 83%, 0.79)' : 'var(--text-name)'}} className="text-2xl sm:text-3xl lg:text-3xl font-bold text-[#3d5a0f] min-w-[160px] text-center tracking-tight">
                  {currentMonthName} {currentYear}
                </h1>
                <button onClick={handleNextMonth} className="p-2 bg-[color:var(--bg-glass)] backdrop-blur-md rounded-xl hover:bg-[color:var(--bg-card-hover)] shadow-sm transition-all border border-[color:var(--border-glass)]">
                  <ChevronRight size={20} className="text-[color:var(--text-name)]" />
                </button>
              </div>
            </div>


            <div className="space-y-4 px-2">
               <div className="flex items-center justify-between mb-4 lg:mb-6">
                 <h3 style={{color: isDark ? 'hsla(82, 30%, 83%, 0.79)' : 'var(--text-name)'}} className="text-xl lg:text-2xl font-bold text-[#3d5a0f] flex items-center gap-2">
                   This week
                   <span className="text-sm font-medium bg-[color:var(--bg-glass)] px-2 py-0.5 rounded-lg text-[color:var(--text-name)] shadow-sm border border-[color:var(--border-glass)]">{thisWeeksEntries.length}</span>
                 </h3>
                 <button 
                   onClick={() => setIsMonthViewOpen(true)}
                   className="text-sm font-bold text-[color:var(--text-name)] hover:text-[color:var(--text-primary)] transition-colors py-1.5 px-4 bg-[color:var(--bg-glass)] hover:bg-[color:var(--bg-card-hover)] backdrop-blur-md border border-[color:var(--border-glass)] shadow-sm rounded-xl"
                 >
                   View full month
                 </button>
               </div>
               
               <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 pb-10 scrollbar-themed">
                 {thisWeeksEntries.length === 0 ? (
                   <div className="text-center bg-white/40 backdrop-blur-sm rounded-3xl p-8 border border-white/60 shadow-sm">
                     <p className="text-[#5c7a2a] font-medium">No journals yet this week.</p>
                     <p className="text-sm text-[#7a9a4a] mt-1">Drop a marble to record your mood!</p>
                   </div>
                 ) : (
                   thisWeeksEntries.map(entry => (
                     <JournalCard key={entry.id} {...entry} onDelete={() => handleDeleteEntry(entry.id)} />
                   ))
                 )}
               </div>
            </div>

          </div>
        </div>
      </div>


      <JournalModal 
        isOpen={!!pendingDrop} 
        moodColor={pendingDrop?.color} 
        moodImg={pendingDrop ? MOODS.find(m => m.id === pendingDrop.moodId)?.img : null}
        onClose={handleCancelEntry}
        onSave={handleSaveEntry} 
      />


      <MonthJournalModal 
        isOpen={isMonthViewOpen} 
        onClose={() => setIsMonthViewOpen(false)} 
        entries={journalEntries} 
      />


      <MarbleEntryModal 
        isOpen={!!selectedMarbleInfo}
        entry={selectedMarbleInfo}
        onClose={() => setSelectedMarbleInfo(null)}
      />
    </div>
  );
}