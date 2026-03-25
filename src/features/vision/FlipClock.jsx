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
      }, 600); // sync with motion duration
      return () => clearTimeout(timer);
    }
  }, [value, current]);

  const displayCurrent = current.toString().padStart(2, '0');
  const displayNext = next.toString().padStart(2, '0');

  return (
    <div 
      className="relative w-48 h-56 sm:w-72 sm:h-80 md:w-[340px] md:h-[420px] bg-[#c5df8b] rounded-[24px] sm:rounded-[32px] shadow-[0_20px_50px_rgba(150,180,70,0.3)] border border-[#d2eba1]/60 flex flex-col text-[120px] sm:text-[180px] md:text-[230px] font-black text-white leading-none will-change-transform" 
      style={{ perspective: '1200px' }}
    >
      {/* Label */}
      <div className="absolute top-4 left-6 text-xs sm:text-sm font-bold text-[#f0f8e3] uppercase tracking-widest z-50">
        {label}
      </div>

      {/* Static Top Next */}
      <div className="absolute top-0 left-0 right-0 bottom-1/2 overflow-hidden flex items-end justify-center rounded-t-[inherit]">
        <span className="translate-y-[50%] relative drop-shadow-md">{displayNext}</span>
      </div>

      {/* Static Bottom Current */}
      <div className="absolute top-1/2 left-0 right-0 bottom-0 overflow-hidden flex items-start justify-center rounded-b-[inherit]">
        <span className="-translate-y-[50%] relative drop-shadow-md">{displayCurrent}</span>
      </div>

      {/* Flipping Top Current */}
      <motion.div 
        className="absolute top-0 left-0 right-0 bottom-1/2 overflow-hidden flex items-end justify-center origin-bottom z-20 bg-[#c5df8b] rounded-t-[inherit] border-t border-l border-r border-[#d2eba1]/60 shadow-[inset_0_-20px_30px_rgba(0,0,0,0.05)]"
        initial={{ rotateX: 0 }}
        animate={{ rotateX: isFlipping ? -90 : 0 }}
        transition={{ duration: isFlipping ? 0.3 : 0, ease: 'easeIn' }}
        style={{ backfaceVisibility: 'hidden' }}
      >
        <span className="translate-y-[50%] relative drop-shadow-md">{displayCurrent}</span>
      </motion.div>

      {/* Flipping Bottom Next */}
      <motion.div 
        className="absolute top-1/2 left-0 right-0 bottom-0 overflow-hidden flex items-start justify-center origin-top z-20 bg-[#c5df8b] rounded-b-[inherit] border-b border-l border-r border-[#d2eba1]/60 shadow-[inset_0_20px_30px_rgba(255,255,255,0.2)]"
        initial={{ rotateX: 90 }}
        animate={{ rotateX: isFlipping ? 0 : 90 }}
        transition={{ duration: isFlipping ? 0.3 : 0, delay: isFlipping ? 0.3 : 0, ease: 'easeOut' }}
        style={{ backfaceVisibility: 'hidden' }}
      >
        <span className="-translate-y-[50%] relative drop-shadow-md">{displayNext}</span>
      </motion.div>

      {/* Center Hinge Line */}
      <div className="absolute top-1/2 left-0 right-0 h-[3px] sm:h-[4px] bg-black/10 z-30 -translate-y-1/2 shadow-[0_1px_2px_rgba(255,255,255,0.4)]"></div>
      
      {/* Glossy Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent pointer-events-none z-40 opacity-40 mix-blend-overlay rounded-[inherit]"></div>
    </div>
  );
}
