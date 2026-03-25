import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar } from 'lucide-react';

export default function MonthJournalModal({ isOpen, onClose, entries }) {
  const [selectedEntry, setSelectedEntry] = useState(null);

  useEffect(() => {
    if (!isOpen) setSelectedEntry(null);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 sm:p-6"
      >
        <motion.div 
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="w-full max-w-4xl max-h-[90vh] bg-[#E2F4C6] rounded-[32px] overflow-hidden shadow-2xl relative flex flex-col border border-white"
        >
          {/* Header */}
          <div className="flex-shrink-0 flex items-center justify-between p-6 bg-white/60 backdrop-blur-md border-b border-white">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#E2F4C6] flex items-center justify-center shadow-inner">
                <Calendar size={24} className="text-slate-700" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Monthly Journals</h2>
                <p className="text-sm font-medium text-slate-500">All your collected thoughts</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-3 bg-white hover:bg-slate-50 rounded-full transition-colors shadow-sm"
            >
              <X size={24} className="text-slate-700" />
            </button>
          </div>

          {/* Grid Content */}
          <div className="flex-1 overflow-y-auto p-6 scrollbar-themed">
            {entries.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <p>No journal entries found for this month.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {entries.map((entry) => (
                  <motion.div
                    key={entry.id}
                    onClick={() => setSelectedEntry(entry)}
                    whileHover={{ scale: 1.02 }}
                    className="bg-white rounded-3xl p-5 shadow-sm border border-white/80 aspect-square flex flex-col relative overflow-hidden group cursor-pointer"
                  >
                    {/* Decorative Background Blob */}
                    <div 
                      className="absolute -top-10 -right-10 w-24 h-24 rounded-full opacity-20 blur-xl pointer-events-none transition-all group-hover:scale-150 group-hover:opacity-40"
                      style={{ backgroundColor: entry.moodColor }}
                    />
                    
                    {/* Header: Date & Mood */}
                    <div className="flex items-center justify-between mb-3 relative z-10">
                      <span className="text-xs font-bold text-slate-400">
                        {entry.rawDate?.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-inner"
                        style={{ background: `radial-gradient(circle at 30% 30%, #ffffff, ${entry.moodColor})` }}
                      >
                        <img src={entry.moodImg} alt="mood icon" className="w-5 h-5 object-contain" />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-hidden relative z-10">
                      <h4 className="font-bold text-slate-800 text-sm mb-1 line-clamp-1">{entry.reason}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-4">
                        {entry.journalEntry || "No detailed thoughts..."}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
          {/* Detailed Entry Overlay */}
          <AnimatePresence>
            {selectedEntry && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-0 z-20 bg-[#f8fafc] flex flex-col"
              >
                {/* Detailed Header */}
                <div className="flex-shrink-0 flex items-center justify-between p-6 bg-white/60 backdrop-blur-md border-b border-white">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-inner"
                      style={{ background: `radial-gradient(circle at 30% 30%, #ffffff, ${selectedEntry.moodColor})` }}
                    >
                      <img src={selectedEntry.moodImg} alt="mood icon" className="w-7 h-7 object-contain" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">{selectedEntry.reason}</h2>
                      <p className="text-sm font-medium text-slate-500">
                        {selectedEntry.rawDate?.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedEntry(null); }}
                    className="p-3 bg-white hover:bg-slate-50 rounded-full transition-colors shadow-sm"
                  >
                    <X size={24} className="text-slate-700" />
                  </button>
                </div>
                
                {/* Full Journal Text */}
                <div className="flex-1 overflow-y-auto p-6 lg:p-10 scrollbar-themed">
                  <div className="max-w-2xl mx-auto">
                    <p className="text-slate-700 text-lg md:text-xl leading-relaxed whitespace-pre-wrap">
                      {selectedEntry.journalEntry || "No detailed thoughts written for this entry."}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
