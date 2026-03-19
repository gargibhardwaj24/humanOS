import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ArrowLeft, MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import MoodScene from '../features/mood/MoodScene';
import MoodSelector, { MOODS } from '../features/mood/MoodSelector';
import JournalCard from '../features/mood/JournalCard';
import JournalModal from '../features/mood/JournalModal';
import MonthJournalModal from '../features/mood/MonthJournalModal';
import MarbleEntryModal from '../features/mood/MarbleEntryModal';

export default function Mood() {
  const [marbles, setMarbles] = useState([]);
  const [isLidOpen, setIsLidOpen] = useState(false);
  const [pendingDrop, setPendingDrop] = useState(null);
  const [isMonthViewOpen, setIsMonthViewOpen] = useState(false);
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedMarbleInfo, setSelectedMarbleInfo] = useState(null);
  const [overflowMessage, setOverflowMessage] = useState(false);

  // Mock data for the journal cards matching the reference style
  const [journalEntries, setJournalEntries] = useState([]);

  // Fetch entries when viewDate changes
  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const d = viewDate;
        const response = await fetch(`http://localhost:5000/api/entries?month=${d.getMonth()+1}&year=${d.getFullYear()}`);
        if (response.ok) {
          const data = await response.json();
          // Map MongoDB entries to the marble state format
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
          
          // Map entries to Journal cards and sort newest first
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
    
    // Format the date if available
    let timeString = 'Unknown Date';
    if (clickedMarble.rawDate) {
       timeString = clickedMarble.rawDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + clickedMarble.rawDate.toLocaleDateString();
    } else {
       const today = new Date();
       timeString = today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + today.toLocaleDateString();
    }

    // Determine reason and journal entry text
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
    setMarbles(prevMarbles => {
      // Check 60 marble cap overflowing limit
      if (prevMarbles.length >= 60) {
        setOverflowMessage(true);
        setTimeout(() => setOverflowMessage(false), 3000);
        return prevMarbles; // Block jar logic from dropping
      }

      const matchedMood = MOODS.find(m => m.id === moodId);
      if (!matchedMood) return prevMarbles;

      let dropX = (Math.random() - 0.5) * 1.5;
      if (typeof screenX === 'number') {
          const screenWidth = window.innerWidth;
          dropX = ((screenX / screenWidth) - 0.5) * 6;
          dropX = Math.max(-1.2, Math.min(1.2, dropX));
      }
      
      const newPosition = [dropX, 2.8, (Math.random() - 0.5) * 1.5];
      const tempId = Date.now().toString();
      
      // Delay opening the modal so the marble has time to drop
      setTimeout(() => {
        setPendingDrop({
          moodId: matchedMood.id,
          color: matchedMood.color,
          ballColor: matchedMood.ballColor,
          position: newPosition,
          tempId
        });
      }, 1500); // 1.5 seconds delay allows it to fall in

      return [
        ...prevMarbles, 
        { id: tempId, color: matchedMood.ballColor, position: newPosition }
      ];
    });
  }, []);

  const handleSaveEntry = async (journalText = "", reasonText = "") => {
    if (!pendingDrop) return;
    
    const dropData = pendingDrop;
    // Close modal immediately for snappy UI feel
    setPendingDrop(null); 
    
    // Persist to backend asynchronously
    try {
      const moodId = dropData.moodId || 'unknown'; 
      const matchedMood = MOODS.find(m => m.id === moodId);
      
      const res = await fetch("http://localhost:5000/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "anonymous", // mock user until auth is wired
          moodId,
          color: matchedMood ? matchedMood.color : dropData.color,
          position: dropData.position,
          journal: journalText,
          reason: reasonText
        })
      });
      
      // Optionally add the new entry to the journalEntries list immediately for the UI
      if (res.ok) {
        const responseData = await res.json();
        const date = responseData.entryDate ? new Date(responseData.entryDate) : new Date();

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
        
        // Sync the temporary dropped marble to have its real ID and text
        setMarbles(prev => prev.map(m => m.id === dropData.tempId ? {
          ...m,
          id: responseData._id || m.id,
          moodId,
          journalEntry: journalText,
          reason: reasonText,
          rawDate: date
        } : m));
      }
    } catch (err) {
      console.error("Failed to save marble to DB:", err);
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
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f0f8e3] to-[#e4f1cd] font-sans pb-20 relative overflow-hidden">
      
      {/* Overflow Notification Toast */}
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

      {/* Premium background styling blobs */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-white/60 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#BED773]/20 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute bottom-40 -left-40 w-96 h-96 bg-[#E2F4C6]/40 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* Header */}
      <div className="flex items-center justify-between mt-10 p-6 w-full max-w-2xl mx-auto absolute top-0 left-0 right-0 z-20">

         {/* Centered Month Navigation */}
         <div className="flex items-center gap-1 sm:gap-2 absolute left-1/2 -translate-x-1/2  ">
           <button onClick={handlePrevMonth} className="p-2 sm:p-2.5 bg-white/70 backdrop-blur-md rounded-xl hover:bg-white shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all">
             <ChevronLeft size={20} className="text-slate-700" />
           </button>
           <h1 className="text-base sm:text-3xl m-4 font-bold text-slate-800 min-w-[120px] text-center">
             {currentMonthName} {currentYear}
           </h1>
           <button onClick={handleNextMonth} className="p-2 sm:p-2.5 bg-white/70 backdrop-blur-md rounded-xl hover:bg-white shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all">
             <ChevronRight size={20} className="text-slate-700" />
           </button>
         </div>
      </div>

      {/* UI Overlay & Cards Content */}
      <div className="w-full max-w-2xl mx-auto mt-25 px-4 sm:px-6 relative z-0 pt-36">
        <MoodSelector onDragMarble={handleDragMarble} onDropMarble={handleDropMarble} />
        
        {/* 3D Scene Area */}
        <div className="w-full max-w-2xl mx-auto relative z-10 -mt-28 ">
          <MoodScene 
            marbles={marbles} 
            isLidOpen={isLidOpen} 
            hasPendingDrop={!!pendingDrop} 
            onMarbleClick={handleMarbleClick}
          />
        </div>

        <div className="mt-8 px-2 space-y-4 relative z-40 mb-10 ">
           <div className="flex items-center justify-between mb-2 px-1">
             <h3 className="text-xl font-bold text-slate-800">This week's Journals</h3>
             <button 
               onClick={() => setIsMonthViewOpen(true)}
               className="text-sm font-bold text-[#BED773] hover:text-[#a5c358] transition-colors py-1 px-3 bg-[#BED773]/10 rounded-xl"
             >
               View full month
             </button>
           </div>
           
           {thisWeeksEntries.length === 0 ? (
             <p className="text-center text-slate-400 py-6 font-medium">No journals yet this week.</p>
           ) : (
             thisWeeksEntries.map(entry => (
               <JournalCard key={entry.id} {...entry} />
             ))
           )}
        </div>
      </div>

      {/* Journal Entry Modal */}
      <JournalModal 
        isOpen={!!pendingDrop} 
        moodColor={pendingDrop?.color} 
        moodImg={pendingDrop ? MOODS.find(m => m.id === pendingDrop.moodId)?.img : null}
        onClose={() => handleSaveEntry("", "")} // Treating close as "Skip"
        onSave={handleSaveEntry} 
      />

      {/* Month View Modal */}
      <MonthJournalModal 
        isOpen={isMonthViewOpen} 
        onClose={() => setIsMonthViewOpen(false)} 
        entries={journalEntries} 
      />

      {/* Marble Click Detailed Entry Modal */}
      <MarbleEntryModal 
        isOpen={!!selectedMarbleInfo}
        entry={selectedMarbleInfo}
        onClose={() => setSelectedMarbleInfo(null)}
      />
    </div>
  );
}