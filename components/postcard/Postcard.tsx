"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Content } from "@/lib/content/schema";
import { POSTCARD_DESIGNS, postcardDesign, SLOTS, type Motion, type PostcardDesign, type SlotPiece } from "@/lib/designs/postcard";
import type { CozyScreen } from "@/components/invitation/CozyCity";
import { RsvpForm } from "@/components/invitation/RsvpForm";
import { songStart } from "@/lib/music-library";
import { flipSound } from "./flip-sound";
import { Memorial } from "@/components/memorial/Memorial";

type Props = {
  content: Content;
  mode?: "public" | "preview";
  calendarHref?: string;
  rsvpSlug?: string;
  /** false: a phone-shaped box (the editor's preview) */
  fill?: boolean;
  /** hold one screen still (editor preview, PDF) */
  screen?: CozyScreen;
  /** the card for printing (5 x 7 inches): the party side without the buttons and the reply-by line */
  print?: boolean;
  /** which postcard to paint */
  template?: string;
};

/** a decoration: never read out, never in the way of a tap */
const Img = ({ src, cls, style }: { src: string; cls: string; style?: React.CSSProperties }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={`pc-art ${cls}`} src={src} style={style} alt="" aria-hidden="true" draggable={false} />
);
const art = (d: PostcardDesign, name: string) => `${d.art}/${name}.webp`;

/** a movement as a class and the numbers it reads (postcard.css) */
const motion = (m?: Motion) => ({
  cls: m ? `pc-m-${m.type}` : "",
  style: m ? ({ transformOrigin: m.origin, "--dur": m.seconds && `${m.seconds}s`, "--delay": m.delay && `${m.delay}s`, "--from": m.from !== undefined ? `${m.from}deg` : undefined, "--to": m.to !== undefined ? `${m.to}deg` : undefined } as React.CSSProperties) : undefined,
});

