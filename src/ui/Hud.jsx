import { useMemo } from "react";
import { useGameStore } from "../game/gameStore";
import { legalMovesFor, stepsFor } from "../game/rules";
import { RESULTS, PLAYER_COLORS, PLAYER_LABELS } from "../game/constants";
import { IconBook, IconSound, IconSoundOff, IconGrid, IconPlus } from "./icons";

export default function Hud({ onShowHowTo }) {
  const phase = useGameStore((s) => s.phase);
  const currentTurn = useGameStore((s) => s.currentTurn);
  const pendingThrows = useGameStore((s) => s.pendingThrows);
  const results = useGameStore((s) => s.results);
  const selectedResultId = useGameStore((s) => s.selectedResultId);
  const pieces = useGameStore((s) => s.pieces);
  const piecesPerPlayer = useGameStore((s) => s.piecesPerPlayer);
  const log = useGameStore((s) => s.log);
  const throwSticks = useGameStore((s) => s.throwSticks);
  const selectResult = useGameStore((s) => s.selectResult);
  const movePiece = useGameStore((s) => s.movePiece);
  const goHome = useGameStore((s) => s.goHome);
  const resetGame = useGameStore((s) => s.resetGame);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);

  const canThrow = phase === "THROWING" && pendingThrows > 0;
  const selectedResult = results.find((r) => r.id === selectedResultId);

  const legalMoves = useMemo(() => {
    if (phase !== "MOVING" || !selectedResult) return [];
    return legalMovesFor(pieces, currentTurn, stepsFor(selectedResult.key));
  }, [phase, selectedResult, pieces, currentTurn]);
  const legalPieceIds = new Set(legalMoves.map((m) => m.pieceId));

  return (
    <div className="hud">
      <div className="top-bar">
        <div className="top-bar-logo">
          <span className="home-logo-mark small">×</span>
          Yutnori
        </div>

        <div className="team-blocks">
          {[0, 1].map((playerId) => (
            <TeamBlock
              key={playerId}
              playerId={playerId}
              active={currentTurn === playerId}
              total={piecesPerPlayer}
              finished={pieces[playerId].filter((p) => p.position === "FINISHED").length}
            />
          ))}
        </div>

        <div className="top-bar-icons">
          <button className="icon-btn" onClick={onShowHowTo} title="How to play">
            <IconBook />
          </button>
          <button className="icon-btn" onClick={toggleSound} title="Sound">
            {soundEnabled ? <IconSound /> : <IconSoundOff />}
          </button>
          <button className="icon-btn" onClick={goHome} title="Lobby">
            <IconGrid />
          </button>
          <button className="icon-btn" onClick={resetGame} title="New game">
            <IconPlus />
          </button>
        </div>
      </div>

      {log[0] && <div className="status-toast">{log[0]}</div>}

      <div className="bottom-bar">
        {phase === "THROWING" ? (
          <button className="throw-btn" disabled={!canThrow} onClick={throwSticks}>
            Throw yut
            {pendingThrows > 1 ? ` (+${pendingThrows})` : ""}
          </button>
        ) : (
          <>
            <div className="bottom-now">
              <span className="now-label">Now</span>
              {results.length > 1 ? (
                <div className="result-queue">
                  {results.map((r) => (
                    <button
                      key={r.id}
                      className={"result-chip" + (r.id === selectedResultId ? " selected" : "")}
                      onClick={() => selectResult(r.id)}
                    >
                      {RESULTS[r.key].name} · {RESULTS[r.key].steps}
                    </button>
                  ))}
                </div>
              ) : (
                selectedResult && (
                  <span className="now-value">
                    {RESULTS[selectedResult.key].name} · move {RESULTS[selectedResult.key].steps} step
                    {RESULTS[selectedResult.key].steps > 1 ? "s" : ""}
                  </span>
                )
              )}
            </div>

            <div className="piece-actions">
              {pieces[currentTurn].map((piece, i) => (
                <PieceColumn
                  key={piece.id}
                  index={i + 1}
                  piece={piece}
                  enabled={legalPieceIds.has(piece.id)}
                  onMove={() => movePiece(piece.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function TeamBlock({ playerId, active, total, finished }) {
  return (
    <div className={"team-block" + (active ? " active" : "")}>
      <span className="dot" style={{ background: PLAYER_COLORS[playerId] }} />
      {PLAYER_LABELS[playerId]}
      <div className="team-pips">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={"pip" + (i < finished ? " filled" : "")} />
        ))}
      </div>
    </div>
  );
}

function PieceColumn({ index, piece, enabled, onMove }) {
  const label = piece.position === "FINISHED" ? "Finished" : piece.position === "BASE" ? "Enter" : "Move";
  const done = piece.position === "FINISHED";
  return (
    <div className={"piece-col" + (done ? " done" : "")}>
      <div className="piece-col-title">Piece {index}</div>
      <button className="piece-btn" disabled={!enabled || done} onClick={onMove}>
        {label}
      </button>
    </div>
  );
}
