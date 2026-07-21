import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NODE_TO_WORLD, baseWorldPosition, FINISH_WORLD_POSITION, PLAYER_COLORS } from "../game/constants";

function worldFor(piece, playerId, pieceIndex, stackOffset) {
  let base;
  if (piece.position === "BASE") base = baseWorldPosition(playerId, pieceIndex);
  else if (piece.position === "FINISHED") base = FINISH_WORLD_POSITION;
  else base = NODE_TO_WORLD[piece.position];
  return [base[0], base[1] + 0.1 + stackOffset * 0.22, base[2]];
}

export default function Piece({ piece, playerId, pieceIndex, stackOffset = 0, selectable, highlighted, onClick }) {
  const ref = useRef();
  const target = useMemo(
    () => new THREE.Vector3(...worldFor(piece, playerId, pieceIndex, stackOffset)),
    [piece.position, playerId, pieceIndex, stackOffset]
  );
  const color = PLAYER_COLORS[playerId];

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.lerp(target, Math.min(1, delta * 6));
  });

  return (
    <group
      ref={ref}
      onClick={(e) => {
        if (!selectable) return;
        e.stopPropagation();
        onClick?.();
      }}
      onPointerOver={(e) => {
        if (selectable) {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }
      }}
      onPointerOut={() => (document.body.style.cursor = "auto")}
    >
      {/* flat disc token, like a checker piece */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.2, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* player 2 gets a raised center bump so the two teams are also
          distinguishable by shape, not just color (colorblind-friendly) */}
      {playerId === 1 && (
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.08, 24]} />
          <meshStandardMaterial color={color} />
        </mesh>
      )}
      {highlighted && (
        <mesh position={[0, 0.5, 0]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#7CFC00" emissive="#7CFC00" emissiveIntensity={1.5} />
        </mesh>
      )}
    </group>
  );
}
