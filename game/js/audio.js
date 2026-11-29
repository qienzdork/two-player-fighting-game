// Synthesised sound effects for Ember Clash — WebAudio oscillators only, no audio files.
export function createSoundBank() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }
  function noiseBurst(dur, vol) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    src.connect(gain).connect(ac.destination);
    src.start();
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    swing() { tone(320, 0.08, 'triangle', 0.10, 180); },
    hitSmall() { tone(190, 0.10, 'square', 0.16, 90); noiseBurst(0.06, 0.10); },
    hitBig() { tone(120, 0.22, 'sawtooth', 0.22, 45); noiseBurst(0.14, 0.20); },
    hitBurst() { tone(520, 0.18, 'sawtooth', 0.16, 1300); noiseBurst(0.12, 0.14); },
    block() { tone(880, 0.07, 'triangle', 0.12, 660); },
    jump() { tone(260, 0.12, 'sine', 0.10, 520); },
    ko() { tone(90, 0.7, 'sawtooth', 0.24, 30); noiseBurst(0.4, 0.22); },
    round() { tone(523, 0.12, 'square', 0.12); setTimeout(() => tone(784, 0.22, 'square', 0.12), 130); },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'square', 0.12), i * 140));
    },
  };
}
