/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { fly, FLIGHT_MS, magic } from "./envelope-magic";
import { TREE_LIGHTS } from "./room-lights";

const RIMG = "/templates/christmas-brown-door/v1";

/**
 * Christmas Brown Door, page 2: the living room inside, in a picture of its own for the phone and for the tablet. A big Christmas tree
 * with its lights on stands behind the sofa; a cat sleeps on the seat, breathing; a little sparkling envelope is tucked under the striped
 * pillow (`onOpen`: it opens the invitation card). The words at the top of the wall (`words`) ask the guest to find it.
 * Tapped, there is a sound of magic and the envelope flies out and turns into the card. The candles on the table burn and the record turns.
 */
export function RoomScene({ words, onOpen }: { words?: string; onOpen?: () => void }) {
  const room = useRef<HTMLDivElement>(null);
  const [flying, setFlying] = useState(false);
  const clear = useRef<(() => void) | null>(null);
  useEffect(() => () => clear.current?.(), []);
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
    <div className="br-room" ref={room} data-flying={flying ? "" : undefined}>
      {(["p", "t"] as const).map((v) => (
        <div key={v} className={`br-pic br-pic-${v}`}>
          {/* the phone's picture is drawn on a bigger canvas: more wallpaper above and floor below, so the room is seen from a step back */}
          <img className="br-img" src={`${RIMG}/room-${v}${v === "p" ? "-wide" : ""}.webp`} alt="" draggable={false} />
          <span className="br-lights" aria-hidden="true">
            {TREE_LIGHTS[v].map(([x, y], i) => <i key={i} className={i === 0 ? "br-star" : undefined} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${((i * 0.67) % 2.9).toFixed(2)}s`, animationDuration: `${(1.5 + ((i * 7) % 5) * 0.25).toFixed(2)}s` }} />)}
          </span>
          <span className="br-cat" aria-hidden="true"><img src={`${RIMG}/cat-${v}.webp`} alt="" draggable={false} /></span>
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
