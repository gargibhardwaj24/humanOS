import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function FlipClock({ hours, minutes }) {
  return (
    <div className="flex items-center justify-center gap-4 sm:gap-6 lg:gap-8 drop-shadow-xl w-full">
      <FlipUnit value={hours} label="HR" />
      <FlipUnit value={minutes} label="MIN" />
    </div>
  );
}

function FlipUnit({ value, label }) {
  const [current, setCurrent] = useState(value);
  const [next, setNext] = useState(value);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    if (value !== current) {
      setNext(value);
      setIsFlipping(true);
      const timer = setTimeout(() => {
        setCurrent(value);
        setIsFlipping(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [value, current]);

  const displayCurrent = current.toString().padStart(2, '0');
  const displayNext = next.toString().padStart(2, '0');

  return (
    <div 
      className="relative w-36 h-48 sm:w-56 sm:h-[260px] md:w-[280px] md:h-[340px] lg:h-[360px] bg-white rounded-[24px] sm:rounded-[32px] md:rounded-[40px] shadow-[0_20px_50px_rgba(49,86,31,0.08)] border border-[#e8f1de]/60 flex flex-col justify-center text-[120px] sm:text-[170px] md:text-[210px] font-sans font-black text-[#2a3d24] leading-none will-change-transform" 
      style={{ perspective: '1200px' }}
    >

      <div className="absolute top-4 left-6 text-[10px] sm:text-xs md:text-sm font-bold text-[#6a875a] uppercase tracking-widest z-50">
        {label}
      </div>

      <div className="absolute top-0 left-0 right-0 bottom-1/2 overflow-hidden flex items-end justify-center rounded-t-[inherit]">
        <span className="translate-y-[50%] relative drop-shadow-sm">{displayNext}</span>
      </div>

      <div className="absolute top-1/2 left-0 right-0 bottom-0 overflow-hidden flex items-start justify-center rounded-b-[inherit]">
        <span className="-translate-y-[50%] relative drop-shadow-sm">{displayCurrent}</span>
      </div>

      <motion.div 
        className="absolute top-0 left-0 right-0 bottom-1/2 overflow-hidden flex items-end justify-center origin-bottom z-20 bg-white rounded-t-[inherit] border-t border-l border-r border-[#e8f1de]/60 shadow-[inset_0_-20px_30px_rgba(0,0,0,0.02)]"
        initial={{ rotateX: 0 }}
        animate={{ rotateX: isFlipping ? -90 : 0 }}
        transition={{ duration: isFlipping ? 0.3 : 0, ease: 'easeIn' }}
        style={{ backfaceVisibility: 'hidden' }}
      >
        <span className="translate-y-[50%] relative drop-shadow-sm">{displayCurrent}</span>
      </motion.div>

      <motion.div 
        className="absolute top-1/2 left-0 right-0 bottom-0 overflow-hidden flex items-start justify-center origin-top z-20 bg-white rounded-b-[inherit] border-b border-l border-r border-[#e8f1de]/60 shadow-[inset_0_20px_30px_rgba(0,0,0,0.02)]"
        initial={{ rotateX: 90 }}
        animate={{ rotateX: isFlipping ? 0 : 90 }}
        transition={{ duration: isFlipping ? 0.3 : 0, delay: isFlipping ? 0.3 : 0, ease: 'easeOut' }}
        style={{ backfaceVisibility: 'hidden' }}
      >
        <span className="-translate-y-[50%] relative drop-shadow-sm">{displayNext}</span>
      </motion.div>

      <div className="absolute top-1/2 left-0 right-0 h-[2px] sm:h-[3px] bg-[#dcead0]/60 z-30 -translate-y-1/2 shadow-sm"></div>
      
      <div className="absolute inset-0 bg-gradient-to-b from-[#f1f6ea]/20 to-transparent pointer-events-none z-40 opacity-30 mix-blend-overlay rounded-[inherit]"></div>
    </div>
  );
}
