import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, useProgress } from '@react-three/drei';
import * as THREE from 'three';

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-2">
        <div className="w-16 h-[2px] bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-gold transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-xs text-gold/80 uppercase tracking-widest">{progress.toFixed(0)}%</span>
      </div>
    </Html>
  );
}

function Ring({ radius, speed, color, tube = 0.02, rotationOffset = 0 }: {
  radius: number;
  speed: number;
  color: string;
  tube?: number;
  rotationOffset?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringGeo = useMemo(() => {
    return new THREE.TorusGeometry(radius, tube, 16, 100);
  }, [radius, tube]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * speed * 0.3 + rotationOffset;
      meshRef.current.rotation.y = state.clock.elapsedTime * speed * 0.5 + rotationOffset;
      meshRef.current.rotation.z = state.clock.elapsedTime * speed * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} geometry={ringGeo}>
      <meshBasicMaterial color={color} transparent opacity={0.6} wireframe />
    </mesh>
  );
}

function Particles() {
  const pointsRef = useRef<THREE.Points>(null);
  // Reduce particle count slightly for performance, keeping visually dense enough
  const count = 600;

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 12;
      pos[i3 + 1] = (Math.random() - 0.5) * 12;
      pos[i3 + 2] = (Math.random() - 0.5) * 12;
      const isBright = Math.random() > 0.5;
      col[i3] = isBright ? 1 : 0.83;
      col[i3 + 1] = isBright ? 0.87 : 0.69;
      col[i3 + 2] = isBright ? 0.45 : 0.22;
    }
    return [pos, col];
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      pointsRef.current.rotation.x = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={0.03} vertexColors transparent opacity={0.8} sizeAttenuation />
    </points>
  );
}

function CoreSphere() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.5, 32, 32]} />
      <meshBasicMaterial color="#d4af37" transparent opacity={0.15} wireframe />
    </mesh>
  );
}

function FloatingOrbs() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  const orbs = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      angle: (i / 6) * Math.PI * 2,
      radius: 1.8 + Math.random() * 0.5,
      speed: 0.5 + Math.random() * 0.5,
      color: i % 2 === 0 ? '#d4af37' : '#b5952f',
    }));
  }, []);

  return (
    <group ref={groupRef}>
      {orbs.map((orb, i) => (
        <OrbitingOrb key={i} {...orb} />
      ))}
    </group>
  );
}

function OrbitingOrb({ angle, radius, speed, color }: {
  angle: number;
  radius: number;
  speed: number;
  color: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime * speed;
      meshRef.current.position.x = Math.cos(t + angle) * radius;
      meshRef.current.position.z = Math.sin(t + angle) * radius;
      meshRef.current.position.y = Math.sin(t * 0.5 + angle) * 0.5;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.06, 16, 16]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

export default function Portal3D() {
  const isMobile = typeof window !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  
  return (
    <div className="w-full h-[500px] md:h-[600px]">
      <Canvas 
        camera={{ position: [0, 0, 5], fov: 50 }}
        dpr={isMobile ? [1, 1.5] : [1, 2]} // Performance constraint
        performance={{ min: 0.5 }}
      >
        <Suspense fallback={<Loader />}>
          <ambientLight intensity={0.3} />
          <pointLight position={[10, 10, 10]} intensity={0.5} color="#d4af37" />
          <pointLight position={[-10, -10, -10]} intensity={0.3} color="#b5952f" />
          <CoreSphere />
          <Ring radius={1.2} speed={0.4} color="#b5952f" tube={0.015} rotationOffset={0} />
          <Ring radius={1.5} speed={-0.3} color="#d4af37" tube={0.012} rotationOffset={1} />
          <Ring radius={1.8} speed={0.2} color="#b5952f" tube={0.01} rotationOffset={2} />
          <Ring radius={2.1} speed={-0.15} color="#d4af37" tube={0.008} rotationOffset={3} />
          <FloatingOrbs />
          <Particles />
        </Suspense>
      </Canvas>
    </div>
  );
}
