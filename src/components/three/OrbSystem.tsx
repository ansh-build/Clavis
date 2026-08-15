import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { globalScrollState } from '../../utils/scrollState';

interface OrbData {
  radius: number;
  speed: number;
  offset: number;
  size: number;
  color: string;
}

const ORBS: OrbData[] = [
  { radius: 2.5, speed: 0.2, offset: 0, size: 0.15, color: '#ffffff' },
  { radius: 3.0, speed: 0.15, offset: Math.PI * 0.5, size: 0.2, color: '#d4af37' },
  { radius: 3.5, speed: 0.1, offset: Math.PI, size: 0.1, color: '#00e5ff' },
  { radius: 4.0, speed: 0.08, offset: Math.PI * 1.5, size: 0.25, color: '#ffffff' },
  { radius: 2.8, speed: -0.12, offset: Math.PI * 0.25, size: 0.12, color: '#d4af37' },
  { radius: 3.8, speed: -0.09, offset: Math.PI * 1.25, size: 0.18, color: '#00e5ff' },
];

export default function OrbSystem() {
  const groupRef = useRef<THREE.Group>(null);
  const orbRefs = useRef<(THREE.Mesh | null)[]>([]);
  const prefersReducedMotion = useReducedMotion();

  useFrame((state) => {
    const scrollProgress = globalScrollState.progress;
    const emergenceProgress = Math.min(Math.max((scrollProgress - 0.05) / 0.2, 0), 1);
    const easeProgress = 1 - Math.pow(1 - emergenceProgress, 3);

    if (groupRef.current) {
      if (!prefersReducedMotion) {
        groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      }

      orbRefs.current.forEach((orb, i) => {
        if (!orb) return;
        const data = ORBS[i];
        
        const currentSize = data.size * easeProgress;
        orb.scale.set(currentSize, currentSize, currentSize);
        
        const currentRadius = 1.0 + (data.radius - 1.0) * easeProgress;
        const angle = data.offset + (prefersReducedMotion ? 0 : state.clock.elapsedTime * data.speed);
        
        orb.position.x = Math.cos(angle) * currentRadius;
        orb.position.z = Math.sin(angle) * currentRadius;
        orb.position.y = Math.sin(angle * 2) * 0.5 * easeProgress;
      });
    }
  });

  return (
    <group ref={groupRef}>
      {ORBS.map((orb, i) => (
        <mesh 
          key={i} 
          ref={el => orbRefs.current[i] = el}
          scale={[0, 0, 0]}
        >
          <sphereGeometry args={[1, 64, 64]} />
          <MeshTransmissionMaterial
            backside
            samples={4}
            thickness={2}
            chromaticAberration={0.05}
            anisotropy={0.1}
            distortion={0}
            distortionScale={0}
            temporalDistortion={0}
            ior={1.5}
            color={orb.color}
            resolution={1024}
            transmission={1}
            roughness={0}
          />
        </mesh>
      ))}
    </group>
  );
}
