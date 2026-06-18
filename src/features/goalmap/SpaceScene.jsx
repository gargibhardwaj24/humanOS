import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import Planet from './Planet';
import * as THREE from 'three';

const DUMMY_GOALS = [
  { _id: 'demo1', title: 'Health & Fitness' },
  { _id: 'demo2', title: 'Career Growth' },
  { _id: 'demo3', title: 'Financial Freedom' },
  { _id: 'demo4', title: 'Learn Piano' },
  { _id: 'demo5', title: 'Travel Japan' },
  { _id: 'demo6', title: 'Read 50 Books' },
  { _id: 'demo7', title: 'Side Business' },
  { _id: 'demo8', title: 'Meditation' },
  { _id: 'demo9', title: 'Learn Cooking' },
  { _id: 'demo10', title: 'Photography' },
  { _id: 'demo11', title: 'Marathon' },
  { _id: 'demo12', title: 'Write Novel' },
  { _id: 'demo13', title: 'Invest Wisely' },
  { _id: 'demo14', title: 'Language Study' },
  { _id: 'demo15', title: 'Volunteer Work' },
  { _id: 'demo16', title: 'Digital Detox' },
  { _id: 'demo17', title: 'Yoga Practice' },
  { _id: 'demo18', title: 'Deep Learning' },
];

const PLANET_SIZES = [
  0.7, 0.48, 1.05, 0.55, 0.42, 0.85, 0.52, 1.15, 0.48, 0.62,
  0.72, 0.95, 0.45, 0.58, 0.38, 0.68, 0.5, 0.78,
];

function getPlanetLayout(index, total) {
  const t = index / Math.max(total - 1, 1);
  const baseX = THREE.MathUtils.lerp(-5, 5, t);
  const baseY = THREE.MathUtils.lerp(-2, 2, t);
  const baseZ = THREE.MathUtils.lerp(0.8, -0.8, t);
  const scatter = [
    Math.sin(index * 2.3) * 0.8 + Math.cos(index * 0.7) * 0.4,
    Math.sin(index * 1.8) * 0.6 + Math.cos(index * 1.3) * 0.25,
    Math.sin(index * 3.1) * 0.4,
  ];
  return [baseX + scatter[0], baseY + scatter[1], baseZ + scatter[2]];
}

