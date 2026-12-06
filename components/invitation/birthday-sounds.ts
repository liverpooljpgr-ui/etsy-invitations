/** The small sounds of the Birthday Maltipoo invitation, made in the browser: a tap on a phone screen, typing, a text message sent and received. */
let ctx: AudioContext | null = null;

/** the audio context, made on the first tap (a browser allows sound only after one) */
function ac(): AudioContext | null {
  if (typeof window !== "undefined" && (window as Window & { __piSoundOff?: boolean }).__piSoundOff) return null; // the preview's sound switch is off
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(c: AudioContext, at: number, freq: number, len: number, vol: number, type: OscillatorType = "sine", toFreq?: number) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, at + len);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(c.destination);
  o.start(at); o.stop(at + len + 0.03);
}

/** a finger on the glass */
export function tapSound() {
  const c = ac(); if (!c) return;
  const t = c.currentTime + 0.005;
  tone(c, t, 220, 0.07, 0.22, "sine", 90);
  tone(c, t, 1500, 0.025, 0.07, "triangle");
}

/** a key of the phone's keyboard */
export function typeSound() {
  const c = ac(); if (!c) return;
  const t = c.currentTime + 0.005;
  tone(c, t, 1900 + Math.random() * 300, 0.03, 0.09, "triangle");
  tone(c, t, 480, 0.04, 0.06, "sine", 300);
}

/** a message flies off: a quick rising swoosh */
export function sentSound() {
  const c = ac(); if (!c) return;
  const t = c.currentTime + 0.01;
  tone(c, t, 520, 0.22, 0.16, "sine", 1500);
  tone(c, t + 0.05, 780, 0.18, 0.07, "triangle", 2000);
}

/** a message arrives: two bright notes */
export function receivedSound() {
  const c = ac(); if (!c) return;
  const t = c.currentTime + 0.01;
  tone(c, t, 1318, 0.28, 0.14, "sine");
  tone(c, t, 2637, 0.2, 0.04, "sine");
  tone(c, t + 0.13, 1760, 0.4, 0.14, "sine");
  tone(c, t + 0.13, 3520, 0.25, 0.04, "sine");
}

/** someone texts: a few keys, then the message goes or comes. Returns a function that stops the chatter. */
export function chatter(): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  let n = 0;
  const round = () => {
    if (stopped) return;
    const keys = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < keys; i++) setTimeout(() => { if (!stopped) typeSound(); }, i * (110 + Math.random() * 80));
    setTimeout(() => { if (!stopped) (n++ % 2 ? receivedSound : sentSound)(); }, keys * 170 + 120);
    timer = setTimeout(round, 3200 + Math.random() * 2600);
  };
  timer = setTimeout(round, 900);
  return () => { stopped = true; clearTimeout(timer); };
}

/** a holiday cracker: the snap, the bang, then the paper streamers and the little charms falling */
export function crackerSound() {
  const c = ac(); if (!c) return;
  const t = c.currentTime + 0.01;
  const noise = (len: number) => {
    const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * len)), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; return s;
  };
  const burst = (at: number, len: number, type: BiquadFilterType, freq: number, q: number, vol: number, attack = 0.002) => {
    const s = noise(len), f = c.createBiquadFilter(), g = c.createGain();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(c.destination); s.start(at); s.stop(at + len + 0.02);
  };
  // the snap of the cardboard, then the bang
  burst(t, 0.035, "highpass", 3500, 0.7, 0.9);
  burst(t + 0.012, 0.16, "bandpass", 1500, 0.6, 1.0, 0.003);
  burst(t + 0.012, 0.22, "lowpass", 600, 0.5, 0.8, 0.003);
  tone(c, t + 0.012, 170, 0.14, 0.55, "sine", 48);
  // the streamers and the paper hat rustle
  for (let i = 0; i < 9; i++) burst(t + 0.12 + i * 0.055 + Math.random() * 0.03, 0.09, "bandpass", 3500 + Math.random() * 3500, 1.2, 0.07 + Math.random() * 0.06, 0.01);
  // the little charms falling
  for (let i = 0; i < 6; i++) tone(c, t + 0.25 + Math.random() * 0.7, 2800 + Math.random() * 2600, 0.12 + Math.random() * 0.1, 0.045, "sine");
}
