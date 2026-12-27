import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  DEFAULT_CAMERA_POSITION,
  DEFAULT_CAMERA_TARGET,
  SOLAR_SYSTEM_BODIES,
} from '../../data/solarSystemData';

export default function CameraController({
  selectedId,
  resetToken,
  focusToken,
  planetPositionsRef,
  introComplete,
}) {
  const controlsRef = useRef(null);
  const { camera } = useThree();

  const isTransitioningRef = useRef(false);
  const desiredCamPosRef = useRef(new THREE.Vector3(...DEFAULT_CAMERA_POSITION));
  const desiredTargetRef = useRef(new THREE.Vector3(...DEFAULT_CAMERA_TARGET));
  const lastTrackedPosRef = useRef(new THREE.Vector3());
  const hasLastTrackedRef = useRef(false);
  const tempTargetRef = useRef(new THREE.Vector3());
  const tempDeltaRef = useRef(new THREE.Vector3());
  const introStartedRef = useRef(false);

  const selectedBody = useMemo(
    () => SOLAR_SYSTEM_BODIES.find((b) => b.id === selectedId) || null,
    [selectedId]
  );

  // Start a smooth intro glide when the loading screen clears
  useEffect(() => {
    if (introComplete && !introStartedRef.current) {
      introStartedRef.current = true;
      camera.position.set(0, 52, 94);
      desiredCamPosRef.current.set(...DEFAULT_CAMERA_POSITION);
      desiredTargetRef.current.set(...DEFAULT_CAMERA_TARGET);
      isTransitioningRef.current = true;
    }
  }, [introComplete, camera]);

  // Trigger camera transition when selecting a body or pressing "Focus"
  useEffect(() => {
    if (!selectedBody) {
      hasLastTrackedRef.current = false;
      return;
    }

    const pos = planetPositionsRef.current?.[selectedBody.id];
    const targetVec = pos ? pos.clone() : new THREE.Vector3(
      Math.cos(selectedBody.initialAngle || 0) * (selectedBody.distance || 0),
      0,
      Math.sin(selectedBody.initialAngle || 0) * (selectedBody.distance || 0)
    );

    const dist = selectedBody.cameraDistance || Math.max(selectedBody.radius * 4.5, 4);

    // Choose a flattering diagonal viewing angle lit by the Sun
    let viewDir;
    if (selectedBody.isStar) {
      viewDir = new THREE.Vector3(0.45, 0.35, 0.85).normalize();
    } else {
      const fromSun = targetVec.clone().normalize();
      const tangent = new THREE.Vector3(-fromSun.z, 0, fromSun.x);
      viewDir = fromSun
        .multiplyScalar(-0.35)
        .add(tangent.multiplyScalar(0.85))
        .add(new THREE.Vector3(0, 0.42, 0))
        .normalize();
    }

    desiredTargetRef.current.copy(targetVec);
    desiredCamPosRef.current.copy(targetVec).addScaledVector(viewDir, dist);
    lastTrackedPosRef.current.copy(targetVec);
    hasLastTrackedRef.current = true;
    isTransitioningRef.current = true;
  }, [selectedBody, focusToken, planetPositionsRef]);

  // Trigger smooth camera reset to overview
  useEffect(() => {
    if (resetToken === 0) return;
    desiredTargetRef.current.set(...DEFAULT_CAMERA_TARGET);
    desiredCamPosRef.current.set(...DEFAULT_CAMERA_POSITION);
    hasLastTrackedRef.current = false;
    isTransitioningRef.current = true;
  }, [resetToken]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const dt = Math.min(delta, 0.05);
    const lerpAlpha = 1 - Math.exp(-3.4 * dt);

    // Continuously follow the selected moving planet by applying its frame delta
    if (selectedBody && planetPositionsRef.current?.[selectedBody.id]) {
      const currentPos = planetPositionsRef.current[selectedBody.id];
      tempTargetRef.current.copy(currentPos);

      if (hasLastTrackedRef.current) {
        tempDeltaRef.current.subVectors(tempTargetRef.current, lastTrackedPosRef.current);
        camera.position.add(tempDeltaRef.current);
        controls.target.add(tempDeltaRef.current);
        desiredCamPosRef.current.add(tempDeltaRef.current);
        desiredTargetRef.current.copy(tempTargetRef.current);
      }
      lastTrackedPosRef.current.copy(tempTargetRef.current);
      hasLastTrackedRef.current = true;
    }

    if (isTransitioningRef.current) {
      camera.position.lerp(desiredCamPosRef.current, lerpAlpha);
      controls.target.lerp(desiredTargetRef.current, lerpAlpha);

      const camDist = camera.position.distanceTo(desiredCamPosRef.current);
      const tgtDist = controls.target.distanceTo(desiredTargetRef.current);
      if (camDist < 0.06 && tgtDist < 0.06) {
        isTransitioningRef.current = false;
      }
    }

    controls.update();
  });

  // Cancel auto-fly transition when user starts interacting manually
  const handleUserStart = () => {
    isTransitioningRef.current = false;
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      enablePan
      enableZoom
      enableRotate
      minDistance={1.6}
      maxDistance={135}
      maxPolarAngle={Math.PI * 0.92}
      onStart={handleUserStart}
    />
  );
}
