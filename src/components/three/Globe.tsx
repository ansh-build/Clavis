import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { globalScrollState } from '../../utils/scrollState';

const GLOBE_RADIUS = 2;
const POINT_COUNT = 800; // Reduced for better network line visibility

export default function Globe() {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const prefersReducedMotion = useReducedMotion();

  // Procedural point generation using Fibonacci sphere algorithm
  const { positions, colors, sizes, linePositions, lineColors } = useMemo(() => {
    const pos = new Float32Array(POINT_COUNT * 3);
    const col = new Float32Array(POINT_COUNT * 3);
    const size = new Float32Array(POINT_COUNT);
    const points: THREE.Vector3[] = [];

    const phi = Math.PI * (3 - Math.sqrt(5)); // golden angle
    
    // Base colors
    const colorGold = new THREE.Color('#d4af37');
    const colorCyan = new THREE.Color('#00e5ff');
    const colorDark = new THREE.Color('#b5952f');

    for (let i = 0; i < POINT_COUNT; i++) {
      const y = 1 - (i / (POINT_COUNT - 1)) * 2; // y goes from 1 to -1
      const radius = Math.sqrt(1 - y * y); // radius at y
      const theta = phi * i; // golden angle increment

      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;

      pos[i * 3] = x * GLOBE_RADIUS;
      pos[i * 3 + 1] = y * GLOBE_RADIUS;
      pos[i * 3 + 2] = z * GLOBE_RADIUS;
      
      points.push(new THREE.Vector3(x * GLOBE_RADIUS, y * GLOBE_RADIUS, z * GLOBE_RADIUS));

      // Noise factor for varied sizes and colors
      const noise = Math.random();
      
      // Color assignment (mostly gold, some cyan highlights, some darker gold)
      let c = colorGold;
      if (noise > 0.95) c = colorCyan;
      else if (noise < 0.2) c = colorDark;
      
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;

      // Size variation
      size[i] = Math.random() * 1.5 + 0.5;
    }

    // Generate network lines by connecting nearby points
    const linesPos: number[] = [];
    const linesCol: number[] = [];
    const connectDistance = 0.6; // Max distance to connect nodes

    for (let i = 0; i < POINT_COUNT; i++) {
      for (let j = i + 1; j < POINT_COUNT; j++) {
        const d = points[i].distanceTo(points[j]);
        if (d < connectDistance) {
          // Add start point
          linesPos.push(points[i].x, points[i].y, points[i].z);
          // Add end point
          linesPos.push(points[j].x, points[j].y, points[j].z);
          
          // Color based on distance (fade out)
          const alpha = 1.0 - (d / connectDistance);
          
          // Use gold for lines
          linesCol.push(colorGold.r, colorGold.g, colorGold.b, alpha * 0.3); // start alpha
          linesCol.push(colorGold.r, colorGold.g, colorGold.b, alpha * 0.3); // end alpha
        }
      }
    }

    return { 
      positions: pos, 
      colors: col, 
      sizes: size,
      linePositions: new Float32Array(linesPos),
      lineColors: new Float32Array(linesCol)
    };
  }, []);

  // Custom Shader Material for points with depth and glow
  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        scroll: { value: 0 },
        pixelRatio: { value: window.devicePixelRatio || 1 }
      },
      vertexShader: `
        uniform float time;
        uniform float scroll;
        uniform float pixelRatio;
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vDistance;
        
        void main() {
          vColor = color;
          
          // Slight pulse based on time
          vec3 pos = position;
          float pulse = sin(pos.x * 2.0 + time * 1.5) * 0.02 + 1.0;
          pos *= pulse;
          
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          vDistance = -mvPosition.z;
          
          gl_Position = projectionMatrix * mvPosition;
          
          // Point size based on distance and device ratio
          gl_PointSize = size * (200.0 / vDistance) * pixelRatio;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vDistance;
        
        void main() {
          // Circular particle with soft edge
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          
          // Soft glow edge
          float alpha = smoothstep(0.5, 0.2, dist);
          
          // Distance fade (depth cue)
          alpha *= clamp(5.0 / vDistance, 0.2, 1.0);
          
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  // Custom shader for lines to support vertex alpha
  const lineMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: `
        attribute vec4 color;
        varying vec4 vColor;
        void main() {
          vColor = color;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec4 vColor;
        void main() {
          gl_FragColor = vColor;
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;

    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.05;
      pointsRef.current.rotation.x += delta * 0.02;
      
      const material = pointsRef.current.material as THREE.ShaderMaterial;
      material.uniforms.time.value = state.clock.elapsedTime;
      material.uniforms.scroll.value = globalScrollState.progress;
    }
    
    if (linesRef.current) {
      linesRef.current.rotation.y += delta * 0.05;
      linesRef.current.rotation.x += delta * 0.02;
    }
    
    if (coreRef.current) {
      coreRef.current.rotation.y -= delta * 0.03;
    }
  });

  return (
    <group>
      {/* Network Lines */}
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={lineColors.length / 4}
            array={lineColors}
            itemSize={4}
          />
        </bufferGeometry>
        <primitive object={lineMaterial} attach="material" />
      </lineSegments>

      {/* Outer Point Cloud Shell */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={POINT_COUNT}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={POINT_COUNT}
            array={colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={POINT_COUNT}
            array={sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <primitive object={shaderMaterial} attach="material" />
      </points>

      {/* Inner Translucent Core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[GLOBE_RADIUS * 0.98, 64, 64]} />
        <meshPhysicalMaterial 
          color="#000000"
          emissive="#111"
          transmission={1}
          opacity={1}
          metalness={0.9}
          roughness={0.1}
          ior={1.5}
          thickness={1.5}
          specularIntensity={1}
          specularColor="#d4af37"
          transparent
        />
      </mesh>
    </group>
  );
}