/** one picture or a stack of layers, put in its slot */
function Art({ design, piece, cls }: { design: PostcardDesign; piece: SlotPiece; cls: string }) {
  const m = motion(piece.motion);
  const classes = `${cls} ${m.cls}${piece.flip ? " pc-flip" : ""}`;
  const style = { ...m.style, "--k": piece.size, translate: piece.x || piece.y ? `${piece.x ?? 0}px ${piece.y ?? 0}px` : undefined } as React.CSSProperties;
  if (!("layers" in piece)) return <Img src={art(design, piece.pic)} cls={classes} style={style} />;
  return (
    <span className={`pc-art ${classes}`} style={{ ...style, aspectRatio: piece.ratio }}>
      {piece.layers.map((l) => {
        const lm = motion(l.motion), src = art(design, l.pic);
        // a glint is not a picture of its own: a shine seen only through the picture's shape
        if (l.motion?.type === "glint") return <span key={l.pic} className={`pc-art pc-layer ${lm.cls}`} style={{ ...lm.style, maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` }} aria-hidden="true" />;
        return <Img key={l.pic} src={src} cls={`pc-layer ${lm.cls}`} style={lm.style} />;
      })}
    </span>
  );
}

/** the colours and fonts of the design, for the stylesheet */
const look = ({ colors: c, fonts, sprinkles }: PostcardDesign) => ({
  "--accent": c.accent, "--second": c.second, "--line": c.line, "--mark": c.mark, "--ink": c.ink, "--paper": c.paper, "--card": c.card, "--backdrop": c.backdrop, "--stamp": c.stamp,
  ...Object.fromEntries(c.letters.map((v, i) => [`--l${i}`, v])),
  "--f-display": fonts.display, "--f-hand": fonts.hand, "--f-body": fonts.body, "--f-name": fonts.name ?? fonts.display,
  "--sprinkles": sprinkles ? `url(${sprinkles})` : "none",
}) as React.CSSProperties;

const parseDate = (iso: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(`${iso}T12:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { timeZone: "UTC", ...o });
  return { month: f({ month: "long" }), short: f({ month: "short" }), weekday: f({ weekday: "long" }), day: f({ day: "numeric" }) };
};

/** the reply-by day is over everywhere in the world (the moment the form closes) */
const isOver = (deadline: string) => Date.now() > Date.parse(`${deadline}T12:00:00Z`) + 24 * 3600 * 1000;

/** one word to a line when it does not fit, so the size follows the longest word */
const longest = (text: string) => Math.max(1, ...text.split(/\s+/).map((w) => w.length));

/**
 * The child's name: every letter its own colour, hopping in turn. A long name is made smaller until it fits the width of the words:
 * it is measured, because letters differ so much ("Wilhelmina" against "Lily"). Several names stay on one line unless that
 * would make them tiny; then each takes its own line.
 */
function Name({ text, joined }: { text: string; joined?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const el = ref.current, box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      el.style.removeProperty("--fit");
      delete el.dataset.stack;
      const room = box.clientWidth * (parseFloat(getComputedStyle(el).getPropertyValue("--room")) || 1); // a design with pictures beside the name leaves it less
      let k = room / el.offsetWidth;
      if (k < 0.6 && el.childElementCount > 1) { el.dataset.stack = ""; k = room / el.offsetWidth; }
      if (k < 1) el.style.setProperty("--fit", String(k * 0.98));
    };
    fit();
    let live = true;
    void document.fonts.ready.then(() => live && fit()); // the letters have their real widths once the font has come
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    return () => { live = false; watch.disconnect(); };
  }, [text]);
  let n = 0;
  return (
    <h2 ref={ref} className="pc-name" aria-label={text} style={{ "--size": Math.min(76, 570 / longest(text)) } as React.CSSProperties}>
      {text.split(/\s+/).filter(Boolean).map((w, i) => (
        <span key={i} className="pc-word" aria-hidden="true">
          {joined ? w : Array.from(w).map((ch, k) => { const c = n++; return <b key={k} data-c={c % 6} style={{ "--i": c } as React.CSSProperties}>{ch}</b>; })}
        </span>
      ))}
    </h2>
  );
}

/** the big title of a design that keeps it on one line: measured, and made smaller until it fits the width of the words */
function useOneLine(title: React.RefObject<HTMLHeadingElement | null>, on: boolean | undefined, text: string) {
  useLayoutEffect(() => {
    const el = title.current, box = el?.parentElement;
    if (!on || !el || !box) return;
    const fit = () => {
      el.style.removeProperty("--title-fit");
      const k = box.clientWidth / el.offsetWidth;
      if (k < 1) el.style.setProperty("--title-fit", String(k * 0.98));
    };
    fit();
    let live = true;
    void document.fonts.ready.then(() => live && fit());
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    return () => { live = false; watch.disconnect(); };
  }, [on, text]);
}

/** the same "random" numbers on the server and in the browser */
const rnd = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

function Confetti({ design }: { design: PostcardDesign }) {
  return (
    <div className="pc-confetti" aria-hidden="true">
      {Array.from({ length: design.confetti.count }, (_, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={`${design.confetti.base}${i + 1}.webp`} alt="" style={{ left: `${rnd(i, 1) * 94}%`, width: `calc(${12 + rnd(i, 2) * 18} * var(--u))`, animationDelay: `${0.35 + rnd(i, 3) * 0.9}s`, animationDuration: `${2.2 + rnd(i, 4) * 1.8}s`, "--spin": `${(rnd(i, 5) - 0.5) * 720}deg` } as React.CSSProperties} />
      ))}
    </div>
  );
}

/** small things drifting upwards, mostly along the sides so they stay clear of the words; they are not there on a still card */
function Rising({ design }: { design: PostcardDesign }) {
  const { rising } = design;
  if (!rising) return null;
  return (
    <div className="pc-rising" aria-hidden="true">
      {Array.from({ length: rising.count }, (_, i) => {
        const side = rnd(i, 6) * 26;
        const seconds = 7 + rnd(i, 2) * 7;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={art(design, rising.pic)} alt="" style={{ left: `${(i % 2 ? 70 + side : side).toFixed(2)}%`, width: `calc(${(7 + rnd(i, 3) * 15).toFixed(2)} * var(--u))`, animationDuration: `${seconds.toFixed(2)}s`, animationDelay: `${(-rnd(i, 4) * seconds).toFixed(2)}s`, "--drift": `${((rnd(i, 5) - 0.5) * 40).toFixed(1)}px` } as React.CSSProperties} />
        );
      })}
    </div>
  );
}

function StampSide({ design, content: c, mode, onFlip }: { design: PostcardDesign; content: Content; mode: "public" | "preview"; onFlip?: () => void }) {
  const t = c.texts;
  const date = parseDate(c.event.date);
  const name = c.couple.first.trim() || (mode === "preview" ? "Name" : "");
  const inner = (
    <>
      <span className="pc-airmail" />
      <span className="pc-post">
        <span className="pc-postmark">
          <span>{date ? `${date.short} ${date.day}` : "Party"}</span>
          <i>{design.words.postmark}</i>
        </span>
        <span className="pc-waves" />
        <span className="pc-stamp"><span><Img src={art(design, design.stampPic)} cls="pc-stamp-art" /></span></span>
      </span>
      {t.coverBottom && <span className="pc-mail-title">{t.coverBottom}</span>}
      <span className="pc-mail-pic"><Art design={design} piece={design.hero} cls="pc-hero" /></span>
      <span className="pc-lines">
        {t.venueIntro && <span><small>To:</small> {t.venueIntro}</span>}
        {name && <span><small>From:</small> {name}</span>}
      </span>
      <span className="pc-flip-hint">{t.czCoverHint || design.words.hint}</span>
    </>
  );
  return onFlip ? (
    <button type="button" className="pc-mail" onClick={onFlip} aria-label={`${t.coverBottom || "You have an invitation"}. ${t.czCoverHint || design.words.hint}`}>{inner}</button>
  ) : (
    <div className="pc-mail">{inner}</div>
  );
}

/**
 * Long details (a long venue, a long address, a name on two lines) would push the words down into the pictures along the bottom.
 * A design says how much it keeps for them (--foot in postcard.css, in 1/390 of a phone's width); the words are then made
 * a little smaller, step by step, until they end above it. Without --foot nothing is touched.
 */
function useRoomForTheFoot(words: React.RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const el = words.current, party = el?.parentElement;
    if (!el || !party) return;
    const fit = () => {
      el.style.removeProperty("--squeeze");
      const foot = parseFloat(getComputedStyle(party).getPropertyValue("--foot"));
      if (!foot) return;
      const limit = party.clientHeight - foot * Math.min(party.clientWidth / 390, party.clientHeight / 740);
      for (let k = 0.97; k >= 0.76 && el.offsetTop + el.offsetHeight > limit; k -= 0.03) el.style.setProperty("--squeeze", k.toFixed(2));
    };
    fit();
    let live = true;
    void document.fonts.ready.then(() => live && fit());
    const watch = new ResizeObserver(fit);
    watch.observe(party);
    return () => { live = false; watch.disconnect(); };
  });
}

