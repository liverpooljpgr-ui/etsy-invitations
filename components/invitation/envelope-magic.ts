/** Christmas Brown Door: the envelope found under the pillow. A sound of magic, and the envelope slips out, flies to the middle of the screen
 *  in a trail of sparks, turns over and unfolds into the invitation card. */

/** the sound, made in the browser: a rising run of little bells, a soft rush of air and a shimmer */
export function magic() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ac = new AC();
    void ac.resume();
    const t0 = ac.currentTime + 0.02;
    const bell = (f: number, at: number, vol: number, len: number) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(g).connect(ac.destination); o.start(at); o.stop(at + len + 0.02);
    };
    [1046.5, 1318.5, 1568, 1975.5, 2093, 2637, 3136, 4186].forEach((f, i) => { bell(f, t0 + i * 0.085, 0.07 - i * 0.004, 0.9); bell(f * 2.01, t0 + i * 0.085, 0.014, 0.4); });
    for (let i = 0; i < 22; i++) bell(3000 + ((i * 977) % 3400), t0 + 0.55 + i * 0.055, 0.017 * (1 - i / 26), 0.28);
    [2093, 2637, 3136].forEach((f) => bell(f, t0 + 1.3, 0.04, 1.3)); // the chord when the card appears
    const n = Math.floor(ac.sampleRate * 1.3), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; bp.type = "bandpass"; bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(500, t0); bp.frequency.exponentialRampToValueAtTime(7000, t0 + 1.2);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.06, t0 + 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.3);
    src.connect(bp).connect(g).connect(ac.destination); src.start(t0);
    setTimeout(() => void ac.close().catch(() => {}), 3200);
  } catch { /* no sound on this browser: the envelope still flies */ }
}

/** how long until the card takes over from the flying paper */
export const FLIGHT_MS = 1500;

/** The flight, drawn over the room (`room`) from the envelope under the pillow (`from`) to where the card will stand (`card`).
 *  Returns a function that clears it away. */
