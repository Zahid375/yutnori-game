import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useMemo } from "react";
import Board from "./Board";
import Piece from "./Piece";
import YutSticks from "./YutSticks";
import { useGameStore } from "../game/gameStore";
import { legalMovesFor, stepsFor } from "../game/rules";

export default function Scene() {
  const pieces = useGameStore((s) => s.pieces);
  const phase = useGameStore((s) => s.phase);
  const currentTurn = useGameStore((s) => s.currentTurn);
  const selectedResultId = useGameStore((s) => s.selectedResultId);
  const results = useGameStore((s) => s.results);
  const lastThrow = useGameStore((s) => s.lastThrow);
  const throwAnimId = useGameStore((s) => s.throwAnimId);
  const movePiece = useGameStore((s) => s.movePiece);

  const legalMoves = useMemo(() => {
    if (phase !== "MOVING" || !selectedResultId) return [];
    const result = results.find((r) => r.id === selectedResultId);
    if (!result) return [];
    return legalMovesFor(pieces, currentTurn, stepsFor(result.key));
  }, [phase, selectedResultId, results, pieces, currentTurn]);

  const canSelectPiece = phase === "MOVING" && !!selectedResultId;
  const legalPieceIds = new Set(legalMoves.map((m) => m.pieceId));
  const highlightedNodes = new Set(
    legalMoves
      .map((m) => m.destination.position)
      .filter((p) => typeof p === "number")
  );

  const allPieces = [];
  for (const playerId of [0, 1]) {
    pieces[playerId].forEach((piece, pieceIndex) => {
      const stackMates = pieces[playerId].filter(
        (p) => piece.groupId && p.groupId === piece.groupId
      );
      const stackOffset = piece.groupId
        ? stackMates.findIndex((p) => p.id === piece.id)
        : 0;
      const selectable = canSelectPiece && playerId === currentTurn && legalPieceIds.has(piece.id);
      allPieces.push(
        <Piece
          key={piece.id}
          piece={piece}
          playerId={playerId}
          pieceIndex={pieceIndex}
          stackOffset={stackOffset}
          selectable={selectable}
          highlighted={selectable}
          onClick={() => movePiece(piece.id)}
        />
      );
    });
  }

  return (
    <Canvas shadows camera={{ position: [0, 13, 11], fov: 42 }}>
      <color attach="background" args={["#0e1f18"]} />
      <ambientLight intensity={0.65} />
      <directionalLight
        position={[6, 12, 6]}
        intensity={1.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <Suspense fallback={null}>
        <Board highlightedNodes={highlightedNodes} />
        {allPieces}
        <YutSticks result={lastThrow} throwAnimId={throwAnimId} />
      </Suspense>
      <OrbitControls
        enablePan={false}
        minPolarAngle={0.35}
        maxPolarAngle={1.15}
        minDistance={9}
        maxDistance={20}
      />
    </Canvas>
  );
}
