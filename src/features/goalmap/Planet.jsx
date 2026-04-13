import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

const PLANET_PALETTES = [
  { base: '#a78bfa', emissive: '#7c3aed', atmosphere: '#c4b5fd', ring: false },
  { base: '#38bdf8', emissive: '#0284c7', atmosphere: '#7dd3fc', ring: false },
  { base: '#fbbf24', emissive: '#d97706', atmosphere: '#fcd34d', ring: true },
  { base: '#f472b6', emissive: '#db2777', atmosphere: '#f9a8d4', ring: false },
  { base: '#34d399', emissive: '#059669', atmosphere: '#6ee7b7', ring: false },
  { base: '#60a5fa', emissive: '#2563eb', atmosphere: '#93c5fd', ring: true },
  { base: '#fb923c', emissive: '#ea580c', atmosphere: '#fdba74', ring: false },
  { base: '#c084fc', emissive: '#9333ea', atmosphere: '#d8b4fe', ring: false },
];

export default function Planet({ goal, index, onClick, isHovered, onHover }) {
  const meshRef = useRef();
  const groupRef = useRef();
  const atmosphereRef = useRef();
  const palette = PLANET_PALETTES[index % PLANET_PALETTES.length];

  const floatOffset = index * 1.3;
  const floatSpeed = 0.4 + index * 0.07;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.003;
    }
    if (groupRef.current) {
      groupRef.current.position.y += Math.sin(t * floatSpeed + floatOffset) * 0.002;
    }
    if (atmosphereRef.current) {
      atmosphereRef.current.rotation.y -= 0.001;
    }
  });

  const targetScale = isHovered ? 1.15 : 1.0;

  return (
    <group ref={groupRef} onClick={onClick} onPointerOver={() => onHover(true)} onPointerOut={() => onHover(false)}>

      <Sphere args={[1.25, 32, 32]} ref={atmosphereRef}>
        <meshStandardMaterial
          color={palette.atmosphere}
          transparent
          opacity={0.22}
          depthWrite={false}
          side={THREE.BackSide}
          emissive={palette.atmosphere}
          emissiveIntensity={0.4}
        />
      </Sphere>


      <Sphere args={[1, 48, 48]} ref={meshRef} scale={targetScale}>
        <MeshDistortMaterial
          color={palette.base}
          emissive={palette.emissive}
          emissiveIntensity={0.15}
          roughness={0.5}
          metalness={0.15}
          distort={0.25}
          speed={1.5}
        />
      </Sphere>


      {palette.ring && (
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.6, 0.12, 8, 64]} />
          <meshStandardMaterial
            color={palette.atmosphere}
            transparent
            opacity={0.45}
            emissive={palette.atmosphere}
            emissiveIntensity={0.2}
          />
        </mesh>
      )}
    </group>
  );
}
