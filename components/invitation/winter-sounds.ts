/** Christmas Brown Door, the cover: the sound of the winter evening outside the door, made in the browser: a light wind that rises and
 *  falls, and now and then somebody walking by through the snow. Quiet, under everything else. */

/** Starts the evening on `ac`. Returns a function that fades it out over `fade` seconds and stops it. */
export function winterEvening(ac: AudioContext): (fade?: number) => void {
  const out = ac.createGain();
  out.gain.setValueAtTime(0.0001, ac.currentTime);
  out.gain.exponentialRampToValueAtTime(1, ac.currentTime + 1.4);
  out.connect(ac.destination);

  // a few seconds of soft noise, looped: the wind and the snow are both cut from it
  const noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
  const d = noise.getChannelData(0);
  let low = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; low = (low + 0.035 * w) / 1.035; d[i] = low * 3.2 + w * 0.08; }
  const hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const h = hiss.getChannelData(0);
  for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;

  const running: AudioScheduledSourceNode[] = [];
  /** one voice of the wind: noise through a narrow filter whose pitch and strength sway slowly */
  const wind = (freq: number, sway: number, q: number, vol: number, speed: number, from: number) => {
    const src = ac.createBufferSource(), band = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noise; src.loop = true;
    band.type = "bandpass"; band.frequency.value = freq; band.Q.value = q;
    g.gain.value = vol;
    const a = ac.createOscillator(), aDepth = ac.createGain(), b = ac.createOscillator(), bDepth = ac.createGain();
    a.frequency.value = speed; aDepth.gain.value = sway; a.connect(aDepth).connect(band.frequency);
    b.frequency.value = speed * 1.7; bDepth.gain.value = vol * 0.6; b.connect(bDepth).connect(g.gain);
    src.connect(band).connect(g).connect(out);
    src.start(0, from); a.start(); b.start();
    running.push(src, a, b);
  };
  wind(360, 130, 1.1, 0.085, 0.071, 0);
  wind(820, 260, 5, 0.016, 0.113, 1.7); // the thin whistle round the corner

  /** one crunch of a boot in the snow: a handful of tiny cracks over a soft thump */
  const step = (at: number, vol: number, pan: number) => {
    const place = ac.createStereoPanner ? ac.createStereoPanner() : null;
    const bus = ac.createGain();
    if (place) { place.pan.value = pan; bus.connect(place).connect(out); } else bus.connect(out);
    const grain = (t: number, freq: number, q: number, v: number, len: number) => {
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = hiss; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(f).connect(g).connect(bus); src.start(t, Math.random() * 0.7, len + 0.05);
    };
    grain(at, 240, 0.9, vol * 1.3, 0.13); // the heel
    for (let i = 0; i < 11; i++) grain(at + 0.012 + i * 0.015 + Math.random() * 0.012, 1100 + Math.random() * 2300, 1.6, vol * (0.35 + Math.random() * 0.65) * (1 - i / 16), 0.035 + Math.random() * 0.03);
  };
  /** somebody walks by: a few steps that come closer and go away, from one side to the other */
  let side = 1;
  const walk = () => {
    if (ac.state !== "running") return;
    const n = 7, t0 = ac.currentTime + 0.05;
    side = -side;
    for (let i = 0; i < n; i++) step(t0 + i * 0.56 + (i % 2) * 0.03, 0.02 + 0.055 * Math.sin((Math.PI * (i + 0.6)) / (n + 0.2)), side * (0.75 - (1.5 * i) / (n - 1)));
  };
  const first = setTimeout(walk, 1600);
  const every = setInterval(walk, 10500);

  let stopped = false;
  return (fade = 0.4) => {
    if (stopped) return;
    stopped = true;
    clearTimeout(first); clearInterval(every);
    const t = ac.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), t);
    out.gain.exponentialRampToValueAtTime(0.0001, t + fade);
    running.forEach((s) => { try { s.stop(t + fade + 0.05); } catch { /* already stopped */ } });
    setTimeout(() => out.disconnect(), (fade + 0.2) * 1000);
  };
}
