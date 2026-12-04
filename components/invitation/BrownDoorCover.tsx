"use client";

import { useEffect, useRef, useState } from "react";
import { knock } from "./DoorCover";

const BIMG = "/templates/christmas-brown-door/v1";
/** the little lights in the garland over the door, in percent of the picture (the phone's 1125 x 2000, the tablet's 1500 x 2000) */
const BULBS_P: number[][] = [[53.69,7.55],[44.62,7.7],[55.29,8.05],[50.04,8.75],[58.13,9.85],[35.2,10],[40.09,10.05],[27.56,10.95],[33.07,10.95],[73.69,11.5],[25.78,13.2],[77.07,14.85],[79.82,15.35],[19.64,16.3],[81.87,16.4],[14.31,16.55],[10.84,18.7],[89.51,19.3],[7.2,23.5],[94.04,24.95],[5.87,26.35]];
const BULBS_T: number[][] = [[39.33,5.6],[52.87,7.5],[45.8,7.7],[54,8.05],[56.2,9.9],[38.4,9.9],[42.27,10.05],[36.93,10.95],[32.67,11],[68.27,11.5],[31.2,13.3],[70.87,15],[73.07,15.6],[26.53,16.45],[74.8,16.5],[22.33,16.8],[19.67,18.95],[80.67,19.7],[16.8,23.9],[84.2,25.4],[15.8,26.85]];

/** how long the bell's ringing swing lasts (the bd-ringing animation in christmas-gift.css), and when it reaches each end of its swing:
 *  [moment as a share of the swing, how far it has swung]. The clapper strikes exactly there, softer as the swing dies down. */
const RING_MS = 1600;
const STRIKES: [number, number][] = [[0.1, 1], [0.24, 0.94], [0.38, 0.78], [0.52, 0.66], [0.66, 0.44], [0.8, 0.28]];

/** the bell's sound for one ringing swing, made in the browser: a bright little strike at each end of the swing */
function jingle(ac: AudioContext, elapsed = 0) {
  const t0 = ac.currentTime - elapsed;
  STRIKES.forEach(([share, force], i) => {
    const at = t0 + (share * RING_MS) / 1000;
    if (at < ac.currentTime) return;
    [2093, 3136, 4186].forEach((f, k) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = f * (1 + (i % 2) * 0.012);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime((0.036 - k * 0.009) * force, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.32);
      o.connect(g).connect(ac.destination); o.start(at); o.stop(at + 0.34);
    });
  });
}

/**
 * Christmas Brown Door, the cover: an arched double door at night filling the screen. Snow falls; the lights in the garland twinkle,
 * the gas lamp on the step and the tall windows beside the door glow; a red bow with a little bell hangs at the top of the garland,
 * stirring in the wind, and now and then the bell swings and rings softly (a browser lets it be heard once the guest has touched the page).
 * "Tap the door": two knocks, both leaves swing into the house, warm light, the view moves in, and `onOpen` is called.
 */
export function BrownDoorCover({ onOpen, onTap, hint = "Tap the door", quiet = false }: { onOpen?: () => void; onTap?: () => void; hint?: string; quiet?: boolean }) {
  const [phase, setPhase] = useState<"idle" | "open" | "gone">("idle");
  const [ring, setRing] = useState(false);
  const done = useRef(false);
  const ac = useRef<AudioContext | null>(null);
  const quietNow = useRef(quiet);
  quietNow.current = quiet;
  useEffect(() => {
    const wake = () => {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ac.current ??= new AC();
        void ac.current.resume();
      } catch { /* no sound on this browser: the bell still swings */ }
    };
    window.addEventListener("pointerdown", wake);
    return () => { window.removeEventListener("pointerdown", wake); void ac.current?.close().catch(() => {}); ac.current = null; };
  }, []);
  useEffect(() => {
    if (phase !== "idle") return;
    let off: ReturnType<typeof setTimeout>;
    const go = () => {
      setRing(true); // the sound starts with the swing itself (see onSwing)
      off = setTimeout(() => setRing(false), RING_MS + 60);
    };
    const first = setTimeout(go, 1800), every = setInterval(go, 7600);
    return () => { clearTimeout(first); clearInterval(every); clearTimeout(off); };
  }, [phase]);
  useEffect(() => {
    if (phase !== "open") return;
    const t = setTimeout(() => { setPhase("gone"); if (!done.current) { done.current = true; onOpen?.(); } }, 3000);
    return () => clearTimeout(t);
  }, [phase, onOpen]);
  /** the swing has begun on the screen: ring with it, counted from the moment the animation really started */
  const onSwing = (e: React.AnimationEvent<HTMLImageElement>) => {
    if (e.animationName !== "bd-ringing" || quietNow.current || ac.current?.state !== "running") return;
    const run = e.currentTarget.getAnimations()[0]?.currentTime;
    jingle(ac.current, typeof run === "number" ? run / 1000 : 0);
  };
  const open = () => { if (phase === "idle") { knock(); onTap?.(); setPhase("open"); } };
  /* eslint-disable @next/next/no-img-element */
  return (
    <div className="dc bd" data-phase={phase} data-ring={ring ? "" : undefined}>
      {([false, true] as const).map((tab) => {
        const v = tab ? "t" : "p";
        return (
          <button key={v} type="button" className={`bd-pic bd-pic-${v}`} onClick={open} aria-label={hint} disabled={phase !== "idle"}>
            <span className="bd-inside" aria-hidden="true" />
            {(["l", "r"] as const).map((side) => (
              <span key={side} className={`bd-leaf bd-leaf-${side}`} aria-hidden="true">
                <img src={`${BIMG}/leaf-${side}-${v}.webp`} alt="" draggable={false} />
                <span className="bd-shade" />
              </span>
            ))}
            <img className="bd-scene" src={`${BIMG}/scene-${v}.webp`} alt="" draggable={false} />
            <span className="bd-glow bd-side bd-side-l" aria-hidden="true" />
            <span className="bd-glow bd-side bd-side-r" aria-hidden="true" />
            <span className="bd-glow bd-lamp" aria-hidden="true" />
            <span className="bd-bulbs" aria-hidden="true">
              {(tab ? BULBS_T : BULBS_P).map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${(i * 0.53) % 2.4}s`, animationDuration: `${1.4 + ((i * 7) % 5) * 0.2}s` }} />)}
            </span>
            <span className="bd-bow" aria-hidden="true">
              <img className="bd-bow-img" src={`${BIMG}/bow.webp`} alt="" draggable={false} />
              <img className="bd-bell" src={`${BIMG}/bell.webp`} alt="" draggable={false} onAnimationStart={onSwing} />
            </span>
            <span className="bd-spill" aria-hidden="true" />
          </button>
        );
      })}
      <span className="dc-snow" aria-hidden="true">
        {Array.from({ length: 42 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `-${(i * 1.7) % 9}s`, animationDuration: `${7 + (i % 5)}s`, width: `${3 + (i % 3)}px`, height: `${3 + (i % 3)}px` }} />)}
      </span>
      {hint && <p className="dc-hint">{hint}</p>}
      <span className="dc-flash" aria-hidden="true" />
    </div>
  );
  /* eslint-enable @next/next/no-img-element */
}