function PartySide({ design, content: c, mode, rsvpSlug, calendarHref, print }: { print?: boolean; design: PostcardDesign; content: Content; mode: "public" | "preview"; rsvpSlug?: string; calendarHref?: string }) {
  const t = c.texts;
  const ph = mode === "preview";
  const name = c.couple.first.trim() || (ph ? "Name" : "");
  const date = parseDate(c.event.date) ?? (ph ? { month: "Month", weekday: "Day", day: "1" } : null);
  const { venue, address, mapUrl, time } = c.event;
  const query = [venue, address].filter(Boolean).join(", ");
  const directions = mapUrl || (query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : "");
  const replyBy = parseDate(c.rsvp.deadline);
  const closed = !ph && !!replyBy && isOver(c.rsvp.deadline);
  const words = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useOneLine(title, design.titleOnOneLine, t.headline);
  useRoomForTheFoot(words);
  const contacts = [t.czPhone && `text ${t.czPhone}`, c.rsvp.email && `email ${c.rsvp.email}`].filter(Boolean).join(" or ");
  return (
    <div className="pc-party">
      {/* the scene around the words: the design fills the slots, the layout places them (postcard.css) */}
      {SLOTS.map((slot) => { const piece = design.scene[slot]; return piece && <Art key={slot} design={design} piece={piece} cls={`pc-slot pc-${slot}`} />; })}
      <Rising design={design} />
      <div ref={words} className="pc-text">
        {t.coverIntro && <p className="pc-kicker">{t.coverIntro}</p>}
        <h1 ref={title} className={`pc-title${design.titleOnOneLine ? " pc-title-line" : ""}`} style={{ "--size": Math.min(54, 360 / longest(t.headline)) } as React.CSSProperties}>{t.headline.split(/\s+/).filter(Boolean).map((w, i) => <span key={i} className="pc-word">{w} </span>)}</h1>
        {t.saveTheDate && <p className="pc-join">{t.saveTheDate}</p>}
        {name && <Name text={name} joined={design.script} />}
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
        {!print && (
          <>
            <div className="pc-actions">
              {directions && <a className="pc-btn pc-btn-dir" href={directions} target="_blank" rel="noopener noreferrer">Get directions</a>}
              <RsvpForm slug={ph ? undefined : rsvpSlug} deadline={c.rsvp.deadline} maxParty={c.rsvp.maxParty} contactEmail={c.rsvp.email || t.czPhone} hostSelector=".pc" triggerClassName="pc-btn pc-btn-rsvp" trigger="RSVP" party labels={{ food: t.rsvpFoodLabel }} thanks={thanksOf(design, c, calendarHref)} />
            </div>
            {replyBy && (
              <p className="pc-replyby" suppressHydrationWarning>{closed ? `Replies are closed${contacts ? `. Please ${contacts}` : ""}` : `Please reply by ${replyBy.month} ${replyBy.day}`}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const thanksOf = (design: PostcardDesign, c: Content, calendarHref?: string) => ({
  calendarHref: c.showCalendar ? calendarHref : undefined,
  yes: c.texts.czThanks || design.words.thanksYes,
  no: c.texts.czThanksNo || design.words.thanksNo,
  decor: <Img src={art(design, design.thanksPic)} cls="pc-thanks-art" />,
});

/** The postcard family's page: a flipping card, or the pet memorial (which has its own page and no screens). */
export function Postcard(props: Props) {
  if (postcardDesign(props.template)?.memorial) return <Memorial content={props.content} template={props.template} slug={props.rsvpSlug} mode={props.mode} fill={props.fill} print={props.print} />;
  return <FlipPostcard {...props} />;
}

function FlipPostcard({ content, mode = "public", calendarHref, rsvpSlug, fill = true, screen, template, print }: Props) {
  const design = postcardDesign(template) ?? POSTCARD_DESIGNS[0];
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

  // the colour of the browser's own bars (Safari tints them from the page): the backdrop while the card is closed, the card's white once it has turned
  useEffect(() => {
    if (!fill || screen) return;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const made = !meta, before = meta?.content;
    if (!meta) { meta = document.createElement("meta"); meta.name = "theme-color"; document.head.appendChild(meta); }
    meta.content = flipped ? design.colors.card : design.colors.backdrop;
    return () => { if (made) meta.remove(); else if (before !== undefined) meta.content = before; };
  }, [fill, screen, flipped, design]);

  const cls = `pc${fill ? " pc-fill" : " pc-box"}${design.script ? " pc-script" : ""}`;

  if (screen) {
    return (
      <div className={`${cls} pc-still${print ? " pc-print" : ""}`} style={look(design)} data-design={design.slug}>
        <div className="pc-card">
          <div className={`pc-face${screen === "cover" ? "" : " pc-face-party"}`}>
            {screen === "cover" ? <StampSide design={design} content={content} mode={mode} /> : <PartySide design={design} content={content} mode={mode} calendarHref={calendarHref} print={print} />}
          </div>
        </div>
        {(screen === "rsvp" || screen === "thanks") && (
          <div className="rsvp-bg"><div className="rsvp-sheet">
            <RsvpForm key={screen} inline party deadline={content.rsvp.deadline} maxParty={content.rsvp.maxParty} contactEmail={content.rsvp.email} labels={{ food: content.texts.rsvpFoodLabel }} thanks={screen === "thanks" ? { ...thanksOf(design, content, calendarHref), demo: true } : undefined} />
          </div></div>
        )}
      </div>
    );
  }

  return (
    <div className={cls} style={look(design)} data-design={design.slug} data-flipped={flipped || undefined}>
      <noscript>
        <style>{`.pc .pc-card{transform:none!important;animation:none!important}.pc .pc-face-mail{display:none}.pc .pc-face-party{transform:none!important;visibility:visible!important}`}</style>
      </noscript>
      <div className="pc-card">
        <div className="pc-face pc-face-mail" inert={flipped}><StampSide design={design} content={content} mode={mode} onFlip={flip} /></div>
        <div className="pc-face pc-face-party" inert={!flipped}><PartySide design={design} content={content} mode={mode} rsvpSlug={rsvpSlug} calendarHref={calendarHref} /></div>
      </div>
      {flipped && <Confetti design={design} />}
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
