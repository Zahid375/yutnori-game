// Small self-contained sound effects synthesized with the Web Audio API —
// no external audio files to fetch or license. The AudioContext is created
// lazily on first use (browsers block autoplay before a user gesture, and
// every call site here is already inside a click handler).
let ctx = null;
let muted = false;

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

function tone({ freq, duration, type = "sine", start = 0, gain = 0.2, freqEnd }) {
  if (muted) return;
  const c = getCtx();
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + start);
  if (freqEnd) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, c.currentTime + start + duration);
  }
  amp.gain.setValueAtTime(gain, c.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.001, c.currentTime + start + duration);
  osc.connect(amp).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + duration + 0.05);
}

function noiseBurst({ duration, start = 0, gain = 0.15 }) {
  if (muted) return;
  const c = getCtx();
  const frameCount = c.sampleRate * duration;
  const buffer = c.createBuffer(1, frameCount, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frameCount);
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  const amp = c.createGain();
  amp.gain.setValueAtTime(gain, c.currentTime + start);
  src.connect(amp).connect(c.destination);
  src.start(c.currentTime + start);
}

// Sticks clattering as they tumble and settle.
export function playThrow() {
  noiseBurst({ duration: 0.35, gain: 0.18 });
  tone({ freq: 300, freqEnd: 180, duration: 0.15, type: "triangle", start: 0.3, gain: 0.12 });
}

// A piece hopping to its destination.
export function playMove() {
  tone({ freq: 520, freqEnd: 720, duration: 0.12, type: "sine", gain: 0.15 });
}

// Landing on an opponent's piece.
export function playCapture() {
  tone({ freq: 420, freqEnd: 180, duration: 0.18, type: "sawtooth", gain: 0.18 });
  tone({ freq: 260, freqEnd: 100, duration: 0.22, start: 0.1, type: "sawtooth", gain: 0.16 });
}

// A player wins the game.
export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    tone({ freq, duration: 0.28, start: i * 0.11, type: "triangle", gain: 0.18 });
  });
}
