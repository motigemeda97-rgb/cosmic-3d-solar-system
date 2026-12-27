import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SOLAR_SYSTEM_BODIES } from '../../data/solarSystemData';

/**
 * Projects 3D celestial body world positions onto screen coordinates each frame
 * and delegates DOM transform updates to the parent callback — zero extra React
 * roots (avoids React 19 + Drei <Html> unmount errors) and zero React re-renders.
 */
export default function LabelProjector({ planetPositionsRef, onUpdateLabel, showLabels }) {
  const { camera, size } = useThree();
  const projected = useMemo(() => new THREE.Vector3(), []);
  const offsets = useMemo(() => {
    const map = {};
    SOLAR_SYSTEM_BODIES.forEach((body) => {
      if (body.isStar) {
        map[body.id] = body.radius + 1.25;
      } else {
        map[body.id] = body.rings ? body.radius + 1.35 : body.radius + 0.95;
      }
    });
    return map;
  }, []);

  useFrame(() => {
    if (!showLabels || !onUpdateLabel) return;

    const halfW = size.width * 0.5;
    const halfH = size.height * 0.5;

    for (let i = 0; i < SOLAR_SYSTEM_BODIES.length; i++) {
      const body = SOLAR_SYSTEM_BODIES[i];
      const worldPos = planetPositionsRef.current?.[body.id];

      if (!worldPos) {
        onUpdateLabel(body.id, 0, 0, false);
        continue;
      }

      projected.set(worldPos.x, worldPos.y + offsets[body.id], worldPos.z);
      projected.project(camera);

      const isBehind = projected.z < -1 || projected.z > 1;
      const isOffscreen =
        projected.x < -1.15 || projected.x > 1.15 || projected.y < -1.15 || projected.y > 1.15;

      if (isBehind || isOffscreen) {
        onUpdateLabel(body.id, 0, 0, false);
        continue;
      }

      const x = projected.x * halfW + halfW;
      const y = -projected.y * halfH + halfH;
      onUpdateLabel(body.id, x, y, true);
    }
  });

  return null;
}
