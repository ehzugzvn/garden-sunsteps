let audioContext = null;

function ensureAudio() {
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function tone(freq, start, duration, type = "sine", gainValue = 0.055) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(gainValue, ctx.currentTime + start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration + 0.03);
}

export function playSound(kind) {
  if (kind === "plant") {
    tone(392, 0, 0.12, "triangle");
    tone(587, 0.07, 0.14, "triangle");
  } else if (kind === "water") {
    tone(880, 0, 0.1, "sine", 0.035);
    tone(659, 0.08, 0.13, "sine", 0.035);
    tone(988, 0.16, 0.1, "sine", 0.028);
  } else if (kind === "harvest") {
    tone(523, 0, 0.12, "triangle");
    tone(784, 0.08, 0.14, "triangle");
    tone(1047, 0.16, 0.18, "triangle");
  } else if (kind === "buy") {
    tone(988, 0, 0.09, "square", 0.025);
    tone(1319, 0.07, 0.12, "square", 0.022);
  } else if (kind === "day") {
    tone(330, 0, 0.16, "sine");
    tone(440, 0.12, 0.16, "sine");
    tone(660, 0.24, 0.22, "sine");
  } else if (kind === "mirror" || kind === "shade") {
    tone(740, 0, 0.1, "triangle", 0.04);
    tone(554, 0.07, 0.12, "triangle", 0.035);
  } else if (kind === "error") {
    tone(196, 0, 0.14, "sawtooth", 0.025);
  }
}
