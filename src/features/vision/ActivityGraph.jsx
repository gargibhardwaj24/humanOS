import { apiFetch } from "../../utils/api";
import { useState, useEffect } from 'react';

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

  for (let i = 0; i < 30; i++) {
    const d = new Date(todayDate.getTime() - (30 - i - 1) * 86400000);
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
        const token = localStorage.getItem("token");
        const response = await apiFetch("http://localhost:5000/api/focus", {
          headers: { "Authorization": `Bearer ${token}` }
        });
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
    if (count === 0) return 'bg-[color:var(--bg-glass)] border border-[color:var(--border-glass)]'; 
    if (count === 1) return 'bg-[#a3e635] border border-[#84cc16] shadow-[0_0_10px_rgba(163,230,53,0.3)]'; 
    if (count === 2) return 'bg-[#84cc16] border border-[#65a30d] shadow-[0_0_12px_rgba(132,204,22,0.4)]'; 
    if (count === 3) return 'bg-[#65a30d] border border-[#4d7c0f] shadow-[0_0_15px_rgba(101,163,13,0.5)]'; 
    return 'bg-[#4d7c0f] border border-[#3f6212] shadow-[0_0_20px_rgba(77,124,15,0.6)]'; 
  };

  return (
    <div className="w-full">
      <div className="bg-[color:var(--bg-card)] p-6 sm:p-8 rounded-[40px] shadow-sm max-w-5xl mx-auto border border-[color:var(--border-card)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h3 className="text-[color:var(--text-name)] font-bold text-lg tracking-tight">
            Concentration Rhythm
          </h3>
          <span className="text-[color:var(--text-muted)] font-semibold text-xs uppercase tracking-wider">
            Last 30 Days
          </span>
        </div>

        <div className="flex flex-wrap gap-[10px] sm:gap-[12px] justify-center items-center px-4">
          {data.map((day, dIdx) => (
            <div 
              key={dIdx} 
              className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full ${getColor(day.count)} transition-all hover:scale-110 shadow-sm cursor-pointer`}
              title={`${day.count} sessions on ${day.date.toDateString()}`}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}
