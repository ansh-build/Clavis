import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function OrbitalRings() {
  const ringsRef = useRef<THREE.Group>(null);
  const prefersReducedMotion = useReducedMotion();

  // Create a dashed tech ring
  const dashedGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const radius = 3.2;
    const segments = 150;
    
    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;
      positions.push(x, 0, z);
    }
    
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((_, delta) => {
    if (prefersReducedMotion) return;
    if (ringsRef.current) {
      ringsRef.current.rotation.y -= delta * 0.05;
      ringsRef.current.rotation.z += delta * 0.01;
    }
  });

  return (
    <group ref={ringsRef} rotation={[Math.PI / 3, 0, Math.PI / 6]}>
      {/* Outer Solid Glowing Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.2, 0.005, 16, 100]} />
        <meshBasicMaterial color="#d4af37" transparent opacity={0.6} />
      </mesh>
      
      {/* Inner Cyan Ring */}
      <line rotation={[Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} scale={[0.85, 0.85, 0.85]}>
        <primitive object={dashedGeometry} />
        <lineBasicMaterial 
          color="#00e5ff" 
          transparent 
          opacity={0.4} 
        />
      </line>

      {/* Tilted Points Ring */}
      <points rotation={[Math.PI / 2.2, Math.PI / 8, 0]} scale={[1.1, 1.1, 1.1]}>
        <primitive object={dashedGeometry} />
        <pointsMaterial 
          color="#ffffff" 
          size={0.015} 
          transparent 
          opacity={0.3} 
        />
      </points>
    </group>
  );
}
