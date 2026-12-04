"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BrownCardFace } from "./BrownCard";
import { RoomScene } from "./RoomScene";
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
/** the string of lights over the tablet's door (percent of its picture) */
const BULBS_T: number[][] = [[2.39,20.9],[5.96,20.93],[8.7,20.6],[12.72,19.58],[17.36,16.38],[27.03,18.12],[31.5,19.7],[41.56,19.49],[46.37,17.9],[49.7,15.7],[54.12,17.46],[58.2,19.1],[63.18,19.97],[68.21,19.74],[72.6,18.46],[75.45,17.3],[83.63,17.89],[86.6,19.45],[89.7,20.37]];
const BULBS: number[][] = [[50.08,18.02],[48.97,18.33],[80.36,19.39],[54.72,19.81],[45.35,20.11],[22.15,20.44],[76.84,20.72],[59.08,21.33],[39.8,21.82],[27.53,21.94],[71.6,21.96],[33.49,22.28],[65.57,22.29]];

/** two soft knocks on the door, made in the browser: a low wooden thump with a short click on top */
export function knock() {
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
      {/* two pictures of the same doorway: the phone's (tall) and the tablet's (3:4); the stylesheet shows the one that fits the screen */}
      {([false, true] as const).map((tab) => (
      <button key={String(tab)} type="button" className={tab ? "dc-pic dc-pic-t" : "dc-pic dc-pic-p"} onClick={open} aria-label={hint} disabled={phase !== "idle"}>
        {/* inside the house, seen through the doorway when the door opens: warm light */}
        <span className="dc-inside" aria-hidden="true" />
        <img className="dc-scene" src={`${DIMG}/${tab ? "scene-t" : "scene"}.webp`} alt="" draggable={false} />
        <span className="dc-glow dc-lamp dc-lamp-l" aria-hidden="true" />
        <span className="dc-glow dc-lamp dc-lamp-r" aria-hidden="true" />
        <span className="dc-bulbs" aria-hidden="true">
          {(tab ? BULBS_T : BULBS).map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${(i * 0.53) % 2.4}s`, animationDuration: `${1.4 + ((i * 7) % 5) * 0.2}s` }} />)}
        </span>
        <span className="dc-leaf" aria-hidden="true">
          {/* the door's thickness: its free edge, seen as it swings open, and a back face */}
          <span className="dc-leaf-edge" />
          <span className="dc-leaf-back" />
          <img className="dc-leaf-img" src={`${DIMG}/${tab ? "leaf-t" : "leaf"}.webp`} alt="" draggable={false} />
          <span className="dc-leaf-shade" />
          <span className="dc-glow dc-fan" />
          <img className="dc-wreath" src={`${DIMG}/wreath2.webp`} alt="" draggable={false} />
        </span>
        <span className="dc-cast" aria-hidden="true" />
        <span className="dc-spill" aria-hidden="true" />
      </button>
      ))}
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
export function DoorWindow({ text, rsvp, calendarHref, card: cardProp, blocks = [], phone = "", thanksPreview = false, rsvpPreview = false, thanksText, cardOnly = false, room = false }: { /** Christmas Brown Door: the living room behind the words, instead of the window */ room?: boolean; /** the editor's preview of the reply form (the card turned round) */ rsvpPreview?: boolean; /** the editor's preview of the card screens: the words on the wall behind are not repeated */ cardOnly?: boolean; blocks?: { label: string; text: string }[]; phone?: string; /** the editor's preview of the thank-you card */ thanksPreview?: boolean; thanksText?: { yes: string; no: string }; text: StreetText; rsvp?: { slug?: string; deadline: string; maxParty: number; email?: string; labels?: RsvpLabels }; calendarHref?: string; card?: boolean }) {
  const [card, setCard] = useState(!!cardProp);
  useEffect(() => { if (cardProp !== undefined) setCard(cardProp); }, [cardProp]);
  const [flip, setFlip] = useState(false); // the card turned round: the reply form on its back
  useEffect(() => { if (!card) { const t = setTimeout(() => setFlip(false), 450); return () => clearTimeout(t); } }, [card]);
  useEffect(() => { setFlip(thanksPreview || rsvpPreview); }, [thanksPreview, rsvpPreview]);
  const close = () => setCard(false);
  // after a reply the card says so instead of "Reply now" (remembered on this phone for this invitation)
  const sentKey = `rsvp-sent:${rsvp?.slug ?? "preview"}`;
  const [sent, setSent] = useState(false);
  useEffect(() => { try { if (rsvp?.slug && localStorage.getItem(sentKey)) setSent(true); } catch { /* no storage: it is only a reminder */ } }, [sentKey, rsvp?.slug]);
  const onSent = () => { setSent(true); try { if (rsvp?.slug) localStorage.setItem(sentKey, "1"); } catch { /* no storage */ } };
  // the card always fits the screen, whatever its size: when the screen is too small for it, the whole card is scaled down (no scroll inside it)
  const root = useRef<HTMLDivElement>(null);
  const flipEl = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const r = root.current, fl = flipEl.current;
    if (!r || !fl) return;
    const fit = () => {
      fl.style.zoom = "1"; fl.style.width = ""; fl.setAttribute("data-fit", "");
      const faces = Array.from(fl.children) as HTMLElement[];
      const natural = () => Math.max(...faces.map((f) => f.scrollHeight));
      const nat = natural();
      const base = r.clientWidth < 560 || r.clientWidth < r.clientHeight * 0.6 ? 342 : room ? 600 : 430; // the card's design width: a phone-shaped screen / a tablet-shaped one
      // some wall is left all round the card (6% of the width at the sides, 6% of the height above and below, at least 28 px: the same as the stylesheet)
      const z = Math.min(1, (r.clientHeight - 2 * Math.max(28, r.clientHeight * 0.06)) / nat, (r.clientWidth - 2 * r.clientWidth * 0.06) / base);
      if (room && base === 342) {
        // Christmas Brown Door on a phone: a wider card, nearly the whole screen across; on a short screen it is drawn wider still, so that
        // scaled down to the height it keeps that width
        const avail = r.clientHeight - 2 * Math.max(16, r.clientHeight * 0.025), across = r.clientWidth * 0.93;
        fl.style.width = "366px";
        const wide = Math.min(450, Math.max(366, across / Math.min(1, avail / natural())));
        fl.style.width = `${wide}px`;
        fl.style.zoom = String(Math.max(0.5, Math.min(1, avail / natural(), across / wide)));
        return;
      }
      fl.style.zoom = String(Math.max(0.5, z));
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(r);
    return () => ro.disconnect();
  }, [flip, sent, card, blocks.length, text.place, text.address]);
  const intro = text.intro;
  /* eslint-disable @next/next/no-img-element */
  return (
    <div ref={root} className={room ? "dw br" : "dw"} data-card={card ? "open" : undefined} data-cardonly={cardOnly ? "" : undefined}>
      {room ? (
        <RoomScene words={text.find} onOpen={() => setCard(true)} />
      ) : (<>
      {/* on a phone the picture sits in a band between the words above and the button below, so both always stand on the plain wall, never over the picture */}
      <div className="dw-band">
      <div className="dw-pic dw-pic-p">
        <img className="dw-img" src={`${DIMG}/window-m2.webp`} alt="" draggable={false} />
        <WindowSnow />
        {/* the record turns on the turntable (made round, turned, then flattened back to the turntable's angle); the tonearm rests over it */}
        <span className="dw-disc" aria-hidden="true"><span className="dw-disc-flat"><img src={`${DIMG}/vinyl2.webp`} alt="" draggable={false} /></span></span>
        <img className="dw-arm" src={`${DIMG}/tonearm2.webp`} alt="" draggable={false} />
        <span className="dw-glow dw-star" aria-hidden="true" />
        <span className="dw-glow dw-candle" aria-hidden="true" />
      </div>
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
      </>)}
      {!room && (<>
      <div className="dw-text">
        {intro && <p className="dw-intro">{intro}</p>}
        {text.title && <p className="dw-title">{text.title}</p>}
        {/* on a tablet: the Details button right under the title */}
        <button type="button" className="dw-open" onClick={() => setCard(true)}>{text.detailsTitle || "Details"}</button>
      </div>
      {/* on a tablet: the button under the title opens the card (on a phone the star does) */}
      {/* on a phone: the Details button on the wall under the window */}
      <button type="button" className="dw-more" onClick={() => setCard(true)}>{text.detailsTitle || "Details"}</button>
      </>)}
      {/* the invitation card over the window */}
      <div className="dw-card-bg" onClick={close} aria-hidden={!card}>
        {/* the card turns round on "Reply now": the details on the front, the reply form on the back (both the same size) */}
        <div ref={flipEl} className="dw-flip" data-flip={flip ? "back" : undefined} onClick={(e) => e.stopPropagation()}>
        {room ? (
          <section className="dw-card dw-front bf" role="dialog" aria-label={text.title} aria-hidden={flip}>
            <button type="button" className="dw-x" onClick={close} aria-label="Close">×</button>
            <BrownCardFace text={text} blocks={blocks}>
              {sent ? (
                <p className="dw-c-sent">Your answer was sent.{phone && <><br />If needed, contact the host {phone.includes("@") ? "by email" : "by number"} <a href={phone.includes("@") ? `mailto:${phone}` : `tel:${phone.replace(/[^+0-9]/g, "")}`}>{phone}</a></>}</p>
              ) : (
                <div className="dw-c-reply-btn"><button type="button" className="dw-btn" onClick={() => setFlip(true)}>{text.reply || "Reply now"}</button></div>
              )}
            </BrownCardFace>
          </section>
        ) : (
        <section className="dw-card dw-front" role="dialog" aria-label={text.title} aria-hidden={flip}>
          <button type="button" className="dw-x" onClick={close} aria-label="Close">×</button>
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
          {sent ? (
            <p className="dw-c-sent">Your answer was sent.{phone && <><br />If needed, contact the host {phone.includes("@") ? "by email" : "by number"} <a href={phone.includes("@") ? `mailto:${phone}` : `tel:${phone.replace(/[^+0-9]/g, "")}`}>{phone}</a></>}</p>
          ) : (
            <div className="dw-c-reply-btn"><button type="button" className="dw-btn" onClick={() => setFlip(true)}>{text.reply || "Reply now"}</button></div>
          )}
        </section>
        )}
        <section className="dw-card dw-back" role="dialog" aria-label="Reply to the invitation" aria-hidden={!flip}>
          <button type="button" className="dw-x" onClick={close} aria-label="Close">×</button>
          <button type="button" className="dw-turn" onClick={() => setFlip(false)}>← Details</button>
          <RsvpForm inline noFood slug={rsvp?.slug} deadline={rsvp?.deadline ?? ""} maxParty={rsvp?.maxParty ?? 6} contactEmail={phone || rsvp?.email} party labels={{ ...rsvp?.labels, message: "A message to the host" }} thanks={{ calendarHref, decor: room ? undefined : <Baubles />, onSent, yes: thanksText?.yes, no: thanksText?.no, demo: thanksPreview }} />
        </section>
        </div>
      </div>
    </div>
  );
  /* eslint-enable @next/next/no-img-element */
}
