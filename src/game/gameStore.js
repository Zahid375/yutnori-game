import { create } from "zustand";
import { throwYut, stepsFor, isBonusResult, applyMove, allFinished } from "./rules";
import { RESULTS, PLAYER_LABELS } from "./constants";
import * as sound from "./sound";

function makePieces(playerId, count) {
  return Array.from({ length: count }, (_, i) => ({
    id: `p${playerId}-${i}`,
    position: "BASE",
    route: null,
    groupId: null,
  }));
}

function initialState(piecesPerPlayer = 4) {
  return {
    started: false,
    piecesPerPlayer,
    currentTurn: 0,
    phase: "THROWING", // THROWING | MOVING | GAME_OVER
    pendingThrows: 1,
    results: [], // queue of {id, key} throw results waiting to be applied
    lastThrow: null,
    selectedResultId: null,
    pieces: {
      0: makePieces(0, piecesPerPlayer),
      1: makePieces(1, piecesPerPlayer),
    },
    winner: null,
    log: [],
    throwAnimId: 0, // bumped each throw so the 3D sticks replay their animation
  };
}

let resultSeq = 0;

export const useGameStore = create((set, get) => ({
  ...initialState(),
  soundEnabled: true, // lives outside initialState() so resetGame/startGame/goHome don't clobber it

  toggleSound() {
    const enabled = !get().soundEnabled;
    sound.setMuted(!enabled);
    set({ soundEnabled: enabled });
  },

  startGame(piecesPerPlayer = 4) {
    set(initialState(piecesPerPlayer));
    set({ started: true });
  },

  resetGame() {
    set({ ...initialState(get().piecesPerPlayer), started: true });
  },

  goHome() {
    set({ ...initialState(get().piecesPerPlayer), started: false });
  },

  throwSticks() {
    const s = get();
    if (s.phase !== "THROWING" || s.pendingThrows <= 0) return;

    const key = throwYut();
    sound.playThrow();
    const entry = { id: `r${resultSeq++}`, key };
    const pendingThrows = s.pendingThrows - 1 + (isBonusResult(key) ? 1 : 0);
    const bonusNote = isBonusResult(key) ? " — bonus throw!" : "";
    const results = [...s.results, entry];
    const doneThrowing = pendingThrows === 0;

    set({
      results,
      pendingThrows,
      lastThrow: key,
      throwAnimId: s.throwAnimId + 1,
      log: [
        `${playerLabel(s.currentTurn)} threw ${RESULTS[key].name} (${RESULTS[key].animal})${bonusNote}`,
        ...s.log,
      ].slice(0, 40),
      phase: doneThrowing ? "MOVING" : "THROWING",
      selectedResultId: doneThrowing ? s.selectedResultId ?? results[0].id : null,
    });
  },

  selectResult(resultId) {
    const s = get();
    if (s.phase !== "MOVING") return;
    set({ selectedResultId: resultId });
  },

  // Player picks a piece to receive the currently-selected result.
  movePiece(pieceId) {
    const s = get();
    if (s.phase !== "MOVING" || !s.selectedResultId) return;
    const result = s.results.find((r) => r.id === s.selectedResultId);
    if (!result) return;

    const pieces = {
      0: s.pieces[0].map((p) => ({ ...p })),
      1: s.pieces[1].map((p) => ({ ...p })),
    };

    const { captured } = applyMove(pieces, s.currentTurn, pieceId, stepsFor(result.key));
    sound.playMove();

    const remainingResults = s.results.filter((r) => r.id !== result.id);
    let pendingThrows = s.pendingThrows;
    const log = [...s.log];

    if (captured.length > 0) {
      pendingThrows += 1;
      sound.playCapture();
      log.unshift(`${playerLabel(s.currentTurn)} captured ${captured.length} piece(s) — bonus throw!`);
    }

    const mine = pieces[s.currentTurn];
    if (allFinished(mine)) {
      sound.playWin();
      set({
        pieces,
        results: remainingResults,
        phase: "GAME_OVER",
        winner: s.currentTurn,
        selectedResultId: null,
        log: log.slice(0, 40),
      });
      return;
    }

    // A bonus throw (from a capture, or a leftover Yut/Mo chain) is always
    // taken immediately, even if other results are still waiting to be
    // assigned. Only once there's nothing left to throw *and* nothing left
    // to assign does the turn pass to the other player.
    let phase, currentTurn, finalPendingThrows;
    if (pendingThrows > 0) {
      phase = "THROWING";
      currentTurn = s.currentTurn;
      finalPendingThrows = pendingThrows;
    } else if (remainingResults.length > 0) {
      phase = "MOVING";
      currentTurn = s.currentTurn;
      finalPendingThrows = 0;
    } else {
      phase = "THROWING";
      currentTurn = s.currentTurn === 0 ? 1 : 0;
      finalPendingThrows = 1;
    }

    set({
      pieces,
      results: remainingResults,
      pendingThrows: finalPendingThrows,
      selectedResultId: remainingResults[0]?.id ?? null,
      phase,
      currentTurn,
      log: log.slice(0, 40),
    });
  },
}));

function playerLabel(id) {
  return PLAYER_LABELS[id];
}
