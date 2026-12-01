"use client";

import { useEffect, useRef, useState } from "react";
import { RsvpForm, type RsvpLabels } from "./RsvpForm";
import type { StreetText } from "./GiftStreet";

const DIMG = "/templates/green-christmas-door/v1";
/** the baubles on the thank-you: [picture, thread colour, thread length px, left %, delay s] */
const BAUBLES: [number, string, number, number, number][] = [[1, "#b8312b", 24, 14, 0.3], [4, "#2f5a46", 44, 36, 1.4], [3, "#b8312b", 14, 62, 0.8], [2, "#2f5a46", 34, 82, 2.1]];
/** snowflakes falling in the garden behind the window: [left %, delay s, duration s, size px, drift] */
const FLAKES = Array.from({ length: 46 }, (_, i) => [(i * 37 + 11) % 100, -((i * 1.37) % 9), 6 + ((i * 5) % 7) * 0.7, 3 + (i % 4), (i % 2 ? 1 : -1) * (6 + (i % 5) * 3)]);
/** the snow behind the glass: a layer over the window's panes, masked to the glass only (it never falls over the frame, the star or the curtain) */
function WindowSnow({ tablet }: { tablet?: boolean }) {
  return (
    <span className={tablet ? "dw-snow dw-snow-t" : "dw-snow"} aria-hidden="true">
      {FLAKES.map(([x, d, s, w, dr], i) => <i key={i} style={{ left: `${x}%`, animationDelay: `${d}s`, animationDuration: `${s}s`, width: `${w}px`, height: `${w}px`, ["--dr" as string]: `${dr}px` }} />)}
    </span>
  );
}
/** where the little bulbs of the string of lights over the door are, in percent of the picture (1536 x 2752) */
const BULBS: number[][] = [[50.08,18.02],[48.97,18.33],[80.36,19.39],[54.72,19.81],[45.35,20.11],[22.15,20.44],[76.84,20.72],[59.08,21.33],[39.8,21.82],[27.53,21.94],[71.6,21.96],[33.49,22.28],[65.57,22.29]];

/** two soft knocks on the door, made in the browser: a low wooden thump with a short click on top */
function knock() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const hit = (at: number) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(70, at + 0.12);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.7, at + 0.005); g.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
      o.connect(g).connect(ac.destination); o.start(at); o.stop(at + 0.22);
      const n = ac.createBuffer(1, Math.round(ac.sampleRate * 0.04), ac.sampleRate), ch = n.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
      const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), sg = ac.createGain();
      s.buffer = n; bp.type = "bandpass"; bp.frequency.value = 900; bp.Q.value = 1.2; sg.gain.value = 0.35;
      s.connect(bp).connect(sg).connect(ac.destination); s.start(at);
    };
    const t0 = ac.currentTime + 0.02; hit(t0); hit(t0 + 0.28);
    setTimeout(() => ac.close().catch(() => {}), 1500);
  } catch { /* no sound on this browser: the door still opens */ }
}

/**
 * A cover that is a front door at night, filling the screen. The house around the doorway is one picture, the door leaf another
 * (hinged on its left), the wreath a third hanging on the leaf: it sways a little in the wind. The string of lights twinkles, the
 * lanterns' candles flicker, snow falls. "Tap the door": two knocks, the door swings open into the house, warm light pours out,
 * the view moves in through the doorway, and `onOpen` is called.
 */
