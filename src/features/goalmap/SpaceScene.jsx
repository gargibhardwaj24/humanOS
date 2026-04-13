import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import Planet from './Planet';
import * as THREE from 'three';

function getPlanetPosition(index, total) {
  const angle = (index / Math.max(total, 1)) * Math.PI * 2;
  const radiusBase = 4;
  const radius = radiusBase + (index % 3) * 1.5;
  return [
    Math.cos(angle) * radius,
    (Math.sin(index * 1.2) * 1.5),
    Math.sin(angle) * radius * 0.5,
  ];
}

function PlanetWithLabel({ goal, index, total, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const position = useMemo(() => getPlanetPosition(index, total), [index, total]);

  return (
    <group position={position}>
      <Planet
        goal={goal}
        index={index}
        onClick={(e) => { e.stopPropagation(); onSelect(goal); }}
        isHovered={hovered}
        onHover={setHovered}
      />
      <Html center distanceFactor={6} style={{ pointerEvents: 'none' }}>
        <div style={{
          textAlign: 'center',
          transform: 'translateY(90px)',
          color: hovered ? '#1e1b4b' : '#4c1d95',
          fontFamily: "'Inter', sans-serif",
          fontWeight: 700,
          fontSize: '13px',
          letterSpacing: '0.05em',
          whiteSpace: 'nowrap',
          transition: 'color 0.3s',
          maxWidth: '140px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {goal.title}
        </div>
      </Html>
    </group>
  );
}

function SoftClouds() {
  const ref = useRef();
  useFrame(() => {
    if (ref.current) ref.current.rotation.z += 0.0001;
  });
  return (
    <group ref={ref}>
      {[...Array(3)].map((_, i) => (
        <mesh key={i} position={[(i - 1) * 10, (i - 1) * 4, -25]}>
          <planeGeometry args={[25, 18]} />
          <meshBasicMaterial
            color={i === 0 ? '#ede9fe' : i === 1 ? '#ddd6fe' : '#c4b5fd'}
            transparent opacity={0.08 + i * 0.03}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function SpaceScene({ goals, onSelectGoal, onAddGoal }) {
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    onAddGoal(newTitle.trim());
    setNewTitle('');
    setShowForm(false);
  };

  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(180deg, #f5f3ff 0%, #ede9fe 40%, #ddd6fe 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>

      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 20% 50%, rgba(196,181,253,0.2) 0%, transparent 60%), radial-gradient(ellipse at 80% 30%, rgba(167,139,250,0.15) 0%, transparent 60%)',
        pointerEvents: 'none', zIndex: 1,
      }} />

      <Canvas
        camera={{ position: [0, 2, 12], fov: 55 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <color attach="background" args={['#f5f3ff']} />
        <ambientLight intensity={0.8} />
        <pointLight position={[10, 10, 10]} intensity={1.0} color="#a78bfa" />
        <pointLight position={[-10, -5, -10]} intensity={0.6} color="#818cf8" />
        <directionalLight position={[5, 5, 5]} intensity={1.2} color="#ffffff" />

        <SoftClouds />

        {goals.map((goal, i) => (
          <PlanetWithLabel
            key={goal._id}
            goal={goal}
            index={i}
            total={goals.length}
            onSelect={onSelectGoal}
          />
        ))}

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.3}
          maxPolarAngle={Math.PI / 1.8}
          minPolarAngle={Math.PI / 3}
        />
      </Canvas>


      {goals.length === 0 && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', zIndex: 2, pointerEvents: 'none',
        }}>
          <div style={{
            color: 'rgba(76,29,149,0.35)', fontFamily: "'Inter', sans-serif",
            fontSize: '16px', fontWeight: 500, letterSpacing: '0.1em',
            textAlign: 'center', lineHeight: 2,
          }}>
            ✦ Your universe awaits ✦<br />
            <span style={{ fontSize: '13px', opacity: 0.6 }}>Add your first yearly goal to create a world</span>
          </div>
        </div>
      )}


      <div style={{
        position: 'absolute', top: 28, left: 36, zIndex: 10,
        fontFamily: "'Inter', sans-serif",
      }}>
        <div style={{
          color: 'rgba(76,29,149,0.5)', fontSize: '11px', fontWeight: 700,
          letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 4,
        }}>humanOS / Goals</div>
        <div style={{
          color: '#1e1b4b', fontSize: '26px', fontWeight: 800,
          letterSpacing: '-0.02em',
        }}>Your Universe</div>
        <div style={{ color: 'rgba(76,29,149,0.45)', fontSize: '13px', marginTop: 2 }}>
          Each planet is a yearly goal
        </div>
      </div>


      <div style={{
        position: 'absolute', bottom: 40, right: 40, zIndex: 20,
        display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12,
      }}>
        {showForm && (
          <div style={{
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(124,58,237,0.15)',
            borderRadius: 20,
            padding: '20px 22px',
            width: 280,
            boxShadow: '0 8px 40px rgba(124,58,237,0.12), 0 1px 3px rgba(0,0,0,0.06)',
          }}>
            <div style={{ color: 'rgba(76,29,149,0.6)', fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12, fontFamily: "'Inter', sans-serif" }}>
              New Yearly Goal
            </div>
            <input
              autoFocus
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setShowForm(false); }}
              placeholder="Name your world..."
              style={{
                width: '100%', background: 'rgba(124,58,237,0.05)',
                border: '1px solid rgba(124,58,237,0.2)', borderRadius: 12,
                padding: '10px 14px', color: '#1e1b4b', fontSize: 14, fontWeight: 500,
                outline: 'none', fontFamily: "'Inter', sans-serif",
                boxSizing: 'border-box',
              }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button onClick={() => setShowForm(false)} style={{
                flex: 1, padding: '9px 0', borderRadius: 12, border: 'none',
                background: 'rgba(124,58,237,0.08)', color: 'rgba(76,29,149,0.6)',
                fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif",
              }}>Cancel</button>
              <button onClick={handleAdd} disabled={!newTitle.trim()} style={{
                flex: 2, padding: '9px 0', borderRadius: 12, border: 'none',
                background: newTitle.trim() ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'rgba(124,58,237,0.15)',
                color: newTitle.trim() ? '#fff' : 'rgba(124,58,237,0.4)',
                fontSize: 13, fontWeight: 700, cursor: newTitle.trim() ? 'pointer' : 'default',
                fontFamily: "'Inter', sans-serif",
                boxShadow: newTitle.trim() ? '0 4px 16px rgba(124,58,237,0.3)' : 'none',
              }}>Create World</button>
            </div>
          </div>
        )}

        <button
          onClick={() => setShowForm(v => !v)}
          style={{
            width: 56, height: 56, borderRadius: '50%', border: 'none',
            background: showForm
              ? 'rgba(124,58,237,0.1)'
              : 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
            color: showForm ? '#7c3aed' : '#fff', fontSize: 28, fontWeight: 300,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: showForm ? 'none' : '0 0 0 4px rgba(124,58,237,0.15), 0 8px 24px rgba(124,58,237,0.3)',
            transform: showForm ? 'rotate(45deg)' : 'rotate(0deg)',
            transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          +
        </button>
      </div>
    </div>
  );
}
