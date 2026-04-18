import { apiFetch } from "../../utils/api";
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SpaceScene from './SpaceScene';
import WorldMap from './WorldMap';

const API = 'http://localhost:5000/api/goals';

export default function GoalUniverse() {
  const [view, setView] = useState('space');
  const [yearlyGoals, setYearlyGoals] = useState([]);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    apiFetch(`${API}?category=yearly&parentId=null`, { headers: { "Authorization": `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        setYearlyGoals(Array.isArray(data) ? data : []);
      })
      .catch(() => {});
  }, []);

  const handleAddYearly = async (title) => {
    try {
      const token = localStorage.getItem("token");
      const res = await apiFetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, category: 'yearly', parentId: null }),
      });
      if (res.ok) {
        const g = await res.json();
        setYearlyGoals(prev => [...prev, g]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectPlanet = (goal) => {
    setSelectedGoal(goal);
    setTransitioning(true);
    setTimeout(() => {
      setView('world');
      setTransitioning(false);
    }, 600);
  };

  const handleBackToSpace = () => {
    setTransitioning(true);
    setTimeout(() => {
      setView('space');
      setSelectedGoal(null);
      setTransitioning(false);
    }, 400);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#f5f3ff',
      fontFamily: "'Inter', sans-serif",
    }}>
      <AnimatePresence>
        {transitioning && (
          <motion.div
            key="transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            style={{
              position: 'absolute', inset: 0, zIndex: 100,
              background: 'radial-gradient(ellipse at center, #ede9fe 0%, #f5f3ff 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              style={{
                width: 60, height: 60, borderRadius: '50%',
                border: '2px solid rgba(124,58,237,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <div style={{
                width: 12, height: 12, borderRadius: '50%',
                background: 'radial-gradient(circle, #a78bfa, #7c3aed)',
                boxShadow: '0 0 20px rgba(167,139,250,0.5)',
              }} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === 'space' && (
          <motion.div
            key="space"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <SpaceScene
              goals={yearlyGoals}
              onSelectGoal={handleSelectPlanet}
              onAddGoal={handleAddYearly}
            />
          </motion.div>
        )}

        {view === 'world' && selectedGoal && (
          <motion.div
            key="world"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <WorldMap
              yearlyGoal={selectedGoal}
              onBack={handleBackToSpace}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