export function DoorCover({ onOpen, onTap, hint = "Tap the door" }: { onOpen?: () => void; onTap?: () => void; hint?: string }) {
  const [phase, setPhase] = useState<"idle" | "open" | "gone">("idle");
  const done = useRef(false);
  useEffect(() => {
    if (phase !== "open") return;
    const t = setTimeout(() => { setPhase("gone"); if (!done.current) { done.current = true; onOpen?.(); } }, 3000);
    return () => clearTimeout(t);
  }, [phase, onOpen]);
  const open = () => { if (phase === "idle") { knock(); onTap?.(); setPhase("open"); } };
  /* eslint-disable @next/next/no-img-element */
  return (
    <div className="dc" data-phase={phase}>
      <button type="button" className="dc-pic" onClick={open} aria-label={hint} disabled={phase !== "idle"}>
        {/* inside the house, seen through the doorway when the door opens: warm light */}
        <span className="dc-inside" aria-hidden="true" />
        <img className="dc-scene" src={`${DIMG}/scene.webp`} alt="" draggable={false} />
        <span className="dc-glow dc-lamp dc-lamp-l" aria-hidden="true" />
        <span className="dc-glow dc-lamp dc-lamp-r" aria-hidden="true" />
        <span className="dc-bulbs" aria-hidden="true">
          {BULBS.map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${(i * 0.53) % 2.4}s`, animationDuration: `${1.4 + ((i * 7) % 5) * 0.2}s` }} />)}
        </span>
        <span className="dc-leaf" aria-hidden="true">
          {/* the door's thickness: its free edge, seen as it swings open, and a back face */}
          <span className="dc-leaf-edge" />
          <span className="dc-leaf-back" />
          <img className="dc-leaf-img" src={`${DIMG}/leaf.webp`} alt="" draggable={false} />
          <span className="dc-leaf-shade" />
          <span className="dc-glow dc-fan" />
          <img className="dc-wreath" src={`${DIMG}/wreath2.webp`} alt="" draggable={false} />
        </span>
        <span className="dc-cast" aria-hidden="true" />
        <span className="dc-spill" aria-hidden="true" />
      </button>
      <span className="dc-snow" aria-hidden="true">
        {Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `-${(i * 1.7) % 9}s`, animationDuration: `${7 + (i % 5)}s`, width: `${3 + (i % 3)}px`, height: `${3 + (i % 3)}px` }} />)}
      </span>
      {hint && <p className="dc-hint">{hint}</p>}
      <span className="dc-flash" aria-hidden="true" />
    </div>
  );
  /* eslint-enable @next/next/no-img-element */
}

/** four glass baubles hanging on thin threads, swaying lightly (on the thank-you after a reply) */
function Baubles() {
  /* eslint-disable @next/next/no-img-element */
  return (
    <span className="dw-baubles" aria-hidden="true">
      {BAUBLES.map(([n, thread, len, x, d], i) => (<span key={i} className="dw-bauble" style={{ left: `${x}%`, ["--len" as string]: `${len}px`, ["--rib" as string]: thread, animationDelay: `-${d}s`, animationDuration: `${4.6 + i * 0.6}s` }}><img src={`${DIMG}/bauble-${n}.webp`} alt="" draggable={false} /></span>))}
    </span>
  );
  /* eslint-enable @next/next/no-img-element */
}

/**
 * Green Christmas Door, page 2: the cosy window inside the house, filling the screen. On the pink wall at the top: the small line and
 * the title. The record turns, the paper star glows, the candle flickers. A button opens the invitation card over the window:
 * the hosts, the date and time, the place, the details and the reply (the same reply form as the other invitations).
 */
export function DoorWindow({ text, rsvp, calendarHref, card: cardProp, blocks = [] }: { blocks?: { label: string; text: string }[]; text: StreetText; rsvp?: { slug?: string; deadline: string; maxParty: number; email?: string; labels?: RsvpLabels }; calendarHref?: string; card?: boolean }) {
  const [card, setCard] = useState(!!cardProp);
  useEffect(() => { if (cardProp !== undefined) setCard(cardProp); }, [cardProp]);
  const intro = text.intro;
  /* eslint-disable @next/next/no-img-element */
  return (
    <div className="dw" data-card={card ? "open" : undefined}>
      <div className="dw-pic dw-pic-p">
        <img className="dw-img" src={`${DIMG}/window-m2.webp`} alt="" draggable={false} />
        <WindowSnow />
        {/* the record turns on the turntable (made round, turned, then flattened back to the turntable's angle); the tonearm rests over it */}
        <span className="dw-disc" aria-hidden="true"><span className="dw-disc-flat"><img src={`${DIMG}/vinyl2.webp`} alt="" draggable={false} /></span></span>
        <img className="dw-arm" src={`${DIMG}/tonearm2.webp`} alt="" draggable={false} />
        <span className="dw-glow dw-star" aria-hidden="true" />
        <span className="dw-glow dw-candle" aria-hidden="true" />
      </div>
      {/* on a tablet: the wide window with the sill, the same turning record, glowing star and flickering candle */}
      <div className="dw-pic dw-pic-t">
        <img className="dw-img" src={`${DIMG}/window-t2.webp`} alt="" draggable={false} />
        <WindowSnow tablet />
        <span className="dw-disc dw-disc-t" aria-hidden="true"><span className="dw-disc-flat"><img src={`${DIMG}/vinyl2.webp`} alt="" draggable={false} /></span></span>
        <img className="dw-arm dw-arm-t" src={`${DIMG}/tonearm2.webp`} alt="" draggable={false} />
        <span className="dw-glow dw-star dw-star-t" aria-hidden="true" />
        <span className="dw-glow dw-candle dw-candle-t" aria-hidden="true" />
        <span className="dw-glow dw-candle dw-candle-t2" aria-hidden="true" />
        <span className="dw-glow dw-candle dw-candle-t3" aria-hidden="true" />
        <span className="dw-glow dw-candle dw-candle-t4" aria-hidden="true" />
      </div>
      <div className="dw-text">
        {intro && <p className="dw-intro">{intro}</p>}
        {text.title && <p className="dw-title">{text.title}</p>}
        {/* on a tablet: the Details button right under the title */}
        <button type="button" className="dw-open" onClick={() => setCard(true)}>{text.detailsTitle || "Details"}</button>
      </div>
      {/* on a tablet: the button under the title opens the card (on a phone the star does) */}
      {/* on a phone: the Details button on the wall under the window */}
      <button type="button" className="dw-more" onClick={() => setCard(true)}>{text.detailsTitle || "Details"}</button>
      {/* the invitation card over the window */}
      <div className="dw-card-bg" onClick={() => setCard(false)} aria-hidden={!card}>
        <section className="dw-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={text.title}>
          <button type="button" className="dw-x" onClick={() => setCard(false)} aria-label="Close">×</button>
          {/* the card: who hosts the dinner, when, where (with the map link), the host's own blocks (a heading and a paragraph), and the reply */}
          {text.host && <p className="dw-c-host">Dinner is hosted by <b>{text.host.replace(/^Hosted by /, "")}</b></p>}
          <p className="dw-c-when">{text.when}{text.time ? <> · {text.time.replace(/^at /, "")}</> : null}</p>
          <span className="dw-rule" aria-hidden="true">✦</span>
          {text.place && <p className="dw-c-place">{text.place}</p>}
          {text.address && <p className="dw-c-addr">{text.address}</p>}
          {(text.mapUrl || text.place) && <a className="dw-c-link" href={text.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([text.place, text.address].filter(Boolean).join(", "))}`} target="_blank" rel="noopener noreferrer">{text.directions || "Get location"}</a>}
          {blocks.length > 0 && <span className="dw-rule" aria-hidden="true">✦</span>}
          {blocks.map((d, i) => <div key={i} className="dw-c-detail">{d.label && <p className="dw-c-small">{d.label}</p>}<p className="dw-c-para">{d.text}</p></div>)}
          <span className="dw-rule" aria-hidden="true">✦</span>
          {text.replyBy && <p className="dw-c-by">Please RSVP until {text.replyBy.replace(/^by /, "")}</p>}
          <div className="dw-c-reply-btn"><RsvpForm slug={rsvp?.slug} deadline={rsvp?.deadline ?? ""} maxParty={rsvp?.maxParty ?? 6} contactEmail={rsvp?.email} hostSelector=".dw" triggerClassName="dw-btn" trigger={text.reply} party labels={rsvp?.labels} thanks={{ calendarHref, decor: <Baubles /> }} /></div>
        </section>
      </div>
    </div>
  );
  /* eslint-enable @next/next/no-img-element */
}
