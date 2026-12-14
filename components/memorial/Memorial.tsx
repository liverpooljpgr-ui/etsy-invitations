"use client";

import { useEffect, useRef, useState } from "react";
import { candleCount, lightCandle } from "@/app/[slug]/actions";
import type { Content } from "@/lib/content/schema";
import { photoImgStyle } from "@/lib/photo-crop";
import { postcardDesign } from "@/lib/designs/postcard";
import { CandleCard } from "./CandleCard";

type Props = {
  content: Content;
  template?: string;
  /** the guest link: candles are stored with the invitation; without it (demo, preview) they stay in this browser */
  slug?: string;
  mode?: "public" | "preview";
  /** false: a phone-shaped box (the editor's preview) */
  fill?: boolean;
  /** the card for printing (the PDF copy): the candle is lit, no count and no buttons */
  print?: boolean;
};

const W = 390, H = 844; // the page is designed on a phone; in a box it is drawn at this size and scaled to fit

/** The pet memorial of one invitation: its words and photo, and the candles (shared by all visitors once it is published). */
export function Memorial({ content: c, template, slug, mode = "public", fill = true, print }: Props) {
  const d = postcardDesign(template)!;
  const name = c.couple.first.trim() || d.words.title;
  const key = `candles:${slug ?? d.slug}`;
  const [lit, setLit] = useState(false);
  const [count, setCount] = useState(slug ? 0 : 7);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [sound, setSound] = useState(false); // true while the song plays
  const song = fill && !print ? c.music?.url : undefined; // the editor's small preview and the printed card are silent

  useEffect(() => {
    if (mode === "preview" || print) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this browser
    setLit(localStorage.getItem(`${key}:mine`) === "1");
    if (slug) void candleCount(slug).then(setCount).catch(() => {});
    else setCount(Number(localStorage.getItem(key) ?? 7));
  }, [key, slug, mode, print]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // as wide as the box, and never taller than the window (the whole page stays in sight beside the editor)
    const fit = () => setScale(Math.min(el.clientWidth / W, Math.max(420, window.innerHeight - 170) / H));
    const ro = new ResizeObserver(fit); ro.observe(el); fit();
    window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); };
  }, []);

  // Browsers only allow sound after a tap: the first one anywhere on the page starts the song. The button in the corner stops it.
  useEffect(() => {
    if (!song) return;
    const a = new Audio(song);
    a.loop = true; a.volume = 0.6; a.preload = "none";
    const on = () => setSound(true), off = () => setSound(false);
    a.addEventListener("play", on); a.addEventListener("pause", off);
    audio.current = a;
    const first = (e: Event) => {
      window.removeEventListener("click", first, true);
      if ((e.target as Element).closest?.(".mc-music")) return; // the button does it itself
      if (!(window as Window & { __piSoundOff?: boolean }).__piSoundOff) void a.play().catch(() => {});
    };
    window.addEventListener("click", first, true);
    // the sound switch above the phone in "Preview animation"
    const sw = (e: Event) => { if ((e as CustomEvent).detail === "off") { window.removeEventListener("click", first, true); a.pause(); } else void a.play().catch(() => {}); };
    window.addEventListener("pi-sound", sw);
    return () => { window.removeEventListener("click", first, true); window.removeEventListener("pi-sound", sw); a.pause(); a.removeEventListener("play", on); a.removeEventListener("pause", off); audio.current = null; setSound(false); };
  }, [song]);
  const toggleSound = () => { const a = audio.current; if (!a) return; if (a.paused) void a.play().catch(() => {}); else a.pause(); };

  const light = () => {
    setLit(true); setCount((n) => n + 1);
    if (mode === "preview") return;
    localStorage.setItem(`${key}:mine`, "1");
    if (!slug) { localStorage.setItem(key, String(count + 1)); return; }
    let visitor = localStorage.getItem(`${key}:key`);
    if (!visitor) { visitor = crypto.randomUUID(); localStorage.setItem(`${key}:key`, visitor); }
    void lightCandle(slug, visitor).then((r) => { if (r.ok) setCount(r.count); }).catch(() => {});
  };

  const card = (
    <CandleCard
      art={d.art} design={d.slug} sun={!d.noSun}
      lit={print || lit} count={count} onLight={light} canShare={mode !== "preview"} print={print}
      c={{
        name,
        kind: c.texts.coverIntro,
        dates: c.texts.saveTheDate,
        verse: c.texts.detailsIntro,
        from: c.texts.closing,
        words: { tap: c.texts.czCoverHint, thanks: c.texts.czThanks, lit: c.texts.czClosing, share: c.texts.czReplyButton },
        photo: c.photo?.url || `${d.art}/${d.stampPic}.webp`,
        photoStyle: c.photo ? photoImgStyle(c.photo, 1) : undefined,
      }}
    />
  );
  if (fill) return (
    <>
      <div className="mc-fill">{card}</div>
      {song && (
        <button type="button" className="mc-music" style={{ color: d.colors.accent }} onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "Turn the music off" : "Turn the music on"}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" />
            {!sound && <path d="M3 3l18 18" />}
          </svg>
        </button>
      )}
    </>
  );
  return (
    <div ref={box} className="mc-box" style={{ height: scale ? H * scale : undefined, aspectRatio: scale ? undefined : `${W} / ${H}` }}>
      <div className="mc-scaled" style={{ width: W, height: H, transform: `translateX(-50%) scale(${scale})`, visibility: scale ? undefined : "hidden" }}>{card}</div>
    </div>
  );
}
