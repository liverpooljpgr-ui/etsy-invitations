"use client";

import { useEffect, useRef, useState } from "react";
import type { Content } from "@/lib/content/schema";
import { partyAnimals } from "@/lib/designs/postcard";
import type { CozyScreen } from "@/components/invitation/CozyCity";
import { RsvpForm } from "@/components/invitation/RsvpForm";
import { songStart } from "@/lib/music-library";
import { flipSound } from "./flip-sound";

type Props = {
  content: Content;
  mode?: "public" | "preview";
  calendarHref?: string;
  rsvpSlug?: string;
  /** false: a phone-shaped box (the editor's preview) */
  fill?: boolean;
  /** hold one screen still (editor preview, PDF) */
  screen?: CozyScreen;
};

const ART = partyAnimals.art;
const art = (name: string) => `${ART}/${name}.webp`;
/** a decoration: never read out, never in the way of a tap */
// eslint-disable-next-line @next/next/no-img-element
const Pic = ({ name, cls }: { name: string; cls: string }) => <img className={`pc-art ${cls}`} src={art(name)} alt="" aria-hidden="true" draggable={false} />;

/** the parrot in three layers, so its wings can flap behind the body */
const Parrot = ({ cls }: { cls: string }) => (
  <span className={`pc-art pc-bird ${cls}`}>
    <Pic name="parrot-wing-left" cls="pc-wing pc-wing-l" />
    <Pic name="parrot-wing-right" cls="pc-wing pc-wing-r" />
    <Pic name="parrot-body" cls="pc-bird-body" />
  </span>
);

