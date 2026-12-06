"use client";

import { useEffect, useId, useRef, useState } from "react";
import { chatter, sentSound, tapSound, typeSound } from "./birthday-sounds";
import { BirthdayCover, BIRTHDAY_FONTS } from "./BirthdayCover";

/* eslint-disable @next/next/no-img-element */
const BIMG = "/templates/birthday-maltipu/v1";

/** the three wrecking balls: where each one's chain hangs in its picture (%), its place on the page and how it swings */
const BALLS = [
  { n: 1, pivot: 55.7, cls: "bd-b1", vb: "256 0 568 1952", d: 0 },
  { n: 2, pivot: 55.9, cls: "bd-b2", vb: "253 0 571 1951", d: 1.1 },
  { n: 3, pivot: 55.6, cls: "bd-b3", vb: "256 0 568 1951", d: 2.2 },
];
/** the three drawings share one pose, so the sunglasses and the mirror ball are in the same place of the source picture (the svg's viewBox is the crop of it) */
const GLASSES = "M350 1182 L385 1162 L440 1160 L500 1121 L515 1124 L512 1160 L488 1177 L462 1180 L440 1183 L425 1198 L392 1210 L368 1195 Z";
const BALL_SPARKS: [number, number, number, number][] = [[460, 1560, 34, 0], [645, 1668, 40, .7], [520, 1800, 30, 1.4], [700, 1580, 26, 2], [430, 1700, 28, 2.6], [600, 1760, 36, 3.1]];
/** the sunglasses of the three maltipoos at the table, in the picture they were cut from (the svg's viewBox is the crop of it) */
const TABLE_GLASSES: { path: string; x: number; d: number }[] = [
  { path: "M279 1284 L482 1276 L484 1300 L455 1335 L390 1340 L340 1343 L300 1325 Z", x: 230, d: 0 },
  { path: "M663 1304 a47 47 0 1 0 94 0 a47 47 0 1 0 -94 0 Z M743 1304 a47 47 0 1 0 94 0 a47 47 0 1 0 -94 0 Z", x: 640, d: 1.2 },
  { path: "M997 1268 L1085 1262 L1082 1300 L1050 1322 L1012 1312 L1000 1290 Z M1092 1262 L1165 1262 L1160 1295 L1130 1318 L1100 1300 Z", x: 970, d: 2.4 },
];
/** the lying dogs: their sunglasses blink, and the martinis in their paws tremble. The pieces are cut from one picture (source 2000 x 1125, cut at 93,106, 1811 x 963); the numbers are where they were in the source */
const LEG_VB = "93 106 1811 963";
const LEG_GLASSES: { path: string; x: number; d: number }[] = [
  { path: "M253 732 L300 688 L375 692 L392 735 L500 738 L510 770 L480 805 L430 800 L385 770 L330 758 L290 750 Z", x: 170, d: 0 },
  { path: "M888 792 a44 44 0 1 0 88 0 a44 44 0 1 0 -88 0 Z M1018 792 a44 44 0 1 0 88 0 a44 44 0 1 0 -88 0 Z", x: 820, d: 1.3 },
  { path: "M1497 770 L1520 745 L1560 738 L1585 760 L1597 790 L1560 812 L1510 808 Z M1625 688 L1680 690 L1700 715 L1698 745 L1665 768 L1630 752 L1618 720 Z", x: 1440, d: 2.6 },
];
const LEG_MARTINIS = [
  { n: 1, left: 8.733, top: 5.514, width: 14.333, height: 31.328, pv: [350, 400] as [number, number], dur: 1.15, d: 0 },
  { n: 2, left: 52.267, top: 19.549, width: 10.4, height: 27.318, pv: [1140, 490] as [number, number], dur: 1.35, d: -0.4 },
  { n: 3, left: 80.733, top: 10.025, width: 9.667, height: 27.444, pv: [1650, 410] as [number, number], dur: 0.95, d: -0.8 },
];
const star = (s: number) => `M0 ${-s} L${s * .16} ${-s * .16} L${s} 0 L${s * .16} ${s * .16} L0 ${s} L${-s * .16} ${s * .16} L${-s} 0 L${-s * .16} ${-s * .16} Z`;

