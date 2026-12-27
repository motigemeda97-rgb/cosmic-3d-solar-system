import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { getNebulaSpriteTexture } from '../../utils/planetTextures';

function createSeededRandom(seed) {
  let s = seed % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const NEBULA_CLOUDS = [
  { position: [-95, 28, -110], scale: 145, color: 'rgba(124, 58, 237, 0.24)', opacity: 0.42 },
  { position: [105, -22, -98], scale: 155, color: 'rgba(37, 99, 235, 0.22)', opacity: 0.38 },
  { position: [12, 62, -135], scale: 170, color: 'rgba(6, 182, 212, 0.16)', opacity: 0.32 },
  { position: [-110, -40, 88], scale: 135, color: 'rgba(99, 102, 241, 0.20)', opacity: 0.35 },
  { position: [92, 48, 105], scale: 130, color: 'rgba(168, 85, 247, 0.18)', opacity: 0.3 },
  { position: [-20, -68, -80], scale: 140, color: 'rgba(14, 165, 233, 0.15)', opacity: 0.28 },
];

export default function Starfield() {
  const coloredStarsRef = useRef(null);

  // Subtle colored foreground/midground star layer for depth and vibrancy
  const { positions, colors } = useMemo(() => {
    const count = 1400;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const rand = createSeededRandom(4242);

    const palette = [
      new THREE.Color('#c7d2fe'),
      new THREE.Color('#93c5fd'),
      new THREE.Color('#67e8f9'),
      new THREE.Color('#e9d5ff'),
      new THREE.Color('#fef3c7'),
      new THREE.Color('#ffffff'),
    ];

    for (let i = 0; i < count; i++) {
      const radius = 85 + rand() * 145;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.cos(phi);
      pos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const c = palette[Math.floor(rand() * palette.length)];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return { positions: pos, colors: col };
  }, []);

  const nebulaTextures = useMemo(
    () => NEBULA_CLOUDS.map((cloud) => getNebulaSpriteTexture(cloud.color)),
    []
  );

  useFrame((_, delta) => {
    if (coloredStarsRef.current) {
      coloredStarsRef.current.rotation.y += delta * 0.0025;
    }
  });

  return (
    <group>
      {/* Distant crisp Drei starfield */}
      <Stars radius={160} depth={80} count={4800} factor={3.6} saturation={0.4} fade speed={0.45} />

      {/* Colored celestial star layer */}
      <points ref={coloredStarsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.55}
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Atmospheric nebula backdrop sprites */}
      {NEBULA_CLOUDS.map((cloud, idx) => (
        <sprite key={idx} position={cloud.position} scale={[cloud.scale, cloud.scale, 1]}>
          <spriteMaterial
            map={nebulaTextures[idx]}
            transparent
            opacity={cloud.opacity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  );
}
