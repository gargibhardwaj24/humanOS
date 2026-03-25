import { useState } from 'react';
import { motion } from 'framer-motion';

export const MOODS = [
  { id: 'awful', label: 'Awful', color: '#ead2fd', ballColor: '#af52de', img: 'https://em-content.zobj.net/source/apple/391/confounded-face_1f616.png' },
  { id: 'bad', label: 'Bad', color: '#a0def0', ballColor: '#0077b6', img: 'https://em-content.zobj.net/source/apple/391/crying-face_1f622.png' },
  { id: 'neutral', label: 'Neutral', color: '#9ff4dd', ballColor: '#06d6a0', img: 'https://em-content.zobj.net/source/apple/391/neutral-face_1f610.png' },
  { id: 'good', label: 'Good', color: '#f2ffcb', ballColor: '#ffb703', img: 'https://em-content.zobj.net/source/apple/391/smiling-face-with-smiling-eyes_1f60a.png' },
  { id: 'great', label: 'Great', color: '#dcf690', ballColor: '#80b918', img: 'https://em-content.zobj.net/source/apple/391/star-struck_1f929.png' },
];

export default function MoodSelector({ onDragMarble, onDropMarble }) {
  const [droppedMoodId, setDroppedMoodId] = useState(null);

  const handleDragEnd = (mood, event, info) => {
    onDragMarble(false);
    // Check if dragged downwards towards the 3D Canvas
    if (info.offset.y > 40) {
      onDropMarble(mood.id, info.point.x);
      
      // Hide the 2D marble temporarily to avoid the "double marble snap-back" visual
      setDroppedMoodId(mood.id);
      setTimeout(() => setDroppedMoodId(null), 800);
    }
  };

  const handleDoubleTap = (mood) => {
    if (droppedMoodId === mood.id) return;
    onDropMarble(mood.id);
    setDroppedMoodId(mood.id);
    setTimeout(() => setDroppedMoodId(null), 800);
  };

  return (
    <div className="flex justify-center gap-4 border-2 border-[#BED773] bg-[#F2FDE0] sm:gap-6 md:gap-8 w-full max-w-lg mx-auto  backdrop-blur-xl p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/80 mb-8 relative z-10">
      {MOODS.map((mood) => (
        <div key={mood.id} className="flex flex-col items-center gap-2">
          {/* Small Jar Representation */}
          <div className="relative w-12 h-16 sm:w-16 sm:h-20 rounded-b-2xl rounded-t-md  overflow-visible flex items-end justify-center pb-2">
            
            {/* Draggable Marble */}
            <motion.div
              drag
              dragSnapToOrigin
              onDragStart={() => onDragMarble(true)}
              onDragEnd={(event, info) => handleDragEnd(mood, event, info)}
              onDoubleClick={() => handleDoubleTap(mood)}
              className="w-10 h-10 z-100 sm:w-12 sm:h-12 rounded-full cursor-grab active:cursor-grabbing flex items-center justify-center text-lg sm:text-xl z-50 relative transition-opacity duration-300"
              style={{
                // Solid Color with slight 3D shading
                background: `radial-gradient(circle at 35% 35%, ${mood.color} 0%, ${mood.color} 80%, rgba(0,0,0,0.3) 100%)`,
                boxShadow: `inset -2px -2px 6px rgba(0,0,0,0.4), inset 3px 3px 6px rgba(255,255,255,0.4), 0 8px 16px rgba(0,0,0,0.15)`,
                opacity: droppedMoodId === mood.id ? 0 : 1,
                pointerEvents: droppedMoodId === mood.id ? 'none' : 'auto'
              }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
            >
              <img src={mood.img} alt={mood.label} className="w-6 h-6 sm:w-7 sm:h-7 object-contain drop-shadow-md pointer-events-none" />
            </motion.div>
            
          </div>
          <span className="text-xs sm:text-sm font-semibold text-slate-600">{mood.label}</span>
        </div>
      ))}
    </div>
  );
}
