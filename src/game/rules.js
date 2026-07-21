import { RESULTS } from "./constants";
import { advance } from "./board";

// Simulate 4 coin flips (flat/round) and map flat-count to a result.
// This keeps the odds authentic (matches the real stick probabilities)
// instead of hard-coding a lookup, so Backdo can be layered on later.
export function throwYut(random = Math.random) {
  let flats = 0;
  for (let i = 0; i < 4; i++) {
    if (random() < 0.5) flats++;
  }
  switch (flats) {
    case 0:
      return RESULTS.MO.key;
    case 1:
      return RESULTS.DO.key;
    case 2:
      return RESULTS.GAE.key;
    case 3:
      return RESULTS.GEOL.key;
    case 4:
    default:
      return RESULTS.YUT.key;
  }
}

export function stepsFor(resultKey) {
  return RESULTS[resultKey].steps;
}

export function isBonusResult(resultKey) {
  return RESULTS[resultKey].bonus;
}

// All pieces that must move together with `piece` (itself included).
export function groupOf(piece, allPieces) {
  if (!piece.groupId) return [piece];
  return allPieces.filter((p) => p.groupId === piece.groupId);
}

// Compute the destination { position, route } for a piece if it were moved
// `steps` right now, without mutating anything. Used both to apply a move
// and to preview legal destinations for highlighting.
export function previewMove(piece, steps) {
  return advance(piece, steps);
}

// Apply a move to `piece` (and its stack-mates) in place on a pieces map,
// then resolve capture/stack at the landing node.
// Returns { captured: [pieceIds], stacked: boolean }
export function applyMove(piecesByPlayer, playerId, pieceId, steps) {
  const mine = piecesByPlayer[playerId];
  const piece = mine.find((p) => p.id === pieceId);
  const movers = groupOf(piece, mine);

  const dest = advance(piece, steps);

  for (const p of movers) {
    p.position = dest.position;
    p.route = dest.route;
  }

  if (dest.position === "FINISHED") {
    return { captured: [], landedOn: null };
  }

  return resolveLanding(piecesByPlayer, playerId, dest.position);
}

// After pieces land on `node`, capture any opponent pieces there, or merge
// with any of the mover's own pieces already sitting there.
function resolveLanding(piecesByPlayer, playerId, node) {
  const captured = [];
  const opponentId = playerId === 0 ? 1 : 0;

  const opponentPieces = piecesByPlayer[opponentId].filter(
    (p) => p.position === node
  );
  if (opponentPieces.length > 0) {
    const groupIds = new Set(opponentPieces.map((p) => p.groupId).filter(Boolean));
    for (const p of piecesByPlayer[opponentId]) {
      const onNode = p.position === node;
      const inCapturedGroup = p.groupId && groupIds.has(p.groupId);
      if (onNode || inCapturedGroup) {
        p.position = "BASE";
        p.route = null;
        p.groupId = null;
        captured.push(p.id);
      }
    }
    return { captured, landedOn: node };
  }

  // No opponents here — check for own pieces to stack with.
  const own = piecesByPlayer[playerId].filter((p) => p.position === node);
  if (own.length > 1) {
    const existingGroup = own.find((p) => p.groupId)?.groupId;
    const groupId = existingGroup || `g-${playerId}-${node}-${Date.now()}`;
    for (const p of own) p.groupId = groupId;
  }

  return { captured, landedOn: node };
}

// Legal destination preview for every non-finished piece of `playerId`,
// used to drive the "glow" highlighting in the 3D scene.
export function legalMovesFor(piecesByPlayer, playerId, steps) {
  return piecesByPlayer[playerId]
    .filter((p) => p.position !== "FINISHED")
    .filter((p, _, arr) => {
      // Only show one representative per stack group (they move together).
      if (!p.groupId) return true;
      const first = arr.find((q) => q.groupId === p.groupId);
      return first.id === p.id;
    })
    .map((p) => ({ pieceId: p.id, destination: previewMove(p, steps) }));
}

export function allFinished(pieces) {
  return pieces.every((p) => p.position === "FINISHED");
}
