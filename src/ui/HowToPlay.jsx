export default function HowToPlay({ onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h2>How to play Yutnori</h2>
        <ol>
          <li>Throw the 4 yut sticks. How many land flat-side-up decides your move.</li>
          <li>
            <b>Do</b> (1, Pig) · <b>Gae</b> (2, Dog) · <b>Geol</b> (3, Sheep) ·{" "}
            <b>Yut</b> (4, Cow, bonus throw!) · <b>Mo</b> (0, Horse, bonus throw!)
          </li>
          <li>Move one of your pieces forward that many steps around the board.</li>
          <li>Land on an opponent's piece to send it back to base — and earn a bonus throw.</li>
          <li>Land on your own piece to stack them; stacks move (and can be captured) together.</li>
          <li>Stopping exactly on a corner (or the center) opens a diagonal shortcut.</li>
          <li>Get all your pieces all the way around and off the board before your opponent to win.</li>
        </ol>
        <button className="primary-btn" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  );
}