function StarField({ count = 1200 }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 120;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 120;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 120;
      sizes[i] = Math.random() * 0.08 + 0.02;
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [count]);

  return (
    <points geometry={geo}>
      <pointsMaterial
        color="#aaffdd"
        size={0.07}
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function EnergyTrail({ controlPoints, color, width = 0.06, baseOpacity = 0.2, speed = 0.5 }) {
  const ref = useRef();
  const { geometry } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      controlPoints.map(p => new THREE.Vector3(...p)),
      false, 'centripetal', 0.5
    );
    const geometry = new THREE.TubeGeometry(curve, 120, width, 6, false);
    return { geometry };
  }, [controlPoints, width]);

  useFrame((state) => {
    if (ref.current) {
      ref.current.material.opacity = baseOpacity + Math.sin(state.clock.elapsedTime * speed) * 0.04;
    }
  });

  return (
    <mesh ref={ref} geometry={geometry}>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={baseOpacity}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function NebulaCloud() {
  const ref = useRef();
  useFrame(() => {
    if (ref.current) ref.current.rotation.z += 0.00004;
  });
  const clouds = useMemo(() => [
    { pos: [-12, -5, -35], size: [35, 24], color: '#0a3d2a', opacity: 0.12 },
    { pos: [0, 2, -40], size: [40, 28], color: '#062e20', opacity: 0.1 },
    { pos: [14, 6, -32], size: [30, 22], color: '#0a4035', opacity: 0.14 },
    { pos: [-6, 8, -38], size: [25, 18], color: '#083328', opacity: 0.08 },
    { pos: [8, -4, -36], size: [28, 20], color: '#0b3830', opacity: 0.1 },
  ], []);

  return (
    <group ref={ref}>
      {clouds.map((c, i) => (
        <mesh key={i} position={c.pos}>
          <planeGeometry args={c.size} />
          <meshBasicMaterial
            color={c.color}
            transparent
            opacity={c.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

const ENERGY_TRAILS = [
  {
    points: [[-50,-18,2],[-35,-13,1.5],[-20,-8,0],[-10,-4,1.5],[-6,-2.5,-0.5],[-2,-1,1],[2,0.5,-0.5],[6,2,1],[10,3.5,-0.5],[20,8,0],[35,13,1],[50,18,-1]],
    color: '#00bcd4', width: 0.07, opacity: 0.18,
  },
  {
    points: [[-48,-17,1],[-32,-12,-0.5],[-18,-7,1.5],[-8,-3,-0.5],[-4,-1.5,1.5],[0,0,-0.5],[4,1.5,1],[8,3,-1],[18,7,0.5],[32,12,-0.5],[48,17,1]],
    color: '#7c4dff', width: 0.045, opacity: 0.12,
  },
  {
    points: [[-45,-16,-1],[-30,-11,0.5],[-16,-6,-0.5],[-7,-2.5,0.5],[-3,-0.8,-0.5],[1,0.3,1],[5,1.8,-1],[9,3.2,0.5],[16,6,-0.5],[30,11,0.5],[45,16,-0.5]],
    color: '#ff9100', width: 0.035, opacity: 0.1,
  },
  {
    points: [[-52,-19,0.5],[-36,-14,-0.5],[-22,-9,0.8],[-11,-4,-0.5],[-7,-2,0.8],[-3,-0.5,-0.3],[1,0.8,0.6],[5,2.2,-0.8],[9,3.8,0.3],[22,9,-0.3],[36,14,0.5],[52,19,-0.3]],
    color: '#00ffa0', width: 0.055, opacity: 0.15,
  },
  {
    points: [[-42,-15,2],[-28,-10,0],[-15,-5.5,1],[-6,-1,0],[0,0.5,-1.5],[5,2.5,0.5],[10,4,-1],[15,5.5,0],[28,10,-1],[42,15,1]],
    color: '#ffab40', width: 0.025, opacity: 0.08,
  },
  {
    points: [[-46,-16.5,-0.5],[-31,-11.5,1],[-17,-6.5,0],[-9,-3.8,1],[-5,-2,0],[-1,-0.5,-1],[3,1,0.5],[7,2.5,-0.5],[11,4,1],[17,6.5,-0.5],[31,11.5,0],[46,16.5,1]],
    color: '#00e5ff', width: 0.04, opacity: 0.1,
  },
  {
    points: [[-49,-17.5,0.8],[-34,-12.5,-0.3],[-19,-7.5,1.2],[-10,-3.5,-0.3],[-6,-2,1.2],[-2,-0.8,-0.8],[2,0.5,0.5],[6,2,-0.3],[10,3.5,0.8],[19,7.5,-0.5],[34,12.5,0.8],[49,17.5,-0.5]],
    color: '#ce93d8', width: 0.03, opacity: 0.08,
  },
];

// Trail axis direction (normalized) — trails go from bottom-left to top-right
const TRAIL_DIR = (() => {
  const dx = 1, dy = 0.36, dz = 0;
  const len = Math.sqrt(dx*dx + dy*dy + dz*dz);
  return [dx/len, dy/len, dz/len];
})();
// Two perpendicular axes to the trail direction for orbiting around it
const PERP1 = [-TRAIL_DIR[1], TRAIL_DIR[0], 0]; // in the XY plane, rotated 90°
const PERP2 = [0, 0, 1]; // Z axis is already perpendicular

function PlanetNode({ goal, index, total, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const position = useMemo(() => getPlanetLayout(index, total), [index, total]);
  const size = PLANET_SIZES[index % PLANET_SIZES.length];
  const groupRef = useRef();

  const orbitSpeed = useMemo(() => 0.035 + (index % 5) * 0.005, [index]);
  const orbitRadius = useMemo(() => 0.3 + (index % 4) * 0.1, [index]);
  const orbitPhase = useMemo(() => index * 2.4, [index]);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.elapsedTime;
      const angle = t * orbitSpeed + orbitPhase;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      groupRef.current.position.x = position[0] + cos * PERP1[0] * orbitRadius + sin * PERP2[0] * orbitRadius;
      groupRef.current.position.y = position[1] + cos * PERP1[1] * orbitRadius + sin * PERP2[1] * orbitRadius;
      groupRef.current.position.z = position[2] + cos * PERP1[2] * orbitRadius + sin * PERP2[2] * orbitRadius;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <Planet
        goal={goal}
        index={index}
        onClick={(e) => { e.stopPropagation(); onSelect(goal); }}
        isHovered={hovered}
        onHover={setHovered}
        size={size}
      />
    </group>
  );
}

export default function SpaceScene({ goals, onSelectGoal, onAddGoal }) {
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const displayGoals = goals.length > 0 ? goals : DUMMY_GOALS;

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
      background: 'radial-gradient(ellipse at 50% 50%, #0d2b2b 0%, #091e1e 40%, #060f0f 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>

      <Canvas
        camera={{ position: [0, 1, 14], fov: 50 }}
        style={{ position: 'absolute', inset: 0 }}
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={['#070f0f']} />

        <ambientLight intensity={0.25} color="#1a4a3a" />
        <pointLight position={[10, 8, 8]} intensity={0.7} color="#00ff88" distance={45} />
        <pointLight position={[-10, -5, -8]} intensity={0.4} color="#00ccaa" distance={35} />
        <pointLight position={[0, 6, 12]} intensity={0.5} color="#22ffaa" distance={30} />
        <directionalLight position={[5, 5, 5]} intensity={0.3} color="#ffffff" />
        <pointLight position={[-5, 0, 5]} intensity={0.3} color="#4488ff" distance={25} />

        <StarField count={1200} />
        <NebulaCloud />

        {ENERGY_TRAILS.map((trail, i) => (
          <EnergyTrail
            key={i}
            controlPoints={trail.points}
            color={trail.color}
            width={trail.width}
            baseOpacity={trail.opacity}
            speed={0.3 + i * 0.08}
          />
        ))}

        {displayGoals.map((goal, i) => (
          <PlanetNode
            key={goal._id}
            goal={goal}
            index={i}
            total={displayGoals.length}
            onSelect={onSelectGoal}
          />
        ))}

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableRotate={true}
          maxPolarAngle={Math.PI / 1.6}
          minPolarAngle={Math.PI / 3}
        />
      </Canvas>

      {goals.length === 0 && (
        <div style={{
          position: 'absolute', top: 90, right: 40, zIndex: 15,
          background: 'rgba(0,255,136,0.06)',
          border: '1px solid rgba(0,255,136,0.12)',
          borderRadius: 14,
          padding: '10px 18px',
          backdropFilter: 'blur(10px)',
        }}>
          <span style={{
            color: 'rgba(0,255,136,0.5)',
            fontFamily: "'Inter', sans-serif",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.05em',
          }}>
            ✦ Showing demo universe
          </span>
        </div>
      )}

      <div style={{
        position: 'absolute', bottom: 130, right: 36, zIndex: 20,
        display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12,
      }}>
        {showForm && (
          <div style={{
            background: 'rgba(8,24,20,0.92)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(0,255,136,0.15)',
            borderRadius: 20,
            padding: '20px 22px',
            width: 280,
            boxShadow: '0 12px 48px rgba(0,0,0,0.5), 0 0 40px rgba(0,255,136,0.06)',
          }}>
            <div style={{
              color: 'rgba(0,255,136,0.55)', fontSize: 11, fontWeight: 700,
              letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12,
              fontFamily: "'Inter', sans-serif",
            }}>
              New Yearly Goal
            </div>
            <input
              autoFocus
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') setShowForm(false);
              }}
              placeholder="Name your world..."
              style={{
                width: '100%', background: 'rgba(0,255,136,0.05)',
                border: '1px solid rgba(0,255,136,0.18)', borderRadius: 12,
                padding: '10px 14px', color: '#d0ffe8', fontSize: 14, fontWeight: 500,
                outline: 'none', fontFamily: "'Inter', sans-serif",
                boxSizing: 'border-box',
              }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button onClick={() => setShowForm(false)} style={{
                flex: 1, padding: '9px 0', borderRadius: 12, border: 'none',
                background: 'rgba(0,255,136,0.08)', color: 'rgba(0,255,136,0.55)',
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
              }}>Cancel</button>
              <button onClick={handleAdd} disabled={!newTitle.trim()} style={{
                flex: 2, padding: '9px 0', borderRadius: 12, border: 'none',
                background: newTitle.trim()
                  ? 'linear-gradient(135deg, #00cc66, #009944)'
                  : 'rgba(0,255,136,0.12)',
                color: newTitle.trim() ? '#fff' : 'rgba(0,255,136,0.35)',
                fontSize: 13, fontWeight: 700,
                cursor: newTitle.trim() ? 'pointer' : 'default',
                fontFamily: "'Inter', sans-serif",
                boxShadow: newTitle.trim() ? '0 4px 18px rgba(0,204,102,0.25)' : 'none',
              }}>Create World</button>
            </div>
          </div>
        )}

        <button
          onClick={() => setShowForm(v => !v)}
          style={{
            width: 52, height: 52, borderRadius: '50%', border: 'none',
            background: showForm
              ? 'rgba(0,255,136,0.1)'
              : 'linear-gradient(135deg, #00cc66 0%, #009944 100%)',
            color: showForm ? '#00ff88' : '#fff', fontSize: 26, fontWeight: 300,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: showForm
              ? 'none'
              : '0 0 0 3px rgba(0,255,136,0.15), 0 8px 24px rgba(0,204,102,0.3)',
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
