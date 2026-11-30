"use client";

/** Telephony sounds synthesised with Web Audio: DTMF keypad tones, ringback and an incoming-call ring. */
const DTMF: Record<string, [number, number]> = {
  "1": [697, 1209], "2": [697, 1336], "3": [697, 1477],
  "4": [770, 1209], "5": [770, 1336], "6": [770, 1477],
  "7": [852, 1209], "8": [852, 1336], "9": [852, 1477],
  "*": [941, 1209], "0": [941, 1336], "#": [941, 1477],
};

let ctx: AudioContext | null = null;
function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freqs: number[], durationMs: number, gainValue = 0.08, startAt = 0) {
  const ac = audio();
  if (!ac) return;
  const gain = ac.createGain();
  const t0 = ac.currentTime + startAt;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(gainValue, t0 + 0.01);
  gain.gain.setValueAtTime(gainValue, t0 + durationMs / 1000 - 0.02);
  gain.gain.linearRampToValueAtTime(0, t0 + durationMs / 1000);
  gain.connect(ac.destination);
  for (const f of freqs) {
    const osc = ac.createOscillator();
    osc.frequency.value = f;
    osc.connect(gain);
    osc.start(t0);
    osc.stop(t0 + durationMs / 1000);
  }
}

export function playDtmf(key: string) {
  const pair = DTMF[key];
  if (pair) tone(pair, 140);
}

/** Repeating pattern; returns a stop function. */
function loop(play: () => void, everyMs: number) {
  play();
  const id = setInterval(play, everyMs);
  return () => clearInterval(id);
}

/** North-American ringback heard while an outbound call connects. */
export const startRingback = () => loop(() => tone([440, 480], 2000, 0.05), 6000);

/** Incoming-call ring: two short bursts every 3 seconds. */
export const startIncomingRing = () =>
  loop(() => {
    tone([480, 620], 400, 0.06);
    tone([480, 620], 400, 0.06, 0.55);
  }, 3000);

export const playHangup = () => tone([480, 620], 250, 0.05);
