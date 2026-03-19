import { useRef } from 'react';
import { RigidBody } from '@react-three/rapier';
import { Sphere, MeshTransmissionMaterial } from '@react-three/drei';

export default function Marble({ position, color, onClick }) {
  const ref = useRef();

  // Three.js colors fail with #RRGGBBAA hex formats that end in trailing alpha ('ff'). Strip it down to 6-chars.
  const renderColor = color && color.length === 9 && color.toLowerCase().endsWith('ff') 
    ? color.slice(0, 7) 
    : color;

  const handlePointerOver = (e) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
  };

  return (
    <RigidBody
      ref={ref}
      position={position}
      colliders="ball"
      restitution={0.6} // Bounciness
      friction={0.4}
      mass={1}
    >
      <Sphere 
        args={[0.55, 32, 32]} 
        onClick={onClick}
        onPointerUp={(e) => {
           // Also bind pointerUp in case OrbitControls suppresses typical onClick on certain devices
           if (onClick) onClick(e);
        }}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial
          color={renderColor}
          roughness={0.2}
          metalness={0.1}
        />
      </Sphere>
    </RigidBody>
  );
}
