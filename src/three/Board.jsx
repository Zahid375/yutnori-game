import {
  NODE_TO_WORLD,
  FINISH_WORLD_POSITION,
  BOARD_THEME,
  OUTER_CHAIN,
  DIAGONAL_A_CHAIN,
  DIAGONAL_B_CHAIN,
  CORNER_NODES,
} from "../game/constants";

const CORNERS = new Set(CORNER_NODES);

export default function Board({ highlightedNodes }) {
  return (
    <group>
      {/* dark wood frame, slightly larger than the cream playing surface */}
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <boxGeometry args={[10.6, 0.14, 10.6]} />
        <meshStandardMaterial color={BOARD_THEME.frame} />
      </mesh>

      {/* cream playing surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color={BOARD_THEME.fill} />
      </mesh>

      <ChainLines chain={OUTER_CHAIN} />
      <ChainLines chain={DIAGONAL_A_CHAIN} />
      <ChainLines chain={DIAGONAL_B_CHAIN} />

      {Object.entries(NODE_TO_WORLD).map(([id, pos]) => {
        const nodeId = Number(id);
        return (
          <NodeMarker
            key={id}
            position={pos}
            highlighted={highlightedNodes?.has(nodeId)}
            corner={CORNERS.has(nodeId)}
          />
        );
      })}

      <FinishMarker />
    </group>
  );
}

function NodeMarker({ position, highlighted, corner }) {
  const radius = corner ? 0.32 : 0.16;
  return (
    <group position={[position[0], 0.005, position[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[radius, 24]} />
        <meshStandardMaterial color={BOARD_THEME.node} />
      </mesh>
      {corner && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
          <ringGeometry args={[radius * 1.05, radius * 1.45, 32]} />
          <meshStandardMaterial color={BOARD_THEME.cornerRing} />
        </mesh>
      )}
      {highlighted && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[radius * 1.6, radius * 2.1, 32]} />
          <meshStandardMaterial
            color="#7CFC00"
            emissive="#7CFC00"
            emissiveIntensity={1.2}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}
    </group>
  );
}

// Draws thin flat strips connecting consecutive nodes in `chain` — used for
// both the outer-loop square and the two corner-to-corner diagonals.
function ChainLines({ chain }) {
  const segments = [];
  for (let i = 0; i < chain.length - 1; i++) {
    const a = NODE_TO_WORLD[chain[i]];
    const b = NODE_TO_WORLD[chain[i + 1]];
    const mx = (a[0] + b[0]) / 2;
    const mz = (a[2] + b[2]) / 2;
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const angle = Math.atan2(b[0] - a[0], b[2] - a[2]);
    segments.push(
      <mesh key={i} position={[mx, 0.002, mz]} rotation={[-Math.PI / 2, 0, -angle]}>
        <planeGeometry args={[0.06, len]} />
        <meshStandardMaterial color={BOARD_THEME.line} />
      </mesh>
    );
  }
  return <group>{segments}</group>;
}

function FinishMarker() {
  return (
    <mesh position={FINISH_WORLD_POSITION} castShadow receiveShadow>
      <boxGeometry args={[1.3, 0.2, 0.7]} />
      <meshStandardMaterial color={BOARD_THEME.cornerRing} />
    </mesh>
  );
}
