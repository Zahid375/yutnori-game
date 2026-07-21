import { useState } from "react";
import { useGameStore } from "../game/gameStore";
import BoardPreview from "../three/BoardPreview";
import { IconPeople, IconGlobe, IconRobot, IconBook, IconArrowRight } from "./icons";

export default function Home({ onShowHowTo }) {
  const [pieceCount, setPieceCount] = useState(4);
  const startGame = useGameStore((s) => s.startGame);

  return (
    <div className="home-layout">
      <div className="home-sidebar">
        <div className="home-logo">
          <span className="home-logo-mark">×</span>
          <h1>Yutnori</h1>
        </div>

        <div className="menu-list">
          <div className="menu-item">
            <div className="menu-icon">
              <IconPeople />
            </div>
            <div className="menu-text">
              <div className="menu-title">Local Match</div>
              <div className="menu-subtitle">Two players take turns on one device.</div>
              <div className="segmented small">
                {[2, 3, 4].map((n) => (
                  <button key={n} className={n === pieceCount ? "active" : ""} onClick={() => setPieceCount(n)}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <button className="menu-action" onClick={() => startGame(pieceCount)}>
              Play <IconArrowRight />
            </button>
          </div>

          <div className="menu-item disabled">
            <div className="menu-icon">
              <IconGlobe />
            </div>
            <div className="menu-text">
              <div className="menu-title">Online Match</div>
              <div className="menu-subtitle">Invite a friend or face other players.</div>
            </div>
            <span className="badge-soon">Coming soon</span>
          </div>

          <div className="menu-item disabled">
            <div className="menu-icon">
              <IconRobot />
            </div>
            <div className="menu-text">
              <div className="menu-title">AI Match</div>
              <div className="menu-subtitle">Play solo against the computer.</div>
            </div>
            <span className="badge-soon">Coming soon</span>
          </div>
        </div>

        <button className="howto-link" onClick={onShowHowTo}>
          <IconBook /> How to Play
        </button>
      </div>

      <div className="home-preview">
        <BoardPreview />
      </div>
    </div>
  );
}
