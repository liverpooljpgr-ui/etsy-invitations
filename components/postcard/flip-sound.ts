/** The sound of the card turning, made in the browser: a papery swish while it turns and a soft pat as it settles. */
let ctx: AudioContext | null = null;

/** a stretch of hiss shaped by a filter and a loudness curve: the raw material of both parts */
function noise(c: BaseAudioContext, at: number, len: number, filter: BiquadFilterType, freqs: number[], volume: number[]) {
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate);
  const data = buffer.getChannelData(0);
  // the grain of paper: the hiss crackles a little instead of running smooth
  let grain = 1;
  for (let i = 0; i < data.length; i++) {
    if (i % 180 === 0) grain = 0.45 + Math.random() * 0.55;
    data[i] = (Math.random() * 2 - 1) * grain;
  }
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buffer;
  f.type = filter;
  f.Q.value = 0.8;
  f.frequency.setValueCurveAtTime(new Float32Array(freqs), at, len);
  g.gain.setValueCurveAtTime(new Float32Array(volume), at, len);
  src.connect(f).connect(g).connect(c.destination);
  src.start(at);
}

/** timed to the turn of the card (1.25s, see pc-flip in postcard.css) */
export function drawFlip(c: BaseAudioContext, at: number) {
  noise(c, at, 0.85, "bandpass", [700, 1500, 3200, 2200, 900], [0, 0.18, 0.5, 0.2, 0]);
  noise(c, at + 1.02, 0.14, "lowpass", [1600, 700, 300], [0, 0.55, 0.16, 0.04, 0]);
}

/** call it from the tap itself: a browser allows sound only then */
export function flipSound() {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    drawFlip(ctx, ctx.currentTime + 0.02);
  } catch {
    /* a browser without sound still flips the card */
  }
}
