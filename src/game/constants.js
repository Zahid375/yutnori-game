export const RESULTS = {
  DO: { key: "DO", name: "Do", korean: "도", animal: "Pig", steps: 1, bonus: false },
  GAE: { key: "GAE", name: "Gae", korean: "개", animal: "Dog", steps: 2, bonus: false },
  GEOL: { key: "GEOL", name: "Geol", korean: "걸", animal: "Sheep", steps: 3, bonus: false },
  YUT: { key: "YUT", name: "Yut", korean: "윷", animal: "Cow", steps: 4, bonus: true },
  MO: { key: "MO", name: "Mo", korean: "모", animal: "Horse", steps: 5, bonus: true },
};

export const PLAYER_COLORS = ["#e0483e", "#2f6fed"];
export const PLAYER_LABELS = ["Red Team", "Blue Team"];
export const PLAYER_SHAPES = ["circle", "square"];

// World-space (x, y, z) position for every logical node, laid out as a
// square with the two diagonals crossing at the center. Purely cosmetic —
// game rules never read from this table.
const S = 4.5; // half board size
const STEP = S / 5;

export const NODE_TO_WORLD = {
  // bottom edge, right -> left is 0..? Let's follow schematic orientation:
  // corners: 0 bottom-right, 5 top-right, 10 top-left, 15 bottom-left
  0: [S, 0, S],
  1: [S, 0, S - STEP],
  2: [S, 0, S - 2 * STEP],
  3: [S, 0, S - 3 * STEP],
  4: [S, 0, S - 4 * STEP],
  5: [S, 0, -S],
  6: [S - STEP, 0, -S],
  7: [S - 2 * STEP, 0, -S],
  8: [S - 3 * STEP, 0, -S],
  9: [S - 4 * STEP, 0, -S],
  10: [-S, 0, -S],
  11: [-S, 0, -S + STEP],
  12: [-S, 0, -S + 2 * STEP],
  13: [-S, 0, -S + 3 * STEP],
  14: [-S, 0, -S + 4 * STEP],
  15: [-S, 0, S],
  16: [-S + STEP, 0, S],
  17: [-S + 2 * STEP, 0, S],
  18: [-S + 3 * STEP, 0, S],
  19: [-S + 4 * STEP, 0, S],
  // Diagonal A: 5 (top-right) -> center
  20: [S - STEP * 1.5, 0, -S + STEP * 1.5],
  21: [S - STEP * 3, 0, -S + STEP * 3],
  22: [0, 0, 0], // center
  23: [-S + STEP * 3, 0, S - STEP * 3],
  24: [-S + STEP * 1.5, 0, S - STEP * 1.5],
  // Diagonal B: 10 (top-left) -> center -> exit
  25: [-S + STEP * 1.5, 0, -S + STEP * 1.5],
  26: [-S + STEP * 3, 0, -S + STEP * 3],
  27: [S - STEP * 3, 0, S - STEP * 3],
  28: [S - STEP * 1.5, 0, S - STEP * 1.5],
};

// Base (off-board) slots for each player, per piece index.
export function baseWorldPosition(playerId, pieceIndex) {
  const x = playerId === 0 ? S + 2.2 : -(S + 2.2);
  const z = -S + 1.5 + pieceIndex * 1.5;
  return [x, 0, z];
}

export const FINISH_WORLD_POSITION = [0, 1.5, S + 2.2];

// Traditional cream-board / dark-wood look.
export const BOARD_THEME = {
  fill: "#e9dcbc",
  frame: "#3c2a18",
  line: "#5a4128",
  node: "#3c2a18",
  cornerRing: "#d4af37",
};

// Node chains used purely to draw the board's connector lines — the classic
// square outline plus the full corner-to-corner X through the center. Node 0
// is appended to Diagonal B's chain only for this decorative line (it isn't
// part of that route logically; the route itself exits at 28).
export const OUTER_CHAIN = Array.from({ length: 21 }, (_, i) => i % 20); // closed loop, 0..19..0
export const DIAGONAL_A_CHAIN = [5, 20, 21, 22, 23, 24, 15];
export const DIAGONAL_B_CHAIN = [10, 25, 26, 22, 27, 28, 0];

export const CORNER_NODES = [0, 5, 10, 15, 22];
