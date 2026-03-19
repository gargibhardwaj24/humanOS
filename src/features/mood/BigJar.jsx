import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Cylinder } from '@react-three/drei';
import { RigidBody, CuboidCollider, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';

export default function BigJar({ isLidOpen, hasPendingDrop }) {
  const lidRef = useRef();

  // Lid opening animation
  useFrame((state, delta) => {
    if (lidRef.current) {
      // Lid opens if user is dragging OR a marble is currently dropping
      const shouldBeOpen = isLidOpen || hasPendingDrop;
      
      // Lid opens more naturally, lifting and tilting slightly backward and sideways
      const targetRotX = shouldBeOpen ? -0.35 : 0;
      const targetRotZ = shouldBeOpen ? 0.1 : 0;
      const targetPosY = shouldBeOpen ? 3.2 : 2.6; 
      
      // Smoothly interpolate rotation and position
      lidRef.current.rotation.x += (targetRotX - lidRef.current.rotation.x) * delta * 8;
      lidRef.current.rotation.z += (targetRotZ - lidRef.current.rotation.z) * delta * 8;
      lidRef.current.position.y += (targetPosY - lidRef.current.position.y) * delta * 8;
    }
  });

  // Reusable elegant glass material
  const glassMaterialProps = {
    transparent: true,
    depthWrite: false,
    opacity: 0.3,
    roughness: 0.05,
    transmission: 0.98,
    ior: 1.5,
    color: "#ffffff",
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    thickness: 0.2
  };

  return (
    // Lowered the jar slightly so the taller jar fits well in view
    <group position={[0, -3.5, 0]}>
      {/* Jar Visuals and Colliders */}
      
      {/* Bottom Collider */}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[0.2, 3.0]} position={[0, 0, 0]} />
        <Cylinder args={[3.0, 3.0, 0.4, 32]} position={[0, 0, 0]} raycast={() => null}>
          <meshPhysicalMaterial 
            {...glassMaterialProps}
            thickness={1.0} // Base is thicker
          />
        </Cylinder>
      </RigidBody>

      {/* Wall Colliders (Approximating a cylinder with 16 boxes for performance and stability) */}
      <RigidBody type="fixed" colliders={false}>
        {Array.from({ length: 16 }).map((_, i) => {
          const angle = (i / 16) * Math.PI * 2;
          const radius = 2.95; // Wider for a rounder jar
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          return (
            <CuboidCollider 
              key={i} 
              args={[0.6, 2.8, 0.1]} // Taller walls (2.8 * 2 = 5.6 height)
              position={[x, 2.8, z]} 
              rotation={[0, -angle, 0]} 
            />
          );
        })}
        {/* Visual glass wall */}
        <Cylinder args={[3.0, 3.0, 5.6, 64]} position={[0, 2.8, 0]} openEnded raycast={() => null}>
          <meshPhysicalMaterial 
            {...glassMaterialProps}
            side={THREE.DoubleSide}
          />
        </Cylinder>
      </RigidBody>

      {/* Tapered Neck visual */}
      <RigidBody type="fixed" colliders={false}>
        {Array.from({ length: 16 }).map((_, i) => {
          const angle = (i / 16) * Math.PI * 2;
          const radius = 2.3;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          return (
            <CuboidCollider 
              key={`neck-${i}`} 
              args={[0.5, 0.4, 0.1]} 
              position={[x, 6.0, z]} 
              rotation={[0, -angle, 0]} 
            />
          );
        })}
        <Cylinder args={[2.5, 3.0, 1.0, 64]} position={[0, 6.1, 0]} openEnded raycast={() => null}>
          <meshPhysicalMaterial 
            {...glassMaterialProps}
            side={THREE.DoubleSide}
          />
        </Cylinder>
      </RigidBody>

      {/* The Animated Lid */}
      <group position={[0, 6.1, 0]}>
        <group ref={lidRef} position={[0, 2.6, 0]}>
          {/* Lid Top */}
          <Cylinder args={[2.6, 2.6, 0.2, 48]} position={[0, -2.0, 0]} raycast={() => null}>
            <meshStandardMaterial color="#c0b3a0" metalness={0.1} roughness={0.8} /> {/* Cork-like color */}
          </Cylinder>
          {/* Lid Inner Plug */}
          <Cylinder args={[2.4, 2.4, 0.3, 48]} position={[0, -2.25, 0]} raycast={() => null}>
            <meshStandardMaterial color="#a89a85" metalness={0.1} roughness={0.9} />
          </Cylinder>
        </group>
      </group>
    </group>
  );
}