export function fly(room: HTMLElement, from: HTMLElement, card: HTMLElement | null, picture: string): () => void {
  const R = room.getBoundingClientRect(), k = R.width / (room.offsetWidth || R.width) || 1; // k: a zoomed preview
  const rel = (e: Element) => { const r = e.getBoundingClientRect(); return { x: (r.left + r.width / 2 - R.left) / k, y: (r.top + r.height / 2 - R.top) / k, w: r.width / k, h: r.height / k }; };
  const a = rel(from);
  const W = R.width / k, H = R.height / k;
  const c = card ? rel(card) : null;
  // where the card stands when it is open (closed, it waits a little lower and smaller)
  const to = c && c.w > 40 ? { x: c.x, y: c.y - 18, w: c.w / 0.97, h: Math.min(c.h / 0.97, H - 40) } : { x: W / 2, y: H / 2, w: Math.min(W * 0.86, 420), h: Math.min(H * 0.82, 680) };
  const E = to.w * 0.8, eh = (E * 822) / 1175, s0 = a.w / E;
  const layer = document.createElement("div");
  layer.className = "br-fly";
  layer.setAttribute("aria-hidden", "true");
  const env = document.createElement("img");
  env.src = picture; env.alt = ""; env.className = "br-fly-env"; env.style.width = `${E}px`; env.style.height = `${eh}px`;
  const paper = document.createElement("div");
  paper.className = "br-fly-card";
  Object.assign(paper.style, { left: `${to.x - to.w / 2}px`, top: `${to.y - to.h / 2}px`, width: `${to.w}px`, height: `${to.h}px` });
  layer.append(paper, env);
  const at = (x: number, y: number, s: number, rot: number, turn = 0) => `translate(${x - E / 2}px, ${y - eh / 2}px) perspective(900px) rotate(${rot}deg) rotateY(${turn}deg) scale(${s})`;
  const out = { x: a.x - a.w * 0.62, y: a.y - a.w * 0.32 };
  const path = [
    { offset: 0, x: a.x, y: a.y },
    { offset: 0.2, x: out.x, y: out.y },
    { offset: 0.4, x: (out.x + to.x) / 2 - W * 0.12, y: Math.min(out.y, to.y) - H * 0.07 },
    { offset: 0.64, x: to.x, y: to.y },
  ];
  room.append(layer);
  env.animate([
    { offset: 0, transform: at(a.x, a.y, s0, -10), clipPath: "inset(0 50% 0 0)" },
    { offset: 0.2, transform: at(out.x, out.y, s0 * 1.18, -18), clipPath: "inset(0 0% 0 0)" },
    { offset: 0.4, transform: at(path[2].x, path[2].y, s0 + (1 - s0) * 0.45, 14), clipPath: "inset(0 0% 0 0)" },
    { offset: 0.64, transform: at(to.x, to.y, 1, -4), clipPath: "inset(0 0% 0 0)" },
    { offset: 0.76, transform: at(to.x, to.y, 1.06, 0), clipPath: "inset(0 0% 0 0)", opacity: 1 },
    { offset: 0.86, transform: at(to.x, to.y, 1.12, 0, 90), clipPath: "inset(0 0% 0 0)", opacity: 1 },
    { offset: 0.87, transform: at(to.x, to.y, 1.12, 0, 90), clipPath: "inset(0 0% 0 0)", opacity: 0 },
    { offset: 1, transform: at(to.x, to.y, 1.12, 0, 90), clipPath: "inset(0 0% 0 0)", opacity: 0 },
  ], { duration: FLIGHT_MS, easing: "linear", fill: "forwards" });
  const closed = `perspective(1400px) rotateY(-90deg) scale(.9, ${Math.min(1, (eh * 1.12) / to.h)})`;
  paper.animate([
    { offset: 0, transform: closed, opacity: 0 },
    { offset: 0.855, transform: closed, opacity: 0 },
    { offset: 0.862, transform: closed, opacity: 1 },
    { offset: 1, transform: "perspective(1400px) rotateY(0deg) scale(1, 1)", opacity: 1 },
  ], { duration: FLIGHT_MS, easing: "linear", fill: "forwards" });
  // the sparks left behind on the way, and a burst where the envelope turns into the card
  const spark = (x: number, y: number, size: number, delay: number, dx: number, dy: number, len: number) => {
    const i = document.createElement("i");
    Object.assign(i.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` });
    layer.append(i);
    i.animate([
      { transform: "translate(-50%, -50%) scale(0) rotate(0deg)", opacity: 0 },
      { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2}px)) scale(1) rotate(60deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0) rotate(150deg)`, opacity: 0 },
    ], { duration: len, delay, easing: "ease-out", fill: "both" });
  };
  for (let n = 0; n < 34; n++) {
    const p = (n / 34) * 0.64, j = path.findIndex((q) => q.offset >= p), q = path[Math.max(1, j)], o = path[Math.max(1, j) - 1], u = (p - o.offset) / (q.offset - o.offset || 1);
    const jx = ((n * 47) % 41) - 20, jy = ((n * 31) % 37) - 18;
    spark(o.x + (q.x - o.x) * u + jx, o.y + (q.y - o.y) * u + jy, 9 + ((n * 13) % 15), p * FLIGHT_MS, jx * 1.2, 26 + ((n * 7) % 30), 620 + ((n * 53) % 300));
  }
  for (let n = 0; n < 30; n++) {
    const ang = (n / 30) * Math.PI * 2, far = 0.5 + ((n * 17) % 23) / 60;
    spark(to.x + Math.cos(ang) * to.w * 0.32, to.y + Math.sin(ang) * to.h * 0.22, 12 + ((n * 11) % 18), FLIGHT_MS * 0.8 + ((n * 29) % 130), Math.cos(ang) * to.w * far * 0.5, Math.sin(ang) * to.h * far * 0.34, 720);
  }
  return () => layer.remove();
}
