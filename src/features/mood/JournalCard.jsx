import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoreHorizontal, Clock, BookOpen } from 'lucide-react';

export default function JournalCard({ moodColor, moodImg, moodLabel, time, reason, journalEntry }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div 
      layout
      custom={isOpen}
      onClick={() => setIsOpen(!isOpen)}
      className="bg-white/80 backdrop-blur-xl border border-white p-5 rounded-[28px] shadow-sm hover:shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-all cursor-pointer mb-4 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-50 to-transparent rounded-bl-full pointer-events-none opacity-60"></div>
      
      <div className="flex items-start justify-between relative z-10 w-full">
        <div className="flex items-center gap-4 flex-1">
          {/* Mood Icon/Orb */}
          <div 
            className="w-14 h-14 rounded-full shadow-[inset_0_-4px_8px_rgba(0,0,0,0.1),_0_8px_16px_rgba(0,0,0,0.05)] flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: `radial-gradient(circle at 30% 30%, #ffffff, ${moodColor})` }}
          >
            <img src={moodImg} alt={moodLabel} className="w-8 h-8 object-contain drop-shadow-sm" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-xl text-slate-800">{moodLabel}</h3>
            <p className="text-[15px] font-medium text-slate-500">{reason}</p>
            <div className="flex items-center gap-1.5 mt-1.5 text-xs font-semibold text-slate-400">
              <Clock size={12} strokeWidth={2.5}/>
              <span>{time}</span>
            </div>
          </div>
        </div>
        
        <button 
          onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
          className="p-2.5 bg-slate-50 rounded-full hover:bg-slate-100 transition-colors shadow-sm ml-4 self-center flex-shrink-0"
        >
          <MoreHorizontal size={20} className="text-slate-600" />
        </button>
      </div>

      {/* Expandable Journal Content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4 border-t border-slate-100 relative">
              <BookOpen size={16} className="text-[#BED773] absolute top-5 right-2 opacity-20" />
              <p className="text-slate-600 leading-relaxed text-[15px]">
                {journalEntry || "No detailed thoughts written for this entry."}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
