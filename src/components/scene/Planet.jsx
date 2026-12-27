import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getPlanetTextures, getRingTexture } from '../../utils/planetTextures';

/**
 * Custom radial-UV RingGeometry so concentric textures map cleanly from inner edge to outer edge.
 */
function createRadialRingGeometry(innerRadius, outerRadius, segments = 128) {
  const geom = new THREE.RingGeometry(innerRadius, outerRadius, segments, 1);
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  const v3 = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const radius = v3.length();
    const u = (radius - innerRadius) / (outerRadius - innerRadius);
    uv.setXY(i, u, 0.5);
  }
  geom.rotateX(-Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

export default function Planet({
  data,
  isSelected,
  onSelect,
  onHoverChange,
  isPaused,
  speedMultiplier,
  planetPositionsRef,
}) {
  const orbitGroupRef = useRef(null);
  const planetRef = useRef(null);
  const cloudsRef = useRef(null);
  const moonPivotRef = useRef(null);
  const moonRef = useRef(null);
  const angleRef = useRef(data.initialAngle);
  const worldVec = useMemo(() => new THREE.Vector3(), []);
  const [hovered, setHovered] = useState(false);

  const textures = useMemo(() => getPlanetTextures(data.id), [data.id]);
  const moonTextures = useMemo(() => (data.hasMoon ? getPlanetTextures('moon') : null), [data.hasMoon]);
  const ringTexture = useMemo(() => (data.rings ? getRingTexture(data.rings.type) : null), [data.rings]);
  const ringGeometry = useMemo(
    () => (data.rings ? createRadialRingGeometry(data.rings.innerRadius, data.rings.outerRadius, 128) : null),
    [data.rings]
  );

  // Subtle Fresnel atmospheric rim shader
  const atmosphereMaterial = useMemo(() => {
    if (!data.atmosphere) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(data.atmosphere.color) },
        uOpacity: { value: data.atmosphere.opacity },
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
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float rim = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.0);
          gl_FragColor = vec4(uColor, rim * uOpacity);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
  }, [data.atmosphere]);

  const tiltRadians = useMemo(() => THREE.MathUtils.degToRad(data.tilt || 0), [data.tilt]);

  useEffect(() => {
    return () => {
      ringGeometry?.dispose();
      atmosphereMaterial?.dispose();
    };
  }, [ringGeometry, atmosphereMaterial]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!isPaused) {
      angleRef.current += dt * data.orbitSpeed * 0.42 * speedMultiplier;
      if (planetRef.current) {
        planetRef.current.rotation.y += dt * data.rotationSpeed * Math.max(speedMultiplier * 0.8, 0.35);
      }
      if (cloudsRef.current) {
        cloudsRef.current.rotation.y += dt * data.rotationSpeed * 1.18 * Math.max(speedMultiplier * 0.8, 0.35);
      }
      if (moonPivotRef.current) {
        moonPivotRef.current.rotation.y += dt * 1.05 * speedMultiplier;
      }
      if (moonRef.current) {
        moonRef.current.rotation.y += dt * 0.25 * speedMultiplier;
      }
    }

    if (orbitGroupRef.current) {
      const x = Math.cos(angleRef.current) * data.distance;
      const z = Math.sin(angleRef.current) * data.distance;
      orbitGroupRef.current.position.set(x, 0, z);

      orbitGroupRef.current.getWorldPosition(worldVec);
      if (planetPositionsRef.current) {
        if (!planetPositionsRef.current[data.id]) {
          planetPositionsRef.current[data.id] = new THREE.Vector3();
        }
        planetPositionsRef.current[data.id].copy(worldVec);
      }
    }
  });

  const handleSelect = (e) => {
    e.stopPropagation();
    onSelect(data.id);
  };

  const handlePointerOver = (e) => {
    e.stopPropagation();
    setHovered(true);
    onHoverChange?.(data.id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    onHoverChange?.(null);
    document.body.style.cursor = 'auto';
  };

  // Enlarged click target for smaller rocky worlds so selection is effortless
  const hitRadius = Math.max(data.radius * 1.25, 0.95);

  return (
    <group rotation={[data.inclination || 0, 0, 0]}>
      <group
        ref={orbitGroupRef}
        position={[
          Math.cos(data.initialAngle) * data.distance,
          0,
          Math.sin(data.initialAngle) * data.distance,
        ]}
      >
        {/* Invisible larger hit-sphere for easy clicking on desktop & mobile */}
        <mesh
          onClick={handleSelect}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          <sphereGeometry args={[hitRadius, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Axial tilt container */}
        <group rotation={[0, 0, tiltRadians]} scale={hovered && !isSelected ? 1.07 : isSelected ? 1.04 : 1}>
          {/* Planet Sphere */}
          <mesh
            ref={planetRef}
            onClick={handleSelect}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
          >
            <sphereGeometry args={[data.radius, 48, 48]} />
            <meshStandardMaterial
              map={textures.map}
              bumpMap={textures.bumpMap || null}
              bumpScale={textures.bumpMap ? 0.04 : 0}
              roughness={data.id === 'earth' ? 0.68 : data.id === 'mercury' || data.id === 'mars' ? 0.92 : 0.78}
              metalness={0.04}
            />
          </mesh>

          {/* Earth rotating cloud layer */}
          {data.hasClouds && textures.cloudMap && (
            <mesh ref={cloudsRef} scale={1.018} raycast={() => null}>
              <sphereGeometry args={[data.radius, 40, 40]} />
              <meshStandardMaterial
                map={textures.cloudMap}
                transparent
                opacity={0.78}
                depthWrite={false}
                roughness={0.95}
              />
            </mesh>
          )}

          {/* Atmospheric Fresnel Glow */}
          {atmosphereMaterial && (
            <mesh scale={data.atmosphere.scale} material={atmosphereMaterial} raycast={() => null}>
              <sphereGeometry args={[data.radius, 36, 36]} />
            </mesh>
          )}

          {/* Planetary Rings (Saturn & Uranus) */}
          {ringGeometry && ringTexture && (
            <mesh
              geometry={ringGeometry}
              onClick={handleSelect}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
            >
              <meshStandardMaterial
                map={ringTexture}
                transparent
                opacity={data.rings.type === 'saturn' ? 0.92 : 0.62}
                side={THREE.DoubleSide}
                roughness={0.78}
                metalness={0.05}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>

        {/* Earth's Orbiting Moon */}
        {data.hasMoon && moonTextures && (
          <group ref={moonPivotRef} rotation={[0.08, 0, 0]}>
            <mesh ref={moonRef} position={[data.radius + 0.85, 0, 0]} raycast={() => null}>
              <sphereGeometry args={[0.17, 24, 24]} />
              <meshStandardMaterial map={moonTextures.map} roughness={0.95} metalness={0.02} />
            </mesh>
          </group>
        )}

        {/* Hover / Selection glowing orbital reticle */}
        {(isSelected || hovered) && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
            <ringGeometry
              args={[
                (data.rings ? data.rings.outerRadius : data.radius) + 0.25,
                (data.rings ? data.rings.outerRadius : data.radius) + 0.33,
                64,
              ]}
            />
            <meshBasicMaterial
              color={isSelected ? '#67e8f9' : '#c084fc'}
              transparent
              opacity={isSelected ? 0.88 : 0.52}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
