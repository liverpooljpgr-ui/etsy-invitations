/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { fly, FLIGHT_MS, magic } from "./envelope-magic";
import { TREE_LIGHTS } from "./room-lights";

const RIMG = "/templates/christmas-brown-door/v1";

/** the cat's eyes, drawn over the closed lids of the picture (636 x 430): where each one is and how it tilts */
const EYES = [{ x: 424, y: 211, turn: 24 }, { x: 512, y: 233, turn: 5 }];

/** the lamp's switch: a small dry click */
function click() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ac = new AC();
    void ac.resume();
    [[0, 2300, 0.09], [0.05, 1500, 0.05]].forEach(([at, f, v]) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = "square"; o.frequency.value = f;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.03);
    });
    setTimeout(() => void ac.close().catch(() => {}), 300);
  } catch { /* no sound on this browser: the lamp still switches */ }
}

/**
 * Christmas Brown Door, page 2: the living room inside, in a picture of its own for the phone and for the tablet. A big Christmas tree
 * with its lights on stands behind the sofa; a cat sleeps on the seat, breathing; a little sparkling envelope is tucked under the striped
 * pillow (`onOpen`: it opens the invitation card). The words at the top of the wall (`words`) ask the guest to find it.
 * Tapped, there is a sound of magic and the envelope flies out and turns into the card. Tapped, the cat stops snoring and slowly opens her
 * eyes, and three seconds later falls asleep again; the floor lamp switches on and off. The candles on the table burn and the record turns.
 */
export function RoomScene({ words, onOpen }: { words?: string; onOpen?: () => void }) {
  const room = useRef<HTMLDivElement>(null);
  const [flying, setFlying] = useState(false);
  const clear = useRef<(() => void) | null>(null);
  useEffect(() => () => clear.current?.(), []);
  const [awake, setAwake] = useState(false);
  const [lamp, setLamp] = useState(false);
  const doze = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(doze.current), []);
  const wakeCat = () => {
    setAwake(true);
    clearTimeout(doze.current);
    doze.current = setTimeout(() => setAwake(false), 1300 + 3000); // the eyes open slowly, stay open three seconds, close
  };
  const find = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (flying) return;
    magic();
    const r = room.current;
    if (!r || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { onOpen?.(); return; }
    setFlying(true);
    const away = fly(r, e.currentTarget, r.parentElement?.querySelector<HTMLElement>(".dw-flip") ?? null, `${RIMG}/env-full.webp`);
    const open = setTimeout(() => onOpen?.(), FLIGHT_MS);
    const done = setTimeout(() => {
      const layer = r.querySelector<HTMLElement>(".br-fly");
      layer?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "forwards" });
    }, FLIGHT_MS + 80);
    const end = setTimeout(() => { away(); clear.current = null; setFlying(false); }, FLIGHT_MS + 520);
    clear.current = () => { clearTimeout(open); clearTimeout(done); clearTimeout(end); away(); };
  };
  return (
    <div className="br-room" ref={room} data-flying={flying ? "" : undefined} data-awake={awake ? "" : undefined} data-lamp={lamp ? "on" : undefined}>
      {(["p", "t"] as const).map((v) => (
        <div key={v} className={`br-pic br-pic-${v}`}>
          {/* the phone's picture is drawn on a bigger canvas: more wallpaper above and floor below, so the room is seen from a step back */}
          <img className="br-img" src={`${RIMG}/room-${v}${v === "p" ? "-wide" : ""}.webp`} alt="" draggable={false} />
          <span className="br-lights" aria-hidden="true">
            {TREE_LIGHTS[v].map(([x, y], i) => <i key={i} className={i === 0 ? "br-star" : undefined} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${((i * 0.67) % 2.9).toFixed(2)}s`, animationDuration: `${(1.5 + ((i * 7) % 5) * 0.25).toFixed(2)}s` }} />)}
          </span>
          <button type="button" className="br-cat" onClick={wakeCat} aria-label="Wake the cat">
            <span className="br-breath">
              <img src={`${RIMG}/cat-${v}.webp`} alt="" draggable={false} />
              <svg className="br-eyes" viewBox="0 0 636 430" aria-hidden="true">
                {EYES.map((e) => (
                  <g key={e.x} transform={`translate(${e.x} ${e.y}) rotate(${e.turn})`}>
                    <ellipse className="br-fur" rx="27" ry="18" fill="#f3e4c6" />
                    <g className="br-eye">
                      <ellipse rx="23" ry="16.5" fill="#d99a35" stroke="#3b231c" strokeWidth="4" />
                      <ellipse cy="2" rx="17" ry="10" fill="#efbd4f" />
                      <ellipse rx="8" ry="14" fill="#1c100d" />
                      <circle cx="-6" cy="-6" r="4.6" fill="#fff" />
                      <circle cx="6" cy="6" r="2" fill="#fff" opacity=".85" />
                      <path d="M-27 -2Q0 -25 27 -3" fill="none" stroke="#3b231c" strokeWidth="5" strokeLinecap="round" />
                    </g>
                  </g>
                ))}
              </svg>
            </span>
          </button>
          {/* the fruit bowl once more, over the cat: her tail goes behind it */}
          <img className="br-bowl" src={`${RIMG}/bowl-${v}.webp`} alt="" draggable={false} />
          <span className="br-shine" aria-hidden="true" />
          <span className="br-beam" aria-hidden="true" />
          <button type="button" className="br-switch" onClick={() => { click(); setLamp((on) => !on); }} aria-label={lamp ? "Turn the lamp off" : "Turn the lamp on"} aria-pressed={lamp} />
          <span className="br-zzz" aria-hidden="true">{[0, 1, 2, 3, 4].map((n) => <i key={n} style={{ animationDelay: `-${(4 - n) * 0.9}s` }}>z</i>)}</span>
          <button type="button" className="br-env" onClick={find} aria-label="Open your Christmas invitation">
            <img src={`${RIMG}/env-${v}.webp`} alt="" draggable={false} />
            {[1, 2, 3, 4].map((n) => <i key={n} className={`br-spark br-spark-${n}`} aria-hidden="true" />)}
          </button>
          <span className="br-disc" aria-hidden="true"><span><img src={`${RIMG}/vinyl-${v}.webp`} alt="" draggable={false} /></span></span>
          <img className="br-pin" src={`${RIMG}/pin-${v}.webp`} alt="" draggable={false} />
          <img className="br-arm" src={`${RIMG}/arm-${v}.webp`} alt="" draggable={false} />
          <span className="br-flame br-flame-1" aria-hidden="true" />
          <span className="br-flame br-flame-2" aria-hidden="true" />
        </div>
      ))}
      {words && <p className="br-find">{words}</p>}
    </div>
  );
}