/**
 * Birthday Maltipoo, the second page: three maltipoos on disco wrecking balls swing from the top of the page at their own pace,
 * and the date and the rules are pasted over the chains on a scrap of paper.
 */
export function BirthdayDetails({ date = "25th of December", time = "at 9:00 pm", rules = "one night. good vibes. no rules.", label = "save the date", button = "what's the place?", onNext }: { date?: string; time?: string; rules?: string; label?: string; button?: string; onNext?: () => void }) {
   const uid = useId().replace(/:/g, "");
 return (
    <div className={`bc bd ${BIRTHDAY_FONTS}`}>
      <div className="bcs"><div className="bci">
        {BALLS.map((b) => (
          <div key={b.n} className={`bd-ball ${b.cls}`} style={{ "--pv": `${b.pivot}%` } as React.CSSProperties}>
            <div className="bd-swing"><div className="bd-wob">
              <img src={`${BIMG}/ball-${b.n}.webp`} alt="" draggable={false} />
              <svg className="bd-fx" viewBox={b.vb} preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <clipPath id={`${uid}G${b.n}`}><path d={GLASSES} /></clipPath>
                  <linearGradient id={`${uid}L${b.n}`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
                </defs>
                {/* a blink runs across the sunglasses */}
                <g clipPath={`url(#${uid}G${b.n})`}><rect className="bd-glint" x="300" y="1100" width="46" height="130" fill={`url(#${uid}L${b.n})`} style={{ animationDelay: `${b.d}s` }} /></g>
                {/* the mirror ball sparkles */}
                {BALL_SPARKS.map(([x, y, s, d], i) => <g key={i} transform={`translate(${x} ${y})`}><g className="bd-star" style={{ animationDelay: `${d + b.d * 0.7}s` }}><path d={star(s)} fill="#fff" /></g></g>)}
              </svg>
            </div></div>
          </div>
        ))}
        <div className="bp-text bd-info">
          <p className="bp-label">{label}</p>
          <h2 className="bp-place">{date}</h2>
          <p className="bp-address">{time}</p>
          <p className="bp-address bd-rules">{rules.split(/(?<=\.)\s+/).map((l) => l.replace(/\.$/, "")).join(" · ")}</p>
        </div>
        <button type="button" className="bd-go" onClick={onNext}>{button}</button>
      </div></div>
    </div>
  );
}

export type BirthdayReply = { name: string; attending: boolean; guests: number; note: string };
/** a reply handler may answer with a sentence when the reply could not be taken (the form shows it and stays open) */
export type BirthdayOnReply = (r: BirthdayReply) => void | string | Promise<void | string>;
export type BirthdayThanks = { yes: string; no: string; calendarHref?: string };

/** the reply form: a card of the same paper over the blurred page, and a thank-you after it is sent */
function RsvpModal({ onClose, onReply, thanks, start }: { onClose: () => void; onReply?: BirthdayOnReply; thanks?: BirthdayThanks; start?: "form" | "thanks" }) {
  const [sent, setSent] = useState<null | boolean>(start === "thanks" ? true : null); // null: not yet, else whether she is coming
  const [err, setErr] = useState("");
  const [name, setName] = useState("");
  const [attending, setAttending] = useState(true);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    sentSound();
    setBusy(true);
    setErr("");
    try {
      const problem = await onReply?.({ name: name.trim(), attending, guests: attending ? 1 : 0, note: note.trim() });
      if (typeof problem === "string" && problem) setErr(problem); else setSent(attending);
    } catch { setErr("Sorry, your reply could not be sent. Please try again."); } finally { setBusy(false); }
  };
  return (
    <div className="bp-modal" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bd-card bp-card">
        <div className="bd-paper">
          <i className="bd-dots" />
          <button type="button" className="bp-x" aria-label="close" onClick={onClose}>×</button>
          {sent === null ? (
            <form onSubmit={submit}>
              <p className="bd-save"><span>✦</span> will you come? <span>✦</span></p>
              <h2 className="bp-title">RSVP</h2>
              <label className="bp-f"><span>your name</span><input value={name} onKeyDown={typeSound} onChange={(e) => setName(e.target.value)} maxLength={80} required autoComplete="name" /></label>
              <div className="bp-choice">
                <button type="button" className={attending ? "on" : ""} onClick={() => setAttending(true)}>i am totally in 100%</button>
                <button type="button" className={!attending ? "on" : ""} onClick={() => setAttending(false)}>i can&apos;t and will regret the rest of my life</button>
              </div>
              <label className="bp-f"><span>notes to the host</span><textarea value={note} onKeyDown={typeSound} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={300} /></label>
              {err && <p className="bp-err" role="alert">{err}</p>}
              <button type="submit" className="bd-go bp-send" disabled={busy || !name.trim()}>{busy ? "sending…" : "send my reply"}</button>
            </form>
          ) : (
            <div className="bp-thanks">
              <p className="bd-save"><span>✦</span> reply sent <span>✦</span></p>
              <h2 className="bp-title">{sent ? "SEE YOU THERE" : "WE'LL MISS YOU"}</h2>
              <p className="bd-time">{sent ? (thanks?.yes ?? "bring the good vibes, bestie") : (thanks?.no ?? "we'll regret it too, bestie")}</p>
              {sent && thanks?.calendarHref && <a className="bd-go bp-send bp-cal" href={thanks.calendarHref}>add to calendar</a>}
              <button type="button" className="bp-close" onClick={onClose}>close</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Birthday Maltipoo, the third page: where the party is. The place, its address, a link to the directions, the three maltipoos at the table
 * under a chandelier, and the button that leads on.
 */
export function BirthdayPlace({ label = "the place", place = "The Velvet Room", address = "27 Mercer Street, New York", link = "get directions", directionsUrl, button = "one more thing", onNext, silent }: { label?: string; place?: string; address?: string; link?: string; directionsUrl?: string; button?: string; onNext?: () => void; /** no sounds (the editor's still previews) */ silent?: boolean }) {
   const uid = useId().replace(/:/g, "");
 const href = directionsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place}, ${address}`)}`;
  // the maltipoos at the table are texting
  useEffect(() => (silent ? undefined : chatter()), [silent]);
  return (
    <div className={`bc bd ${BIRTHDAY_FONTS}`}>
      <div className="bcs"><div className="bci">
        <div className="bp-chan"><img src={`${BIMG}/chandelier.webp`} alt="" draggable={false} /><i className="bc-tw bp-c1" /><i className="bc-tw bp-c2" /><i className="bc-tw bp-c3" /><i className="bc-tw bp-c4" /></div>
        <div className="bp-text">
          <p className="bp-label">{label}</p>
          <h2 className="bp-place">{place}</h2>
          <p className="bp-address">{address}</p>
          <a className="bp-link" href={href} target="_blank" rel="noopener noreferrer">{link}</a>
        </div>
        <div className="bp-img">
          <img src={`${BIMG}/place.webp`} alt="" draggable={false} />
          <svg className="bd-fx" viewBox="24 1034 1476 846" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}L`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
              {TABLE_GLASSES.map((g, i) => <clipPath key={i} id={`${uid}G${i}`}><path d={g.path} /></clipPath>)}
            </defs>
            {TABLE_GLASSES.map((g, i) => <g key={i} clipPath={`url(#${uid}G${i})`}><rect className="bd-glint bp-glint" x={g.x} y="1240" width="48" height="130" fill={`url(#${uid}L)`} style={{ animationDelay: `${g.d}s` }} /></g>)}
          </svg>
        </div>
        <button type="button" className="bd-go" onClick={onNext}>{button}</button>
      </div></div>
    </div>
  );
}

/**
 * Birthday Maltipoo, the last page: a disco ball at the top throws its moving lights over the page, silver foil falls from above,
 * three maltipoos lie on the floor after the party to come, and the button asks for the reply.
 */
export function BirthdayLegend({ promise = "i promise", line = "a legendary night", rsvp = "rsvp now", onReply, thanks, startModal }: { promise?: string; line?: string; rsvp?: string; onReply?: BirthdayOnReply; thanks?: BirthdayThanks; startModal?: "form" | "thanks" }) {
   const uid = useId().replace(/:/g, "");
 const [open, setOpen] = useState(!!startModal);
  return (
    <div className={`bc bd ${BIRTHDAY_FONTS}`}>
      <div className="bcs"><div className="bci">
        <div className="bl-lights" aria-hidden="true">
          <i className="bl-rays" />
          <div className="bl-spots">{Array.from({ length: 22 }, (_, i) => <b key={i} style={{ "--a": `${(i / 22) * 360 + (i % 3) * 7}deg`, "--r": `${70 + ((i * 53) % 330)}`, "--s": `${6 + ((i * 7) % 10)}`, "--c": ["#e56f93", "#9da1a9", "#f4a6b8", "#6b6f77"][i % 4], animationDelay: `${(i % 7) * -0.5}s` } as React.CSSProperties} />)}</div>
        </div>
        <div className="bl-floor-wrap" aria-hidden="true"><div className="bl-floor">{Array.from({ length: 44 }, (_, i) => <b key={i} style={{ left: `calc(var(--p) * ${44 * (((i * 7) % 30) + 1)})`, top: `calc(var(--p) * ${44 * (((i * 5) % 22) + 1)})`, background: ["#f4a6b8", "#e56f93", "#c9ccd2", "#f9d0da", "#9da1a9"][i % 5], animationDelay: `${(i % 9) * -0.4}s` }} />)}</div></div>
        <div className="bl-ball"><i className="bl-chain" /><div className="bl-sway"><img src={`${BIMG}/disco-b.webp`} alt="" draggable={false} /><i className="bc-tw bl-t1" /><i className="bc-tw bl-t2" /><i className="bc-tw bl-t3" /></div></div>
        <div className="bp-text bl-text">
          <p className="bp-label">{promise}</p>
          <h2 className="bp-place bl-line">{line.split(" ").length > 2 ? <><span>{line.split(" ").slice(0, -1).join(" ")}</span><span>{line.split(" ").slice(-1)}</span></> : line}</h2>
        </div>
        <div className="bl-dogs">
          <img src={`${BIMG}/legend.webp`} alt="" draggable={false} />
          {LEG_MARTINIS.map((m) => {
            const px = ((m.pv[0] - 93) / 1811) * 100, py = ((m.pv[1] - 106) / 963) * 100;
            return <img key={m.n} className="bl-mart" src={`${BIMG}/legend-m${m.n}.webp`} alt="" draggable={false} style={{ left: `${m.left}%`, top: `${m.top}%`, width: `${m.width}%`, height: `${m.height}%`, transformOrigin: `${((px - m.left) / m.width) * 100}% ${((py - m.top) / m.height) * 100}%`, animationDuration: `${m.dur}s`, animationDelay: `${m.d}s` }} />;
          })}
          <svg className="bd-fx" viewBox={LEG_VB} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}L`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
              {LEG_GLASSES.map((g, i) => <clipPath key={i} id={`${uid}G${i}`}><path d={g.path} /></clipPath>)}
            </defs>
            {LEG_GLASSES.map((g, i) => <g key={i} clipPath={`url(#${uid}G${i})`}><rect className="bd-glint bp-glint" x={g.x} y="660" width="52" height="200" fill={`url(#${uid}L)`} style={{ animationDelay: `${g.d}s` }} /></g>)}
          </svg>
        </div>
        <button type="button" className="bd-go" onClick={() => setOpen(true)}>{rsvp}</button>
        <FallingFoil />
        {open && <RsvpModal onClose={() => setOpen(false)} onReply={onReply} thanks={thanks} start={startModal} />}
      </div></div>
    </div>
  );
}

/** foil confetti: bent strips and ribbons of mirror silver, with some black and a little dusty pink */
const FOIL: ((x0: number, y0: number, x1: number, y1: number, ctx: CanvasRenderingContext2D) => CanvasGradient)[] = [];
const STOPS: [number, string][][] = [
  [[0, "#ffffff"], [.28, "#9a9ea6"], [.5, "#1b1c1f"], [.72, "#d7dae0"], [1, "#ffffff"]],
  [[0, "#e9ebef"], [.35, "#6e727a"], [.55, "#f6f7f9"], [.8, "#4a4d54"], [1, "#c9ccd3"]],
  [[0, "#2a2b2f"], [.3, "#c7cad1"], [.48, "#ffffff"], [.7, "#7c8088"], [1, "#15161a"]],
  [[0, "#ffffff"], [.4, "#b3b7be"], [.62, "#3b3d43"], [1, "#eceef1"]],
  [[0, "#1c1d20"], [.4, "#5d6068"], [.6, "#e4e6ea"], [1, "#26272b"]],
  [[0, "#fbe6ec"], [.35, "#d58aa1"], [.55, "#fff4f7"], [.8, "#b8647f"], [1, "#f2c3d0"]],
];
void FOIL;
/** the shapes (corners as fractions of the piece): a strip, a tapered strip, a curl, a ribbon bent in the middle, a chip */
const SHAPES: [number, number][][] = [
  [[0, 0], [1, 0], [1, 1], [0, 1]],
  [[0, .18], [1, 0], [1, .82], [0, 1]],
  [[0, .3], [.18, 0], [.4, .4], [.62, 0], [.82, .45], [1, .1], [1, .7], [.82, 1], [.6, .58], [.4, 1], [.18, .62], [0, 1]],
  [[0, 0], [.55, .08], [1, 0], [1, .45], [.6, 1], [0, 1], [.45, .55]],
  [[.12, 0], [1, .2], [.88, 1], [0, .8]],
];
const rnd = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

/** a handful of foil pieces drawn once, to be stamped on the canvas */
function makeSprites(p: number) {
  const out: HTMLCanvasElement[] = [];
  for (let i = 0; i < 36; i++) {
    const shape = Math.floor(rnd(i, 9) * SHAPES.length);
    const chip = shape === 4 && rnd(i, 10) < 0.5;
    const w = Math.ceil((chip ? 14 + rnd(i, 4) * 10 : 46 + rnd(i, 4) * 40) * p);
    const h = Math.ceil((chip ? 14 + rnd(i, 4) * 10 : 18 + rnd(i, 12) * 14) * p);
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const x = c.getContext("2d")!;
    const f = rnd(i, 5) < 0.14 ? 5 : rnd(i, 5) < 0.4 ? 4 : Math.floor(rnd(i, 11) * 4);
    const ang = rnd(i, 13) * Math.PI * 2;
    const dx = Math.cos(ang) * w / 2, dy = Math.sin(ang) * h / 2;
    const g = x.createLinearGradient(w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy);
    STOPS[f].forEach(([o, col]) => g.addColorStop(o, col));
    x.beginPath();
    SHAPES[shape].forEach(([px, py], j) => (j ? x.lineTo(px * w, py * h) : x.moveTo(px * w, py * h)));
    x.closePath();
    x.fillStyle = g; x.fill();
    out.push(c);
  }
  return out;
}

const COLS = 24, ROWS = 42;
const PIECES = Array.from({ length: COLS * ROWS }, (_, i) => {
  const c = i % COLS, row = Math.floor(i / COLS);
  return { x: ((c + rnd(i, 1) * 0.8) / COLS) * 1.08 - 0.06, y: ((row + rnd(i, 2) * 0.8) / ROWS) * 1.04 - 0.02, d: rnd(i, 3) * 0.5, sp: Math.floor(rnd(i, 14) * 36), rot: rnd(i, 6) * Math.PI * 2, spin: (rnd(i, 7) < 0.5 ? -1 : 1) * (1 + rnd(i, 8) * 2) * Math.PI };
});

const easeOut = (v: number) => 1 - (1 - v) * (1 - v) * (1 - v);
const easeIn = (v: number) => v * v;

/**
 * The foil confetti that covers the screen between the pages: a pressed grid with a little chaos, so nothing is left bare,
 * falling from the top, holding, and falling away. Drawn on one canvas, so it stays smooth.
 */
function Confetti({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const box = node.parentElement!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = box.clientWidth, H = box.clientHeight;
    node.width = Math.round(W * dpr); node.height = Math.round(H * dpr);
    const ctx = node.getContext("2d")!;
    const p = Math.min(W, H * 390 / 844) / 390 * dpr;
    const sprites = makeSprites(p);
    const t0 = performance.now();
    const IN = 1.02, HOLD = 1.84, OUT = 3.4;
    let raf = 0;
    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, node.width, node.height);
      let alive = false;
      for (const pc of PIECES) {
        const l = t - pc.d;
        if (l < 0) { alive = true; continue; }
        const s = sprites[pc.sp];
        const hy = pc.y * node.height;
        let y: number, rot = pc.rot;
        if (l < IN) { y = -s.height + (hy + s.height) * easeOut(l / IN); rot += pc.spin * 0.3 * (l / IN); }
        else if (l < HOLD) { y = hy; rot += pc.spin * 0.3; }
        else if (l < OUT) { y = hy + (node.height + 110 * p - hy) * easeIn((l - HOLD) / (OUT - HOLD)); rot += pc.spin * 0.3 + pc.spin * 0.2 * ((l - HOLD) / (OUT - HOLD)); }
        else continue;
        alive = true;
        const cx = pc.x * node.width + s.width / 2, cy = y + s.height / 2;
        const cs = Math.cos(rot), sn = Math.sin(rot);
        ctx.setTransform(cs, sn, -sn, cs, cx, cy);
        ctx.drawImage(s, -s.width / 2, -s.height / 2);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (alive) raf = requestAnimationFrame(frame); else onDone();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <canvas ref={ref} className="bcf-canvas" aria-hidden="true" />;
}

/** a light fall of silver foil from above that never stops */
function FallingFoil() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const box = node.parentElement!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = box.clientWidth, H = box.clientHeight;
    node.width = Math.round(W * dpr); node.height = Math.round(H * dpr);
    const ctx = node.getContext("2d")!;
    const p = Math.min(W, H * 390 / 844) / 390 * dpr;
    const sprites = makeSprites(p * 0.5).filter((_, i) => rnd(i, 5) >= 0.14); // silver and black only, small
    const N = 46;
    const bits = Array.from({ length: N }, (_, i) => ({ x: rnd(i, 21), y: rnd(i, 22), v: 60 + rnd(i, 23) * 90, sp: Math.floor(rnd(i, 24) * sprites.length), rot: rnd(i, 25) * 6.28, spin: (rnd(i, 26) - 0.5) * 5, sway: 8 + rnd(i, 27) * 26, ph: rnd(i, 28) * 6.28 }));
    let last = performance.now(), raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, node.width, node.height);
      for (const b of bits) {
        b.y += (b.v * p / node.height) * dt; if (b.y > 1.05) { b.y = -0.05; b.x = Math.random(); }
        b.rot += b.spin * dt;
        const s = sprites[b.sp];
        const cx = b.x * node.width + Math.sin(now / 900 + b.ph) * b.sway * p, cy = b.y * node.height;
        const w = Math.abs(Math.cos(now / 700 + b.ph)) * 0.8 + 0.2; // the foil turns and flashes
        const cs = Math.cos(b.rot), sn = Math.sin(b.rot);
        ctx.setTransform(cs, sn, -sn * w, cs * w, cx, cy);
        ctx.drawImage(s, -s.width / 2, -s.height / 2);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="bcf-canvas bl-foil" aria-hidden="true" />;
}

/** every word of the invitation (an empty one is not written) */
export type BirthdayWords = {
  cover: { intro: string; title: string; hint: string };
  date: { label: string; date: string; time: string; rules: string; next: string };
  place: { label: string; place: string; address: string; link: string; directionsUrl?: string; next: string };
  legend: { promise: string; line: string; rsvp: string };
  thanks: BirthdayThanks;
};
export const BIRTHDAY_WORDS: BirthdayWords = {
  cover: { intro: "you're invited, bestie", title: "I'M GETTING OLD", hint: "tap to start the party" },
  date: { label: "save the date", date: "25th of December", time: "at 9:00 pm", rules: "one night. good vibes. no rules.", next: "what's the place?" },
  place: { label: "the place", place: "The Velvet Room", address: "27 Mercer Street, New York", link: "get directions", next: "one more thing" },
  legend: { promise: "i promise", line: "a legendary night", rsvp: "rsvp now" },
  thanks: { yes: "bring the good vibes, bestie", no: "we'll regret it too, bestie" },
};
/** the screens a preview can stand on (the guest goes through them with taps) */
export type BirthdayScreen = "cover" | "date" | "place" | "legend" | "form" | "thanks";

export function BirthdayInvitation({ onOpen, onNext, musicSrc, words: wordsProp = BIRTHDAY_WORDS, calendarHref, onReply, screen, onTap }: { onOpen?: () => void; onNext?: () => void; /** a song for a preview that has no player of its own: it starts on the second page, with a button to switch it off */ musicSrc?: string; words?: BirthdayWords; /** where "Add to calendar" leads (shown in the thank-you of a guest who is coming) */ calendarHref?: string; onReply?: BirthdayOnReply; /** stand on one screen, as the editor's preview does (nothing to tap) */ screen?: BirthdayScreen; /** the guest's first tap on the cover (the page's own music starts with it) */ onTap?: () => void }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const toggle = () => { const a = audio.current; if (!a) return; if (a.paused) void a.play().then(() => setPlaying(true)).catch(() => {}); else { a.pause(); setPlaying(false); } };
  const [stage, setStage] = useState<"cover" | "details" | "place" | "legend">(screen === "date" ? "details" : screen === "place" ? "place" : screen === "legend" || screen === "form" || screen === "thanks" ? "legend" : "cover");
  const [covering, setCovering] = useState(0); // counts the confetti showers, so each starts anew
  const w = calendarHref ? { ...wordsProp, thanks: { ...wordsProp.thanks, calendarHref } } : wordsProp;
  return (
    <div className="bcf" inert={!!screen} onPointerDown={() => { if (stage !== "cover" && !screen) tapSound(); }}>
      {musicSrc && <><audio ref={audio} src={musicSrc} loop preload="auto" /><button type="button" className="bcf-music" aria-label={playing ? "music off" : "music on"} onClick={(e) => { e.stopPropagation(); toggle(); }}>{playing ? "♪" : "♪̸"}</button></>}
      {stage === "cover" && <BirthdayCover intro={w.cover.intro} title={w.cover.title} hint={w.cover.hint} onTap={() => { onTap?.(); setCovering((n) => n + 1); }} onOpen={() => { setStage("details"); onOpen?.(); const a = audio.current; if (a && a.paused) { a.volume = 0.8; if (a.currentTime < 10.5) a.currentTime = 10.5; void a.play().then(() => setPlaying(true)).catch(() => {}); } }} />}
      {stage === "details" && <BirthdayDetails date={w.date.date} time={w.date.time} rules={w.date.rules} label={w.date.label} button={w.date.next} onNext={() => { setCovering((n) => n + 1); setTimeout(() => setStage("place"), 1500); onNext?.(); }} />}
      {stage === "place" && <BirthdayPlace label={w.place.label} place={w.place.place} address={w.place.address} link={w.place.link} directionsUrl={w.place.directionsUrl} button={w.place.next} onNext={() => { setCovering((n) => n + 1); setTimeout(() => setStage("legend"), 1500); }} silent={!!screen} />}
      {stage === "legend" && <BirthdayLegend promise={w.legend.promise} line={w.legend.line} rsvp={w.legend.rsvp} onReply={onReply} thanks={w.thanks} startModal={screen === "form" ? "form" : screen === "thanks" ? "thanks" : undefined} />}
      {covering > 0 && <Confetti key={covering} onDone={() => setCovering(0)} />}
    </div>
  );
}
