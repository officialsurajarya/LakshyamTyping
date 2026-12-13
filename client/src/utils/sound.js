let audioCtx = null;

const getCtx = () => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

const playTone = (freq, duration = 0.05, type = 'sine', volume = 0.06) => {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Audio unavailable in headless environments
  }
};

export const soundFX = {
  keyHit: (enabled = true) => enabled && playTone(520, 0.035, 'triangle', 0.04),
  keyError: (enabled = true) => enabled && playTone(180, 0.09, 'sawtooth', 0.06),
  wordPop: (enabled = true) => {
    if (!enabled) return;
    playTone(660, 0.06, 'sine', 0.06);
    setTimeout(() => playTone(880, 0.08, 'sine', 0.05), 50);
  },
  complete: (enabled = true) => {
    if (!enabled) return;
    [523, 659, 784, 1046].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.14, 'triangle', 0.07), i * 90);
    });
  },
};
