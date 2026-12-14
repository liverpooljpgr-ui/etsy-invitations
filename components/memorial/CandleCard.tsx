"use client";

import { useRef, useState } from "react";
import "./candle-card.css";

export type MemorialContent = {
  name: string;
  dates: string; // "2011 – 2025"
  kind?: string; // "In loving memory of"
  verse: string;
  photo: string; // the pet's photo; it sits round in the sun
  photoStyle?: React.CSSProperties; // the host's crop of it
  from?: string; // "Love always, the Miller family"
  /** the page's own lines, when the host rewrites them (in any language); empty keeps the English */
  words?: { tap?: string; thanks?: string; lit?: string; share?: string };
};

type Props = {
  c: MemorialContent;
  art: string; // the folder of the design's pictures
  design: string; // its slug: the sky and the colours are picked by it in candle-card.css
  lit: boolean;
  count: number;
  onLight: () => void;
  /** false: the photo stands without the sunburst */
  sun?: boolean;
  /** false in the editor's preview: nothing is shared from there */
  canShare?: boolean;
  /** the printed card: the candle is lit, without the count and the share button, and nothing moves */
  print?: boolean;
};

/**
 * The pet memorial page: a pastel cloudy sky, a golden sun behind the pet's photo, the name and years, a few words, and a
 * candle on a cloud that every visitor can light. The count and the lighting come from outside (components/memorial/Memorial).
 */
export function CandleCard({ c, art, design, sun = true, lit, count, onLight, canShare = true, print }: Props) {
  const [glow, setGlow] = useState(false); // the moment of lighting: a warm bloom
  const [shared, setShared] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const light = () => {
    if (lit) return;
    setGlow(true); onLight();
    clearTimeout(timer.current); timer.current = setTimeout(() => setGlow(false), 1600);
  };

  const share = async () => {
    if (!canShare) return;
    const data = { title: `${c.kind ?? ""} ${c.name}`.trim(), url: window.location.href.replace(/\?bare=1$/, "") }; // a demo inside the tablet frame shares its own address
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(data.url);
      setShared("Link copied");
    } catch { /* the guest closed the share sheet */ }
    setTimeout(() => setShared(""), 2200);
  };

  return (
    <main className={`mc ${lit ? "mc-lit" : ""} ${glow ? "mc-bloom" : ""} ${print ? "mc-print" : ""}`} data-design={design}>
      <div className="mc-stars" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 7) % 100}%`, top: `${(i * 53 + 3) % 96}%`, animationDelay: `${(i % 9) * -0.7}s`, scale: String(0.55 + ((i * 7) % 5) / 7) }} />)}</div>
      <div className="mc-rise" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ left: `${(i * 41 + 5) % 97}%`, bottom: `${(i * 29 + 3) % 40}%`, animationDelay: `${((i * 13) % 60) / -10}s`, animationDuration: `${4.5 + (i % 5)}s`, scale: String(0.5 + ((i * 7) % 6) / 8) }} />)}</div>
      <div className="mc-col">
        <p className="mc-kicker">{c.kind}</p>
        <div className="mc-sunbox">
          {sun && <span className="mc-glow" aria-hidden="true" />}
          {sun && <span className="mc-rays" aria-hidden="true"><img className="mc-sun" src={`${art}/sun.webp`} alt="" /><img className="mc-sun mc-sun2" src={`${art}/sun.webp`} alt="" /></span>}
          <span className="mc-photo"><img src={c.photo} alt={c.name} style={c.photoStyle} /></span>
        </div>
        <h1 className="mc-name">{c.name}</h1>
        {c.dates && <p className="mc-dates">{c.dates}</p>}
        {c.verse && <p className="mc-verse">{c.verse}</p>}
        {c.from && <p className="mc-from">{c.from}</p>}

        <button type="button" className="mc-candle" onClick={light} aria-pressed={lit} aria-label={lit ? `Your candle for ${c.name} is lit` : `Light a candle for ${c.name}`}>
          <span className="mc-halo" aria-hidden="true" />
          <img className="mc-body" src={`${art}/candle.webp`} alt="" aria-hidden="true" />
          <span className="mc-flame" aria-hidden="true"><img src={`${art}/flame.webp`} alt="" /></span>
        </button>
        <p className="mc-hint">{lit ? c.words?.thanks || "Thank you for remembering" : c.words?.tap || "Tap the candle to light it"}</p>
        {!print && <p className="mc-count"><span>{count}</span> {c.words?.lit || (count === 1 ? "candle lit for" : "candles lit for")} {c.name}</p>}

        {!print && <button type="button" className="mc-share" onClick={share}>{shared || c.words?.share || "Share this memorial"}</button>}
      </div>
    </main>
  );
}
