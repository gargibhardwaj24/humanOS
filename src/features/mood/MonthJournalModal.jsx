import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function MonthJournalModal({ isOpen, onClose, entries }) {
  const [selectedEntry, setSelectedEntry] = useState(null);
  const { isDark } = useTheme();

  useEffect(() => {
    if (!isOpen) setSelectedEntry(null);
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6"
        >
        <motion.div 
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="w-full max-w-4xl max-h-[90vh] bg-[color:var(--bg-card)] rounded-[32px] overflow-hidden shadow-2xl relative flex flex-col border border-[color:var(--border-card)]"
        >

          <div className="flex-shrink-0 flex items-center justify-between p-6 bg-[color:var(--bg-glass)] backdrop-blur-md border-b border-[color:var(--border-glass)]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[color:var(--bg-card-hover)] flex items-center justify-center shadow-inner">
                <Calendar size={24} className="text-[color:var(--text-primary)]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[color:var(--text-name)]">Monthly Journals</h2>
                <p className="text-sm font-medium text-[color:var(--text-muted)]">All your collected thoughts</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-3 bg-[color:var(--bg-card-hover)] hover:bg-[color:var(--accent-bg)] rounded-full transition-colors shadow-sm"
            >
              <X size={24} className="text-[color:var(--text-primary)]" />
            </button>
          </div>


          <div className="flex-1 overflow-y-auto p-6 scrollbar-themed">
            {entries.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-[color:var(--text-muted)]">
                <p>No journal entries found for this month.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {entries.map((entry) => (
                  <motion.div
                    key={entry.id}
                    onClick={() => setSelectedEntry(entry)}
                    whileHover={{ scale: 1.02 }}
                    className="bg-[color:var(--bg-card-hover)] rounded-3xl p-5 shadow-sm border border-[color:var(--border-card)] aspect-square flex flex-col relative overflow-hidden group cursor-pointer"
                  >

                    <div 
                      className="absolute -top-10 -right-10 w-24 h-24 rounded-full opacity-20 blur-xl pointer-events-none transition-all group-hover:scale-150 group-hover:opacity-40"
                      style={{ backgroundColor: entry.moodColor }}
                    />
                    

                    <div className="flex items-center justify-between mb-3 relative z-10">
                      <span className="text-xs font-bold text-[color:var(--text-muted)]">
                        {entry.rawDate?.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-inner"
                        style={{ background: isDark ? `radial-gradient(circle at 30% 30%, var(--bg-card-hover), ${entry.moodColor}80)` : `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4), ${entry.moodColor})` }}
                      >
                        <img src={entry.moodImg} alt="mood icon" className="w-5 h-5 object-contain" />
                      </div>
                    </div>


                    <div className="flex-1 overflow-hidden relative z-10">
                      <h4 className="font-bold text-[color:var(--text-primary)] text-sm mb-1 line-clamp-1">{entry.reason}</h4>
                      <p className="text-xs text-[color:var(--text-muted)] leading-relaxed line-clamp-4">
                        {entry.journalEntry || "No detailed thoughts..."}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <AnimatePresence>
            {selectedEntry && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-0 z-20 flex flex-col rounded-[32px] overflow-hidden"
                style={{ background: 'var(--bg-card-solid)' }}
              >

                <div className="flex-shrink-0 flex items-center justify-between p-6 bg-[color:var(--bg-glass)] backdrop-blur-md border-b border-[color:var(--border-glass)]">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-inner"
                      style={{ background: isDark ? `radial-gradient(circle at 30% 30%, var(--bg-card-hover), ${selectedEntry.moodColor}80)` : `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4), ${selectedEntry.moodColor})` }}
                    >
                      <img src={selectedEntry.moodImg} alt="mood icon" className="w-7 h-7 object-contain" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-[color:var(--text-name)]">{selectedEntry.reason}</h2>
                      <p className="text-sm font-medium text-[color:var(--text-muted)]">
                        {selectedEntry.rawDate?.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedEntry(null); }}
                    className="p-3 bg-[color:var(--bg-card-hover)] hover:bg-[color:var(--accent-bg)] rounded-full transition-colors shadow-sm"
                  >
                    <X size={24} className="text-[color:var(--text-primary)]" />
                  </button>
                </div>
                

                <div className="flex-1 overflow-y-auto p-6 lg:p-10 scrollbar-themed">
                  <div className="max-w-2xl mx-auto">
                    <p className="text-[color:var(--text-primary)] text-lg md:text-xl leading-relaxed whitespace-pre-wrap">
                      {selectedEntry.journalEntry || "No detailed thoughts written for this entry."}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
