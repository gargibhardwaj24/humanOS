import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';

export default function JournalModal({ isOpen, moodColor, moodImg, onClose, onSave }) {
  const [journalText, setJournalText] = useState("");
  const [reasonText, setReasonText] = useState("");

  const handleSave = () => {
    onSave(journalText, reasonText);
    setJournalText("");
    setReasonText("");
  };

  const handleClose = () => {
    onClose();
    setJournalText("");
    setReasonText("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-md bg-white rounded-[32px] overflow-hidden shadow-2xl relative"
          >
            {/* Header / Mood color accent */}
            <div 
              className="h-32 w-full relative"
              style={{ background: `linear-gradient(to bottom right, #ffffff, ${moodColor || '#E2F4C6'})` }}
            >
              <button 
                onClick={handleClose}
                className="absolute top-4 right-4 p-2 bg-white/40 hover:bg-white/60 rounded-full transition-colors backdrop-blur-md"
              >
                <X size={20} className="text-slate-700" />
              </button>
              
              <div className="absolute -bottom-6 left-6 w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center rotate-3 border-4 border-white overflow-hidden">
                <div 
                  className="w-full h-full rounded-xl flex items-center justify-center"
                  style={{ background: `radial-gradient(circle at 30% 30%, #ffffff, ${moodColor || '#E2F4C6'})` }}
                >
                  {moodImg && <img src={moodImg} alt="Mood" className="w-10 h-10 object-contain drop-shadow-md" />}
                </div>
              </div>
            </div>

            <div className="p-6 pt-10">
              <h2 className="text-2xl font-bold text-slate-800 mb-1">How are you feeling?</h2>
              <p className="text-sm text-slate-500 mb-6 font-medium">Add a journal entry for today's mood, or skip to just save the mood.</p>
              
              <input 
                type="text"
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                placeholder="One major reason (e.g. Work, Friends)"
                className="w-full p-4 mb-4 outline-none border-2 border-slate-100 rounded-2xl focus:border-[#BED773] focus:ring-4 focus:ring-[#BED773]/20 transition-all text-slate-700 bg-slate-50/50"
              />

              <textarea 
                value={journalText}
                onChange={(e) => setJournalText(e.target.value)}
                placeholder="Write your thoughts here..."
                className="w-full h-32 p-4 outline-none border-2 border-slate-100 rounded-2xl resize-none focus:border-[#BED773] focus:ring-4 focus:ring-[#BED773]/20 transition-all text-slate-700 bg-slate-50/50"
              />

              <div className="flex gap-3 justify-end mt-6">
                <button 
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-xl font-semibold text-slate-500 hover:bg-slate-100 transition-colors"
                >
                  Skip
                </button>
                <button 
                  onClick={handleSave}
                  className="px-6 py-2.5 rounded-xl font-bold text-slate-800 shadow-md flex items-center gap-2 hover:opacity-90 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                  style={{ backgroundColor: "#E2F4C6" }}
                >
                  <Check size={18} />
                  Save Entry
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
