import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";

const FLATS_FOR_RESULT = { MO: 0, DO: 1, GAE: 2, GEOL: 3, YUT: 4 };

// Sticks lie along the X axis, spaced out along Z. Each stick's own group
// rotates about X (its long axis) to flip between flat-up and round-up —
// that's the axis a real yut stick rotates around when it settles.
const SLOT_OFFSETS = [-0.75, -0.25, 0.25, 0.75];
const LENGTH = 1.2;
const WIDTH = 0.3;
const SLAB = 0.06; // thickness of each half (flat slab + round slab)

export default function YutSticks({ result, throwAnimId }) {
  const groupRefs = [useRef(), useRef(), useRef(), useRef()];
  const startTime = useRef(0);
  const animating = useRef(false);
  const flats = result ? FLATS_FOR_RESULT[result] : null;

  useEffect(() => {
    if (throwAnimId > 0) {
      startTime.current = performance.now();
      animating.current = true;
    }
  }, [throwAnimId]);

  useFrame(() => {
    const t = animating.current ? (performance.now() - startTime.current) / 1000 : 999;
    const duration = 1.1;
    const progress = Math.min(1, t / duration);

    groupRefs.forEach((ref, i) => {
      if (!ref.current) return;
      const flatUp = flats !== null && i < flats; // deterministic settle target

      if (progress >= 1) {
        animating.current = false;
        ref.current.rotation.x = flatUp ? 0 : Math.PI;
        ref.current.position.y = 0.16;
        return;
      }

      const spins = 3.5 + i * 0.4;
      const eased = 1 - Math.pow(1 - progress, 3);
      const targetX = flatUp ? 0 : Math.PI;
      const spinAmount = spins * Math.PI * 2 * (1 - eased);
      ref.current.rotation.x = targetX + spinAmount;
      ref.current.rotation.z = Math.sin(progress * Math.PI * 2) * 0.25;
      ref.current.position.y = 0.16 + Math.sin(progress * Math.PI) * 2.2;
    });
  });

  return (
    <group position={[0, 0, 2.5]}>
      {SLOT_OFFSETS.map((z, i) => (
        <group key={i} ref={groupRefs[i]} position={[0, 0.16, z]}>
          {/* pale flat face (the cut side), on top when flat-up */}
          <mesh position={[0, SLAB / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[LENGTH, SLAB, WIDTH]} />
            <meshStandardMaterial color="#ecdcb8" />
          </mesh>
          <Text
            position={[LENGTH * 0.22, SLAB + 0.002, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.16}
            color="#4a3524"
            anchorX="center"
            anchorY="middle"
          >
            ×
          </Text>
          <Text
            position={[-LENGTH * 0.22, SLAB + 0.002, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.16}
            color="#4a3524"
            anchorX="center"
            anchorY="middle"
          >
            ×
          </Text>

          {/* dark rounded back, on top when round-up */}
          <mesh position={[0, -SLAB / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[LENGTH, SLAB, WIDTH]} />
            <meshStandardMaterial color="#6b4326" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
