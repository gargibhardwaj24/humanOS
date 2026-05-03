import { Routes, Route } from 'react-router-dom';
import GoalUniverse from '../features/goalmap/GoalUniverse';
import GoalEngine from '../features/goals/GoalEngine';
import IntentSetup from '../features/goals/IntentSetup';
import { useNavigate } from 'react-router-dom';

export default function Goals() {
  const nav = useNavigate();

  return (
    <Routes>
      <Route index element={<GoalUniverse />} />
      <Route path="new" element={<IntentSetup onComplete={() => nav('/goals')} />} />
      <Route path=":intentId" element={<GoalEngine />} />
    </Routes>
  );
}