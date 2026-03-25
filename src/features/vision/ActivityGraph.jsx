import { useState, useEffect } from 'react';

// Processes raw focus sessions into a 365-day array
const processHeatmapData = (sessions) => {
  const dateCounts = {};
  let total = 0;
  
  if (sessions && Array.isArray(sessions)) {
    sessions.forEach(session => {
      const d = new Date(session.sessionDate);
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      dateCounts[dateKey] = (dateCounts[dateKey] || 0) + 1;
      total++;
    });
  }

  const data = [];
  const now = new Date();
  const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  for (let i = 0; i < 365; i++) {
    const d = new Date(todayDate.getTime() - (365 - i - 1) * 86400000);
    const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const count = dateCounts[dateKey] || 0;
    data.push({ date: d, count });
  }
  return { data, total };
};

export default function ActivityGraph({ heatmapTrigger }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/focus");
        if (response.ok) {
          const sessions = await response.json();
          const processed = processHeatmapData(sessions);
          setData(processed.data);
          setTotal(processed.total);
        }
      } catch (err) {
        console.error("Failed to fetch focus activity data:", err);
      }
    };
    fetchActivities();
  }, [heatmapTrigger]);
  
  const getColor = (count) => {
    if (count === 0) return 'bg-slate-100/60';
    if (count === 1) return 'bg-[#d2eba1]';
    if (count === 2) return 'bg-[#b4d455]';
    if (count === 3) return 'bg-[#8fa747]';
    return 'bg-[#4f611f]';
  };

  // Bundle 1D array into groups of 7 for vertical flex columns
  const weeks = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  // Identify months for the x-axis labels
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // Calculate when months change across the columns
  const monthLabels = weeks.map((week) => {
    const firstDay = week[0].date;
    // Only show label if it's roughly the first week of the month
    if (firstDay.getDate() <= 7) {
      return months[firstDay.getMonth()];
    }
    return null;
  });

  return (
    <div className="w-full mt-10 md:mt-12 mb-20">
      <div className="bg-white/40 backdrop-blur-xl border border-white/60 p-6 sm:p-8 rounded-[32px] sm:rounded-[40px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
        
        {/* Header Stats & Legend */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            {total} <span className="text-slate-500 font-bold ml-1 text-base sm:text-xl relative -top-[2px]">sessions logged in the past one year</span>
          </h3>
          <div className="text-xs sm:text-sm font-bold text-slate-400 flex items-center gap-2 sm:gap-3 bg-white/40 px-3 py-1.5 rounded-xl border border-white/60 shadow-sm shrink-0">
            <span>Less</span>
            <div className="flex gap-1 sm:gap-1.5">
              <div className="w-3.5 h-3.5 rounded-sm bg-slate-100/60 border border-black/5"></div>
              <div className="w-3.5 h-3.5 rounded-sm bg-[#d2eba1]"></div>
              <div className="w-3.5 h-3.5 rounded-sm bg-[#b4d455]"></div>
              <div className="w-3.5 h-3.5 rounded-sm bg-[#8fa747]"></div>
              <div className="w-3.5 h-3.5 rounded-sm bg-[#4f611f]"></div>
            </div>
            <span>More</span>
          </div>
        </div>

        {/* Scrollable Heatmap Container */}
        <div className="overflow-x-auto pb-4 scrollbar-themed w-full cursor-grab active:cursor-grabbing">
          <div className="flex flex-col gap-2 min-w-max">
            {/* The Graph Matrix */}
            <div className="flex gap-1.5">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1.5">
                  {week.map((day, dIdx) => (
                    <div 
                      key={dIdx} 
                      className={`w-4 h-4 rounded-sm ${getColor(day.count)} transition-all hover:scale-125 hover:shadow-md cursor-pointer`}
                      title={`${day.count} sessions on ${day.date.toDateString()}`}
                    ></div>
                  ))}
                </div>
              ))}
            </div>
            
            {/* The Month Labels aligned matching columns */}
            <div className="flex gap-1.5 mt-2 overflow-hidden h-6">
               {monthLabels.map((label, i) => (
                 <div key={i} className="w-4 shrink-0 text-xs font-bold text-slate-400">
                    {label ? <span className="block w-10 relative -left-1">{label}</span> : null}
                 </div>
               ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
