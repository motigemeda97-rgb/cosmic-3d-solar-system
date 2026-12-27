import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export default function OrbitPath({ radius, color, inclination = 0, isSelected = false, isHovered = false }) {
  const geometry = useMemo(() => {
    const segments = 180;
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [radius]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const opacity = isSelected ? 0.85 : isHovered ? 0.58 : 0.22;
  const lineColor = isSelected ? '#67e8f9' : isHovered ? '#a5b4fc' : color;

  return (
    <group rotation={[inclination, 0, 0]}>
      <lineLoop geometry={geometry}>
        <lineBasicMaterial
          color={lineColor}
          transparent
          opacity={opacity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineLoop>
    </group>
  );
}
