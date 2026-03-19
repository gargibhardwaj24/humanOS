import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Environment, OrbitControls } from '@react-three/drei';
import BigJar from './BigJar';
import Marble from './Marble';

export default function MoodScene({ marbles, isLidOpen, hasPendingDrop, onMarbleClick }) {
  return (
    <div className="w-full h-[500px] md:h-[600px] relative">
      <Canvas camera={{ position: [0, 5, 15], fov: 45 }}>
        {/* Lights for realistic glass reflection */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} castShadow />
        <Environment preset="studio" />
        
        <Physics gravity={[0, -25, 0]}>
          <BigJar isLidOpen={isLidOpen} hasPendingDrop={hasPendingDrop} />
          {marbles.map((marble) => (
            <Marble 
              key={marble.id} 
              position={marble.position} 
              color={marble.color} 
              onClick={(e) => {
                e.stopPropagation();
                if (onMarbleClick) onMarbleClick(marble);
              }}
            />
          ))}
        </Physics>
        
        {/* OrbitControls configured to limit user movement for a clean UI feel */}
        <OrbitControls 
          makeDefault
          enableZoom={false} 
          enablePan={false} 
          maxPolarAngle={Math.PI / 2} 
          minPolarAngle={Math.PI / 4} 
        />
      </Canvas>
    </div>
  );
}