const parseDate = (iso: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(`${iso}T12:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { timeZone: "UTC", ...o });
  return { month: f({ month: "long" }), short: f({ month: "short" }), weekday: f({ weekday: "long" }), day: f({ day: "numeric" }) };
};

/** one word to a line when it does not fit, so the size follows the longest word */
const longest = (text: string) => Math.max(1, ...text.split(/\s+/).map((w) => w.length));

/** the child's name: every letter its own colour, hopping in turn */
function Name({ text }: { text: string }) {
  let n = 0;
  return (
    <h2 className="pc-name" aria-label={text} style={{ "--size": Math.min(76, 570 / longest(text)) } as React.CSSProperties}>
      {text.split(/\s+/).filter(Boolean).map((w, i) => (
        <span key={i} className="pc-word" aria-hidden="true">
          {Array.from(w).map((ch, k) => { const c = n++; return <b key={k} data-c={c % 6} style={{ "--i": c } as React.CSSProperties}>{ch}</b>; })}
        </span>
      ))}
    </h2>
  );
}

/** the same "random" numbers on the server and in the browser */
const rnd = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

function Confetti() {
  return (
    <div className="pc-confetti" aria-hidden="true">
      {Array.from({ length: 42 }, (_, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={art(`confetti-${i + 1}`)} alt="" style={{ left: `${rnd(i, 1) * 94}%`, width: `calc(${12 + rnd(i, 2) * 18} * var(--u))`, animationDelay: `${0.35 + rnd(i, 3) * 0.9}s`, animationDuration: `${2.2 + rnd(i, 4) * 1.8}s`, "--spin": `${(rnd(i, 5) - 0.5) * 720}deg` } as React.CSSProperties} />
      ))}
    </div>
  );
}

function StampSide({ content: c, mode, onFlip }: { content: Content; mode: "public" | "preview"; onFlip?: () => void }) {
  const t = c.texts;
  const date = parseDate(c.event.date);
  const name = c.couple.first.trim() || (mode === "preview" ? "Name" : "");
  const inner = (
    <>
      <span className="pc-airmail" />
      <span className="pc-post">
        <span className="pc-postmark">
          <span>{date ? `${date.short} ${date.day}` : "Party"}</span>
          <i>party post</i>
        </span>
        <span className="pc-waves" />
        <span className="pc-stamp"><span><Pic name="cake" cls="pc-stamp-art" /></span></span>
      </span>
      {t.coverBottom && <span className="pc-mail-title">{t.coverBottom}</span>}
      <span className="pc-mail-pic"><Parrot cls="pc-mail-bird" /></span>
      <span className="pc-lines">
        {t.venueIntro && <span><small>To:</small> {t.venueIntro}</span>}
        {name && <span><small>From:</small> {name}</span>}
      </span>
      <span className="pc-flip-hint">{t.czCoverHint || "Tap to flip"}</span>
    </>
  );
  return onFlip ? (
    <button type="button" className="pc-mail" onClick={onFlip} aria-label={`${t.coverBottom || "You have an invitation"}. ${t.czCoverHint || "Tap to flip"}`}>{inner}</button>
  ) : (
    <div className="pc-mail">{inner}</div>
  );
}

function PartySide({ content: c, mode, rsvpSlug, calendarHref }: { content: Content; mode: "public" | "preview"; rsvpSlug?: string; calendarHref?: string }) {
  const t = c.texts;
  const ph = mode === "preview";
  const name = c.couple.first.trim() || (ph ? "Name" : "");
  const date = parseDate(c.event.date) ?? (ph ? { month: "Month", weekday: "Day", day: "1" } : null);
  const { venue, address, mapUrl, time } = c.event;
  const query = [venue, address].filter(Boolean).join(", ");
  const directions = mapUrl || (query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : "");
  const replyBy = parseDate(c.rsvp.deadline);
  return (
    <div className="pc-party">
      {/* the scene around the words (its places differ for a phone and a tablet, see postcard.css) */}
      <Pic name="bunting" cls="pc-bunting" />
      <Pic name="balloons-left" cls="pc-balloon-l" />
      <Pic name="balloons-right" cls="pc-balloon-r" />
      <Pic name="fern" cls="pc-fern-l" />
      <Pic name="fern" cls="pc-fern-r" />
      <Pic name="grass-green" cls="pc-grass pc-grass-1" />
      <Pic name="grass-gold" cls="pc-grass pc-grass-2" />
      <Pic name="grass-green" cls="pc-grass pc-grass-3" />
      <Parrot cls="pc-parrot" />
      <span className="pc-art pc-hippo">
        <Pic name="hippo-arm" cls="pc-layer pc-arm" />
        <Pic name="hippo-body" cls="pc-layer" />
      </span>
      <Pic name="elephant" cls="pc-elephant" />
      <span className="pc-art pc-turtle">
        <Pic name="turtle-body" cls="pc-layer" />
        <Pic name="turtle-flame" cls="pc-layer pc-flame" />
      </span>
      <Pic name="tiger" cls="pc-tiger" />
      <span className="pc-art pc-zebra">
        <Pic name="zebra-body" cls="pc-layer" />
        <Pic name="zebra-gum" cls="pc-layer pc-gum" />
      </span>
      <div className="pc-text">
        {t.coverIntro && <p className="pc-kicker">{t.coverIntro}</p>}
        <h1 className="pc-title" style={{ "--size": Math.min(54, 360 / longest(t.headline)) } as React.CSSProperties}>{t.headline.split(/\s+/).filter(Boolean).map((w, i) => <span key={i} className="pc-word">{w} </span>)}</h1>
        {t.saveTheDate && <p className="pc-join">{t.saveTheDate}</p>}
        {name && <Name text={name} />}
        {t.closing && <p className="pc-age">{t.closing}</p>}
        {date && (
          <div className="pc-date">
            <p className="pc-month">{date.month}</p>
            <div>
              <span>{date.weekday}</span>
              <b>{date.day}</b>
              <span>{time}</span>
            </div>
          </div>
        )}
        {(venue || address) && (
          <p className="pc-place">
            {venue && <strong>{venue}</strong>}
            {address}
          </p>
        )}
        <div className="pc-actions">
          {directions && <a className="pc-btn pc-btn-dir" href={directions} target="_blank" rel="noopener noreferrer">Get directions</a>}
          <RsvpForm slug={ph ? undefined : rsvpSlug} deadline={c.rsvp.deadline} maxParty={c.rsvp.maxParty} contactEmail={c.rsvp.email} hostSelector=".pc" triggerClassName="pc-btn pc-btn-rsvp" trigger="RSVP" party labels={{ food: t.rsvpFoodLabel }} thanks={thanksOf(c, calendarHref)} />
        </div>
        {(replyBy || t.czPhone) && (
          <p className="pc-replyby">{[replyBy && `Please reply by ${replyBy.month} ${replyBy.day}`, t.czPhone && `or text ${t.czPhone}`].filter(Boolean).join(" ")}</p>
        )}
      </div>
    </div>
  );
}

const thanksOf = (c: Content, calendarHref?: string) => ({
  calendarHref: c.showCalendar ? calendarHref : undefined,
  yes: c.texts.czThanks || "Hooray! We can't wait to party with you.",
  no: c.texts.czThanksNo || "We will miss you! Thank you for letting us know.",
  decor: <Pic name="cupcake-bunny" cls="pc-thanks-art" />,
});

export function Postcard({ content, mode = "public", calendarHref, rsvpSlug, fill = true, screen }: Props) {
  const [flipped, setFlipped] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [sound, setSound] = useState(true); // what the guest wants: the button is there from the stamp side on
  const music = content.music;

  const play = () => { audio.current?.play().catch(() => setSound(false)); };
  function flip() {
    if (flipped) return;
    setFlipped(true);
    const quiet = !sound || !!(window as Window & { __piSoundOff?: boolean }).__piSoundOff; // the guest's button or the preview's sound switch
    if (!quiet) flipSound();
    if (!music) return;
    const a = new Audio(music.url); // browsers only allow sound after a tap, so it starts with the flip
    const start = songStart(music.url);
    a.loop = !start;
    a.volume = 0.6;
    if (start) { a.currentTime = start; a.addEventListener("ended", () => { a.currentTime = start; void a.play(); }); }
    audio.current = a;
    if (!quiet) play();
    else setSound(false);
  }
  function toggleSound() {
    const next = !sound;
    setSound(next);
    if (next) play(); else audio.current?.pause();
  }
  useEffect(() => () => { audio.current?.pause(); audio.current = null; }, []);
  // the sound switch above the phone in "Preview animation"
  useEffect(() => {
    const on = (e: Event) => { const off = (e as CustomEvent).detail === "off"; setSound(!off); if (off) audio.current?.pause(); else audio.current?.play().catch(() => setSound(false)); };
    window.addEventListener("pi-sound", on);
    return () => window.removeEventListener("pi-sound", on);
  }, []);

  const cls = `pc${fill ? " pc-fill" : " pc-box"}`;

  if (screen) {
    return (
      <div className={`${cls} pc-still`}>
        <div className="pc-card">
          <div className={`pc-face${screen === "cover" ? "" : " pc-face-party"}`}>
            {screen === "cover" ? <StampSide content={content} mode={mode} /> : <PartySide content={content} mode={mode} calendarHref={calendarHref} />}
          </div>
        </div>
        {screen === "rsvp" && (
          <div className="rsvp-bg"><div className="rsvp-sheet">
            <RsvpForm inline party deadline={content.rsvp.deadline} maxParty={content.rsvp.maxParty} contactEmail={content.rsvp.email} labels={{ food: content.texts.rsvpFoodLabel }} />
          </div></div>
        )}
      </div>
    );
  }

  return (
    <div className={cls} data-flipped={flipped || undefined}>
      <noscript>
        <style>{`.pc .pc-card{transform:none!important;animation:none!important}.pc .pc-face-mail{display:none}.pc .pc-face-party{transform:none!important}`}</style>
      </noscript>
      <div className="pc-card">
        <div className="pc-face pc-face-mail" inert={flipped}><StampSide content={content} mode={mode} onFlip={flip} /></div>
        <div className="pc-face pc-face-party" inert={!flipped}><PartySide content={content} mode={mode} rsvpSlug={rsvpSlug} calendarHref={calendarHref} /></div>
      </div>
      {flipped && <Confetti />}
      {music && (
        <button type="button" className="music-btn" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "Turn the music off" : "Turn the music on"}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" />
            {!sound && <path d="M3 3l18 18" />}
          </svg>
        </button>
      )}
    </div>
  );
}
