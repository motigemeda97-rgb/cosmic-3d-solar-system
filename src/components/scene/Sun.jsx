import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getPlanetTextures } from '../../utils/planetTextures';

export default function Sun({
  data,
  isSelected,
  onSelect,
  onHoverChange,
  isPaused,
  speedMultiplier,
  planetPositionsRef,
}) {
  const coreRef = useRef(null);
  const coronaRef = useRef(null);
  const outerCoronaRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const textures = useMemo(() => getPlanetTextures('sun'), []);

  // Fresnel shader material for realistic solar rim glow
  const atmosphereMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColorInner: { value: new THREE.Color('#ffd369') },
        uColorOuter: { value: new THREE.Color('#ff5500') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorInner;
        uniform vec3 uColorOuter;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.4);
          vec3 col = mix(uColorInner, uColorOuter, fresnel);
          gl_FragColor = vec4(col, fresnel * 0.85);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
  }, []);

  useEffect(() => {
    return () => {
      atmosphereMaterial.dispose();
    };
  }, [atmosphereMaterial]);

  useFrame((state, delta) => {
    if (planetPositionsRef.current) {
      planetPositionsRef.current[data.id] = planetPositionsRef.current[data.id] || new THREE.Vector3(0, 0, 0);
      planetPositionsRef.current[data.id].set(0, 0, 0);
    }

    if (!isPaused && coreRef.current) {
      coreRef.current.rotation.y += delta * data.rotationSpeed * Math.max(speedMultiplier, 0.25);
    }

    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.032;
    if (coronaRef.current) {
      const s = data.radius * 4.4 * pulse;
      coronaRef.current.scale.set(s, s, 1);
    }
    if (outerCoronaRef.current) {
      const s2 = data.radius * 7.2 * (1 + Math.sin(state.clock.elapsedTime * 0.8 + 1.2) * 0.04);
      outerCoronaRef.current.scale.set(s2, s2, 1);
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect(data.id);
  };

  return (
    <group>
      {/* Primary light source illuminating all planets */}
      <pointLight color="#fff4de" intensity={380} distance={190} decay={1.25} />
      <pointLight color="#ffb067" intensity={90} distance={65} decay={1.6} />

      {/* Sun Sphere */}
      <mesh
        ref={coreRef}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHoverChange?.(data.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          onHoverChange?.(null);
          document.body.style.cursor = 'auto';
        }}
        scale={hovered || isSelected ? 1.03 : 1}
      >
        <sphereGeometry args={[data.radius, 64, 64]} />
        <meshBasicMaterial map={textures.map} toneMapped={false} />
      </mesh>

      {/* Fresnel Atmospheric Chromosphere */}
      <mesh scale={1.08} material={atmosphereMaterial} raycast={() => null}>
        <sphereGeometry args={[data.radius, 48, 48]} />
      </mesh>

      {/* Inner radial plasma glow billboard */}
      <sprite ref={coronaRef} scale={[data.radius * 4.4, data.radius * 4.4, 1]} raycast={() => null}>
        <spriteMaterial
          map={textures.glowMap}
          transparent
          opacity={0.82}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {/* Outer subtle violet-gold cosmic aura */}
      <sprite ref={outerCoronaRef} scale={[data.radius * 7.2, data.radius * 7.2, 1]} raycast={() => null}>
        <spriteMaterial
          map={textures.outerGlowMap}
          transparent
          opacity={0.48}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {/* Selection ring when focused */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <ringGeometry args={[data.radius * 1.32, data.radius * 1.38, 64]} />
          <meshBasicMaterial
            color="#67e8f9"
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  );
}
