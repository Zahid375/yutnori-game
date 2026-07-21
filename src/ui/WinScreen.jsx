import { useGameStore } from "../game/gameStore";
import { PLAYER_COLORS, PLAYER_LABELS } from "../game/constants";

export default function WinScreen() {
  const winner = useGameStore((s) => s.winner);
  const resetGame = useGameStore((s) => s.resetGame);
  const goHome = useGameStore((s) => s.goHome);

  return (
    <div className="modal-backdrop">
      <div className="modal-card win-card">
        <div className="win-swatch" style={{ background: PLAYER_COLORS[winner] }} />
        <h2>{PLAYER_LABELS[winner]} wins!</h2>
        <p>All pieces made it around the board.</p>
        <div className="win-actions">
          <button className="primary-btn" onClick={resetGame}>
            Play again
          </button>
          <button className="link-btn" onClick={goHome}>
            Home
          </button>
        </div>
      </div>
    </div>
  );
}
