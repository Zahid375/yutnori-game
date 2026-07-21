// Logical board graph for Yutnori.
// All rules operate on this 2D node graph — the 3D scene only *renders* it.
// Node ids: 0-19 outer loop, 20-28 diagonal shortcuts + center (22).
// Piece.position: "BASE" | 0-28 | "FINISHED"
// Piece.route:    "OUTER" | "DIAG_A" | "DIAG_B" | "EXIT" (which path segment it's currently on)

export const OUTER_LENGTH = 20; // nodes 0..19

// Single-step transition: given a piece's current node + route, and whether
// this is the first step of the current throw (i.e. it was already sitting
// there from a previous turn, so a "stop exactly on the corner" applies),
// return the next node + resulting route.
function stepOnce(pos, route, isFirstStepOfMove) {
  // Corner junctions: only branch onto a diagonal if the piece starts this
  // move sitting exactly on the corner (it "stopped" there last time).
  if (pos === 5 && isFirstStepOfMove) return [20, "DIAG_A"];
  if (pos === 10 && isFirstStepOfMove) return [25, "DIAG_B"];

  // Center (22): only relevant once a piece is already on a diagonal.
  if (pos === 22) {
    if (isFirstStepOfMove) {
      // Stopped exactly on the center last time -> always switch to the
      // fast exit diagonal (true whether it arrived via A or B).
      return [27, "EXIT"];
    }
    // Passing over the center mid-move: Diagonal A continues around the
    // back half toward 15; Diagonal B always continues straight to exit.
    if (route === "DIAG_A") return [23, "DIAG_A"];
    return [27, "EXIT"];
  }

  // End-of-path markers.
  if (pos === 19) return ["FINISHED", route];
  if (pos === 28) return ["FINISHED", route];

  // Fixed short runs.
  if (pos === 20) return [21, "DIAG_A"];
  if (pos === 21) return [22, "DIAG_A"];
  if (pos === 23) return [24, "DIAG_A"];
  if (pos === 24) return [15, "OUTER"]; // diagonal A rejoins the outer loop
  if (pos === 25) return [26, "DIAG_B"];
  if (pos === 26) return [22, "DIAG_B"];
  if (pos === 27) return [28, route];

  // Plain outer loop node (0-18, or 19/5/10 handled above already).
  return [pos + 1, "OUTER"];
}

// Walk a piece forward `steps` nodes from its current state.
// Returns { position, route } — does not mutate the input.
export function advance(piece, steps) {
  if (piece.position === "BASE") {
    // Entering the board: step 1 lands on node 0, step 2 on node 1, etc.
    const landing = steps - 1;
    if (landing >= OUTER_LENGTH) {
      // Not reachable with real throw values (max 5), but guard anyway.
      return { position: "FINISHED", route: "OUTER" };
    }
    return { position: landing, route: "OUTER" };
  }

  let pos = piece.position;
  let route = piece.route || "OUTER";

  for (let i = 0; i < steps; i++) {
    if (pos === "FINISHED") break;
    const isFirstStepOfMove = i === 0;
    const [nextPos, nextRoute] = stepOnce(pos, route, isFirstStepOfMove);
    pos = nextPos;
    route = nextRoute;
  }

  return { position: pos, route };
}
