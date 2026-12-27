import { useCallback, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DEFAULT_CAMERA_POSITION,
  PLANETS_ONLY,
  SOLAR_SYSTEM_BODIES,
} from '../../data/solarSystemData';
import Starfield from './Starfield';
import Sun from './Sun';
import Planet from './Planet';
import OrbitPath from './OrbitPath';
import AsteroidBelt from './AsteroidBelt';
import CameraController from './CameraController';
import LabelProjector from './LabelProjector';

const sunData = SOLAR_SYSTEM_BODIES[0];

export default function SolarSystemScene({
  selectedId,
  hoveredId,
  onHoverChange,
  onSelectBody,
  isPaused,
  speedMultiplier,
  showOrbits,
  showLabels,
  onUpdateLabel,
  resetToken,
  focusToken,
  introComplete,
  onSceneReady,
}) {
  const planetPositionsRef = useRef({});

  const handleBackgroundMissed = useCallback(() => {
    // Allow clicking empty space to keep or clear selection without abrupt jumps
  }, []);

  const handleCreated = useCallback(
    ({ gl }) => {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.15;
      onSceneReady?.();
    },
    [onSceneReady]
  );

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{
        position: DEFAULT_CAMERA_POSITION,
        fov: 45,
        near: 0.1,
        far: 450,
      }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      }}
      onCreated={handleCreated}
      onPointerMissed={handleBackgroundMissed}
      className="h-full w-full"
    >
      {/* Deep navy-black cosmic background */}
      <color attach="background" args={['#030612']} />
      <fog attach="fog" args={['#030612', 145, 290]} />

      {/* Balanced ambient + hemisphere light so night sides remain softly legible */}
      <ambientLight color="#7f95c9" intensity={0.44} />
      <hemisphereLight args={['#b8c5ff', '#28235e', 0.34]} />

      {/* Stars and nebula clouds */}
      <Starfield />

      {/* Orbital paths */}
      {showOrbits &&
        PLANETS_ONLY.map((planet) => (
          <OrbitPath
            key={`orbit-${planet.id}`}
            radius={planet.distance}
            color={planet.orbitColor}
            inclination={planet.inclination}
            isSelected={selectedId === planet.id}
            isHovered={hoveredId === planet.id}
          />
        ))}

      {/* Subtle rocky asteroid belt between Mars and Jupiter */}
      <AsteroidBelt isPaused={isPaused} speedMultiplier={speedMultiplier} />

      {/* The Sun */}
      <Sun
        data={sunData}
        isSelected={selectedId === sunData.id}
        onSelect={onSelectBody}
        onHoverChange={onHoverChange}
        isPaused={isPaused}
        speedMultiplier={speedMultiplier}
        planetPositionsRef={planetPositionsRef}
      />

      {/* The 8 Planets */}
      {PLANETS_ONLY.map((planet) => (
        <Planet
          key={planet.id}
          data={planet}
          isSelected={selectedId === planet.id}
          onSelect={onSelectBody}
          onHoverChange={onHoverChange}
          isPaused={isPaused}
          speedMultiplier={speedMultiplier}
          planetPositionsRef={planetPositionsRef}
        />
      ))}

      {/* Zero-root projected planet labels */}
      <LabelProjector
        planetPositionsRef={planetPositionsRef}
        onUpdateLabel={onUpdateLabel}
        showLabels={showLabels}
      />

      {/* Orbit Controls & Smooth Planet Camera Tracking */}
      <CameraController
        selectedId={selectedId}
        resetToken={resetToken}
        focusToken={focusToken}
        planetPositionsRef={planetPositionsRef}
        introComplete={introComplete}
      />
    </Canvas>
  );
}
