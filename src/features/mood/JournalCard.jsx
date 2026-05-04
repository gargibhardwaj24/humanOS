import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoreHorizontal, Clock, BookOpen, Trash2, Check, X } from 'lucide-react';

export default function JournalCard({ moodColor, moodImg, moodLabel, time, reason, journalEntry, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <motion.div 
      layout
      custom={isOpen}
      onClick={() => setIsOpen(!isOpen)}
      className="bg-[color:var(--bg-card)] backdrop-blur-xl border border-[color:var(--border-card)] p-5 rounded-[28px] shadow-sm hover:shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-all cursor-pointer mb-4 relative overflow-hidden"
    >

      
      <div className="flex items-start justify-between relative z-10 w-full">
        <div className="flex items-center gap-4 flex-1">

          <div 
            className="w-14 h-14 rounded-full shadow-[inset_0_-4px_8px_rgba(0,0,0,0.1),_0_8px_16px_rgba(0,0,0,0.05)] flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4), ${moodColor})` }}
          >
            <img src={moodImg} alt={moodLabel} className="w-8 h-8 object-contain drop-shadow-sm" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-xl text-[color:var(--text-name)]">{moodLabel}</h3>
            <p className="text-[15px] font-medium text-[color:var(--text-primary)]">{reason}</p>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs font-semibold text-[color:var(--text-muted)]">
              <Clock size={12} strokeWidth={2.5}/>
              <span>{time}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1 ml-3 self-center flex-shrink-0">
          {confirmDelete ? (
            <div className="flex items-center gap-1 bg-red-50 rounded-full px-2 py-1 border border-red-200">
              <span className="text-xs font-bold text-red-500 px-1">Delete?</span>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(); setConfirmDelete(false); }}
                className="p-1.5 rounded-full hover:bg-red-100 transition-colors"
              >
                <Check size={14} className="text-red-500" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setConfirmDelete(false); }}
                className="p-1.5 rounded-full hover:bg-[color:var(--bg-card-hover)] transition-colors"
              >
                <X size={14} className="text-[color:var(--text-primary)]" />
              </button>
            </div>
          ) : (
            <>
              <button 
                onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
                className="p-2.5 bg-[color:var(--bg-card-hover)] rounded-full hover:bg-[color:var(--accent-bg)] transition-colors shadow-sm"
              >
                <MoreHorizontal size={20} className="text-[color:var(--text-primary)]" />
              </button>
              {onDelete && (
                <button 
                  onClick={(e) => { e.stopPropagation(); setConfirmDelete(true); }}
                  className="p-2.5 bg-[color:var(--bg-card-hover)] rounded-full hover:bg-red-500/20 transition-colors shadow-sm group"
                  title="Delete entry"
                >
                  <Trash2 size={18} className="text-[color:var(--text-muted)] group-hover:text-red-500 transition-colors" />
                </button>
              )}
            </>
          )}
        </div>
      </div>


      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4 border-t border-[color:var(--border-card)] relative">
              <BookOpen size={16} className="text-[color:var(--text-muted)] absolute top-5 right-2 opacity-20" />
              <p className="text-[color:var(--text-primary)] leading-relaxed text-[15px]">
                {journalEntry || "No detailed thoughts written for this entry."}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
