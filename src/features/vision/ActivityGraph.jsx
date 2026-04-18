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
    if (count === 0) return 'bg-[#dbebd5] opacity-60 border border-[#cbe4c0]'; // Very pale
    if (count === 1) return 'bg-[#b6f06a] border border-[#a0da5a]'; // Bright lime green
    if (count === 2) return 'bg-[#89d64b] border border-[#76c23d]'; // Mid lime green
    if (count === 3) return 'bg-[#4f801e] border border-[#3e6815]'; // Dark green
    return 'bg-[#295a21] border border-[#1b4315]'; // Very dark green
  };

  return (
    <div className="w-full">
      <div className="bg-[#eaf5e1] p-6 sm:p-8 rounded-[40px] shadow-sm max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h3 className="text-[#3c6e25] font-bold text-lg tracking-tight">
            Concentration Rhythm
          </h3>
          <span className="text-[#849a7a] font-semibold text-xs uppercase tracking-wider">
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
