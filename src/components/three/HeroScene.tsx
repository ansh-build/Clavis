import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import Globe from './Globe';
import OrbitalRings from './OrbitalRings';
import OrbSystem from './OrbSystem';
import CategoryPanel3D from './CategoryPanel3D';
import { CATEGORIES } from '../../data/courseSchema';
import { globalScrollState } from '../../utils/scrollState';

function SceneController() {
  const cameraGroupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!cameraGroupRef.current) return;
    
    // Read directly from global object, avoiding re-renders
    const scrollProgress = globalScrollState.progress;
    
    // Scroll > 0.6 triggers the upward push
    const pushProgress = Math.min(Math.max((scrollProgress - 0.5) / 0.3, 0), 1);
    
    cameraGroupRef.current.position.y = -pushProgress * 4;
    cameraGroupRef.current.rotation.y = scrollProgress * Math.PI * 0.2;
  });

  return (
    <group ref={cameraGroupRef}>
      <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={45} />
      
      <ambientLight intensity={0.2} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} color="#d4af37" />
      <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#00e5ff" />
      
      <Globe />
      <OrbitalRings />
      <OrbSystem />
      
      {CATEGORIES.map((cat, i) => (
        <CategoryPanel3D key={cat} category={cat} index={i} total={CATEGORIES.length} />
      ))}
      
      {/* Studio environment for realistic glass reflections */}
      <Environment preset="studio" />
    </group>
  );
}

export default function HeroScene() {
  return (
    <div className="hero__canvas-wrap">
      <Canvas 
        dpr={[1, 2]} 
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance" 
        }}
      >
        <SceneController />
        {/* Note: Post-processing bloom could go here, but omitted for performance/cleanliness as requested */}
      </Canvas>
    </div>
  );
}
