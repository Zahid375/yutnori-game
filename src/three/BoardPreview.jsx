import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import Board from "./Board";
import Piece from "./Piece";
import YutSticks from "./YutSticks";

// Non-interactive decorative scene for the home screen — same board, same
// pieces, just posed at rest with no game state behind it.
export default function BoardPreview() {
  return (
    <Canvas shadows camera={{ position: [0, 11.5, 9.5], fov: 40 }}>
      <color attach="background" args={["#0e1f18"]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[6, 12, 6]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
      <Suspense fallback={null}>
        <Board highlightedNodes={new Set()} />
        <Piece piece={{ position: 15, route: "OUTER" }} playerId={0} pieceIndex={0} />
        <Piece piece={{ position: 8, route: "OUTER" }} playerId={1} pieceIndex={0} />
        <YutSticks result="GAE" throwAnimId={0} />
      </Suspense>
    </Canvas>
  );
}
