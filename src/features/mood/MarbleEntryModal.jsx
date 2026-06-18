import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function MarbleEntryModal({ isOpen, entry, onClose }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <AnimatePresence>
      {isOpen && entry && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-2xl max-h-[90vh] rounded-[32px] overflow-hidden shadow-2xl relative flex flex-col border border-[color:var(--border-card)]"
            style={{ background: 'var(--bg-card-solid)' }}
          >

            <div className="flex-shrink-0 flex items-center justify-between p-6 bg-[color:var(--bg-glass)] backdrop-blur-md border-b border-[color:var(--border-glass)]">
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-inner uppercase"
                  style={{ background: isDark ? `radial-gradient(circle at 30% 30%, var(--bg-card-hover), ${entry.moodColor}80)` : `radial-gradient(circle at 30% 30%, #ffffff, ${entry.moodColor})` }}
                >
                  {entry.moodImg ? (
                    <img src={entry.moodImg} alt="mood icon" className="w-7 h-7 object-contain drop-shadow-sm" />
                  ) : (
                    <Calendar size={20} className="text-[color:var(--text-primary)]" />
                  )}
                </div>
                <div>
                  <h2 className={`text-xl font-bold ${entry.isEmpty ? 'text-[color:var(--text-muted)]' : 'text-[color:var(--text-heading)]'}`}>
                    {entry.reason}
                  </h2>
                  <p className="text-sm font-medium text-[color:var(--text-muted)]">
                    {entry.rawDate?.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-3 bg-[color:var(--bg-card-hover)] hover:bg-[color:var(--accent-bg)] rounded-full transition-colors shadow-sm"
              >
                <X size={24} className="text-[color:var(--text-primary)]" />
              </button>
            </div>
            

            <div className="flex-1 overflow-y-auto p-6 lg:p-10 scrollbar-themed">
              <div className="max-w-2xl mx-auto">
                <p className={`text-lg md:text-xl leading-relaxed whitespace-pre-wrap ${entry.isEmpty ? 'text-[color:var(--text-muted)] italic text-center py-10' : 'text-[color:var(--text-primary)]'}`}>
                  {entry.journalEntry}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
