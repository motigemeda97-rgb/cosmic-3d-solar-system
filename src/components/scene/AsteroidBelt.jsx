import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createRng(seed) {
  let s = seed % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function AsteroidBelt({ isPaused, speedMultiplier }) {
  const meshRef = useRef(null);
  const count = 820;

  const { matrices, colors } = useMemo(() => {
    const rng = createRng(9123);
    const dummy = new THREE.Object3D();
    const matArray = [];
    const colArray = [];

    for (let i = 0; i < count; i++) {
      const r = 17.8 + rng() * 3.1;
      const angle = rng() * Math.PI * 2;
      const y = (rng() - 0.5) * 0.95;

      dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      dummy.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
      const scale = 0.035 + Math.pow(rng(), 2) * 0.095;
      dummy.scale.set(scale * (0.8 + rng() * 0.6), scale * (0.7 + rng() * 0.5), scale * (0.8 + rng() * 0.6));
      dummy.updateMatrix();
      matArray.push(dummy.matrix.clone());

      const shade = 0.58 + rng() * 0.36;
      colArray.push(new THREE.Color(shade * 1.04, shade * 0.98, shade * 0.92));
    }

    return { matrices: matArray, colors: colArray };
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    matrices.forEach((mat, i) => {
      mesh.setMatrixAt(i, mat);
      mesh.setColorAt(i, colors[i]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [matrices, colors]);

  useFrame((_, delta) => {
    if (!isPaused && meshRef.current) {
      meshRef.current.rotation.y += delta * 0.018 * speedMultiplier;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color="#d4cbc2"
        roughness={0.9}
        metalness={0.08}
      />
    </instancedMesh>
  );
}
