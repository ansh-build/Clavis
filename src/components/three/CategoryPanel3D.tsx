import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Category, CATEGORY_META } from '../../data/courseSchema';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { globalScrollState } from '../../utils/scrollState';
import * as Icons from 'lucide-react';

interface CategoryPanel3DProps {
  category: Category;
  index: number;
  total: number;
}

export default function CategoryPanel3D({ category, index, total }: CategoryPanel3DProps) {
  const panelRef = useRef<THREE.Group>(null);
  const prefersReducedMotion = useReducedMotion();
  const meta = CATEGORY_META[category];

  // Dynamic Lucide Icon
  const IconComponent = (Icons as any)[
    meta.icon.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('')
  ] || Icons.HelpCircle;

  useFrame((state) => {
    if (!panelRef.current) return;

    const scrollProgress = globalScrollState.progress;

    // Panels start appearing around scroll progress 0.25 and fully form by 0.55
    const emergenceProgress = Math.min(Math.max((scrollProgress - 0.25) / 0.3, 0), 1);
    
    // Smooth easing
    const easeProgress = emergenceProgress * emergenceProgress * (3 - 2 * emergenceProgress);

    // Fade and scale in
    panelRef.current.scale.setScalar(easeProgress);
    panelRef.current.visible = easeProgress > 0.01;

    // Orbital positioning
    const radius = 5.0; // Distance from center
    const angleOffset = (index / total) * Math.PI * 2;
    
    // Slow rotation around the globe
    const orbitAngle = angleOffset + (prefersReducedMotion ? 0 : state.clock.elapsedTime * 0.05);

    panelRef.current.position.x = Math.cos(orbitAngle) * radius;
    panelRef.current.position.z = Math.sin(orbitAngle) * radius;
    
    // Slight vertical wave
    panelRef.current.position.y = Math.sin(orbitAngle * 3) * 0.5;

    // Always face camera (billboard effect, mostly on Y axis)
    if (!prefersReducedMotion) {
      panelRef.current.lookAt(0, panelRef.current.position.y, 0);
      // Flip 180 so it faces outwards, not inwards
      panelRef.current.rotation.y += Math.PI; 
    }
  });

  return (
    <group ref={panelRef}>
      {/* 3D Glass Panel Base */}
      <RoundedBox args={[2.5, 1.2, 0.1]} radius={0.1} smoothness={4}>
        <meshPhysicalMaterial 
          color="#08080c"
          transmission={0.4}
          opacity={0.8}
          transparent
          metalness={0.5}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.1}
          envMapIntensity={2}
        />
      </RoundedBox>
      
      {/* Glowing Rim/Border */}
      <RoundedBox args={[2.52, 1.22, 0.08]} radius={0.11} smoothness={4}>
        <meshBasicMaterial 
          color={index % 2 === 0 ? "#d4af37" : "#00e5ff"} 
          wireframe={true}
          transparent
          opacity={0.3}
        />
      </RoundedBox>

      {/* HTML Content Overlay */}
      <Html 
        transform 
        occlude="blending"
        position={[0, 0, 0.06]} 
        className="pointer-events-none"
      >
        <div className="w-[200px] flex flex-col items-center text-center">
          <div className={`w-12 h-12 rounded-full border mb-3 flex items-center justify-center
            ${index % 2 === 0 ? 'border-gold/30 text-gold bg-gold/10' : 'border-cyan/30 text-cyan bg-cyan/10'}
          `}>
            <IconComponent strokeWidth={1.5} size={20} />
          </div>
          <h3 className="text-white font-medium text-[15px] leading-tight drop-shadow-lg">
            {category}
          </h3>
          <div className="text-white/50 text-[9px] uppercase tracking-[0.2em] mt-2 drop-shadow-md">
            {meta.courseCount} Courses
          </div>
        </div>
      </Html>
    </group>
  );
}
