// Sunny Patch — tiny sounds, made with WebAudio, no audio files.
// Every effect is a short oscillator blip so the game stays fully
// offline. Sounds only start after the player's first click, because
// browsers block audio before a gesture.

let audioCtx = null;

function ctx() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  } catch {
    return null;
  }
  return audioCtx;
}

export function unlockAudio() {
  const c = ctx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

function blip(freqA, freqB, duration, type = 'sine', volume = 0.12) {
  const c = ctx();
  if (!c) return;
  try {
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqB), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

export const sfx = {
  plant() { blip(320, 520, 0.12, 'triangle', 0.1); },
  water() { blip(900, 300, 0.18, 'sine', 0.08); },
  harvest() { blip(520, 880, 0.14, 'triangle', 0.12); blip(780, 1180, 0.12, 'sine', 0.08); },
  coin() { blip(880, 1320, 0.16, 'square', 0.06); },
  buy() { blip(660, 660, 0.08, 'square', 0.06); },
  error() { blip(220, 140, 0.16, 'sawtooth', 0.05); },
  squash() { blip(500, 120, 0.1, 'square', 0.09); },
  day() { blip(440, 660, 0.2, 'triangle', 0.09); },
  season() { blip(523, 784, 0.25, 'triangle', 0.1); blip(784, 1046, 0.2, 'sine', 0.07); },
};
