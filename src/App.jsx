import { useState } from "react";
import Scene from "./three/Scene";
import Hud from "./ui/Hud";
import Home from "./ui/Home";
import HowToPlay from "./ui/HowToPlay";
import WinScreen from "./ui/WinScreen";
import { useGameStore } from "./game/gameStore";
import "./App.css";

export default function App() {
  const started = useGameStore((s) => s.started);
  const phase = useGameStore((s) => s.phase);
  const [showHowTo, setShowHowTo] = useState(false);

  if (!started) {
    return (
      <>
        <Home onShowHowTo={() => setShowHowTo(true)} />
        {showHowTo && <HowToPlay onClose={() => setShowHowTo(false)} />}
      </>
    );
  }

  return (
    <div className="game-screen">
      <Scene />
      <Hud onShowHowTo={() => setShowHowTo(true)} />
      {showHowTo && <HowToPlay onClose={() => setShowHowTo(false)} />}
      {phase === "GAME_OVER" && <WinScreen />}
    </div>
  );
}
