"use client";

import type { Content } from "@/lib/content/schema";
import { defaultSong, songStart } from "@/lib/music-library";
import { BrownDoorCover } from "./BrownDoorCover";
import { DoorCover, DoorWindow } from "./DoorCover";
import { GiftCover } from "./GiftCover";
import { GiftStreet, type StreetText } from "./GiftStreet";
import { DiscoBirthday } from "./DiscoBirthday"; // Disco Maltipu Birthday
import { useEffect, useRef, useState } from "react";
import { czText, type CzKey } from "@/lib/cozy-texts";

/** A song of a guest's page: it starts where its active part starts (a slow beginning is skipped) and goes back there when it ends. */
function songAudio(url: string): HTMLAudioElement {
  const a = new Audio(url);
  a.volume = 0.6;
  const st = songStart(url);
  if (st > 0) {
    a.currentTime = st;
    a.addEventListener("loadedmetadata", () => { if (a.currentTime < st) a.currentTime = st; }, { once: true });
    a.addEventListener("ended", () => { a.currentTime = st; void a.play(); });
  } else a.loop = true;
  return a;
}

const IMG = "/templates/christmas-gift/v1";
const NYIMG = "/templates/christmas-new-york/v1";
const CHIMG = "/templates/christmas-chicago/v1"; // Christmas Chicago: its candy-stripe present and its golden jingle bell // Christmas New York: its plaid present and its golden jingle bell
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const dayParts = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return { weekday: DAYS[dt.getUTCDay()], day: +m[3], month: MONTHS[dt.getUTCMonth()] };
};

/** The words of every screen, from the invitation's content: each line has its own field (lib/cozy-texts.ts); an empty field gives the design's own wording.
 *  The facts come from the usual fields: the hosts' name, the date and time, the place, the details and the reply-by date. */
export function cozyCityText(c: Content): StreetText {
  const t = c.texts as unknown as Record<string, string | undefined>;
  const w = (k: CzKey) => czText(t, k);
  const d = dayParts(c.event.date), by = dayParts(c.rsvp.deadline);
  const details = [
    { label: c.texts.detailsExtraTitle, text: c.texts.detailsExtraText },
    { label: c.texts.detailsDressCode || "Dress code", text: c.dressCode.note || c.dressCode.label },
  ].filter((x) => x.label && x.text);
  return {
    find: w("czFind"),
    intro: w("czIntro"),
    title: w("czTitle"),
    host: c.couple.first.trim() ? `Hosted by ${c.couple.first.trim()}` : "", // "Hosted by" and the hosts' name (only the name is written in the editor)
    when: d ? `${d.weekday} · ${d.month} ${d.day}` : "Date", // the month first, then the day
    time: c.event.time ? `at ${c.event.time}` : undefined, // "at 7 PM"
    where: w("czWhere"),
    placeIntro: w("czPlaceIntro"),
    place: c.event.venue || "",
    address: (c.event.address || "").split("\n").filter(Boolean).join(", ") || "Address",
    mapUrl: c.event.mapUrl || undefined,
    directions: w("czDirections"),
    next: w("czDetailsButton"),
    detailsTitle: w("czDetailsTitle"),
    details,
    detailsNext: w("czComeButton"),
    replyTitle: w("czReplyTitle"),
    replyBy: by ? `by ${by.month} ${by.day}` : "", // "by December 13"
    reply: "Reply now", // fixed words
    calendar: "Add to calendar", // fixed words
    closing: w("czClosing"),
    down: w("czDown"),
  };
}

/**
 * The Christmas Amsterdam invitation: the present on the cover (tap it: it shakes, rings, whirls and opens), then the snowy street,
 * the Christmas tree with the details and the sky with the reply. `fill` makes it the whole page (a guest's link);
 * without it, it fills the box it is put in (the editor's preview).
 */
export type CozyScreen = "cover" | "street" | "place" | "details" | "reply" | "thanks" | "rsvp";
const PAGE_OF: Record<Exclude<CozyScreen, "cover">, 2 | 3 | 5 | 4> = { street: 2, place: 3, details: 5, reply: 4, thanks: 4, rsvp: 4 };
export function CozyCity({ content, rsvpSlug, calendarHref, fill = true, startOpen = false, screen, variant = "amsterdam" }: { variant?: "amsterdam" | "paris" | "newyork" | "chicago" | "door" | "browndoor" | "disco"; content: Content; rsvpSlug?: string; calendarHref?: string; fill?: boolean; startOpen?: boolean; screen?: CozyScreen }) {
  const [open, setOpen] = useState(startOpen || (!!screen && screen !== "cover"));
  // the street's houses are fetched while the cover is on the screen, so that the second screen shows the whole street at once (not house by house as they load)
  const warm = useRef<HTMLImageElement[]>([]);
  useEffect(() => {
    if (variant === "door" || variant === "browndoor" || variant === "disco") return;
    const [dir, n] = variant === "paris" ? ["/templates/christmas-paris/v1", 8] : variant === "newyork" ? [NYIMG, 6] : [IMG, 7];
    warm.current = Array.from({ length: n }, (_, i) => { const im = new Image(); im.decoding = "async"; im.src = `${dir}/house${i + 1}.webp`; return im; });
  }, [variant]);
  // the editor's preview goes to the screen being edited
  useEffect(() => { if (screen) setOpen(screen !== "cover"); }, [screen]);
  // the host's music (one of the Christmas songs or their own MP3): browsers allow sound only after a tap, so it starts with the tap on the present
  const audio = useRef<HTMLAudioElement | null>(null);
  const song = content.music ?? defaultSong(variant === "browndoor" ? "christmas-brown-door" : variant === "disco" ? "disco-maltipu-birthday" : undefined); // none chosen: the design's own, if it has one
  // the music button is always on the guest's screen when the invitation has music (from the cover on): before the tap it shows "on"
  // (the music will start with the tap on the present); turned off then, the music does not start at all
  const [music, setMusic] = useState<"none" | "on" | "off">(fill && song ? "on" : "none");
  const mutedRef = useRef(false);
  const startMusic = () => {
    if (!fill || !song || audio.current) return; // a guest's page only (not the editor's preview)
    const a = songAudio(song.url);
    a.addEventListener("error", () => { audio.current = null; setMusic("none"); });
    audio.current = a;
    if (mutedRef.current || (window as Window & { __piSoundOff?: boolean }).__piSoundOff) { setMusic("off"); return; } // turned off before the tap, or the preview's sound switch is off
    a.play().then(() => setMusic("on")).catch(() => { if (audio.current === a) setMusic("off"); });
  };
  const toggleMusic = () => {
    const a = audio.current;
    if (!a) {
      // before the present is tapped: "off" means the music will not start; "on" again starts it right away (this tap lets the browser play)
      if (!mutedRef.current) { mutedRef.current = true; setMusic("off"); return; }
      mutedRef.current = false;
      if (!song) return;
      const b = songAudio(song.url); audio.current = b;
      b.play().then(() => setMusic("on")).catch(() => setMusic("off"));
      return;
    } if (a.paused) a.play().then(() => setMusic("on")).catch(() => setMusic("off")); else { a.pause(); setMusic("off"); } };
  useEffect(() => () => { audio.current?.pause(); audio.current = null; }, []);
  // the sound switch above the phone in "Preview animation"
  useEffect(() => {
    const on = (e: Event) => { const a = audio.current; if (!a) return; if ((e as CustomEvent).detail === "off") { a.pause(); setMusic("off"); } else { a.play().then(() => setMusic("on")).catch(() => setMusic("off")); } };
    window.addEventListener("pi-sound", on);
    return () => window.removeEventListener("pi-sound", on);
  }, []);
  // Christmas Brown Door on a computer or a wide tablet: the framed screen is a real tablet screen (768 x 1024, as in "Preview animation"),
  // scaled down to fit the window, so the room and the card are laid out there exactly as on the tablet
  const screenEl = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = screenEl.current;
    if (!fill || variant !== "browndoor" || !el) return;
    const fit = () => { el.style.zoom = window.innerWidth >= 820 ? String(Math.min(1, (window.innerHeight - 48) / 1052, (window.innerWidth - 32) / 796)) : ""; };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [fill, variant]);
  const view = (
    <div ref={screenEl} className={`gx-screen gx-${variant}`}>
      {variant === "disco" ? (
        // Disco Maltipu Birthday has its own pages and taps (the cover, the date, the place, the last page with the reply); the music starts with the first tap
        <DiscoBirthday content={content} rsvpSlug={rsvpSlug} calendarHref={calendarHref} onTap={startMusic} screen={screen ? ({ cover: "cover", street: "date", place: "place", details: "legend", reply: "legend", rsvp: "form", thanks: "thanks" } as const)[screen] : undefined} />
      ) : !open ? (
        <div className="gx-page">{variant === "browndoor" ? <BrownDoorCover onOpen={() => setOpen(true)} onTap={startMusic} quiet={music === "off"} silent={!fill} hint={czText(content.texts as unknown as Record<string, string>, "czCoverHint", "Tap the door")} /> : variant === "door" ? <DoorCover onOpen={() => setOpen(true)} onTap={startMusic} hint={czText(content.texts as unknown as Record<string, string>, "czCoverHint", "Tap the door")} /> : <GiftCover img={variant === "paris" ? "/templates/christmas-paris/v1/gift.webp" : variant === "newyork" ? `${NYIMG}/gift.webp` : variant === "chicago" ? `${CHIMG}/gift.webp` : `${IMG}/gift.webp`} bell={variant === "paris" ? "/templates/christmas-paris/v1/medal.webp" : variant === "newyork" ? `${NYIMG}/bell.webp` : variant === "chicago" ? `${CHIMG}/bell.webp` : `${IMG}/bell.webp`} onOpen={() => setOpen(true)} onTap={startMusic} starDots={variant === "paris"} jingle={variant === "newyork" || variant === "chicago"} top={czText(content.texts as unknown as Record<string, string>, "czCoverTop")} title={czText(content.texts as unknown as Record<string, string>, "czCoverTitle", variant === "paris" || variant === "newyork" || variant === "chicago" ? "a Christmas Invitation" : undefined)} hint={czText(content.texts as unknown as Record<string, string>, "czCoverHint")} />}</div>
      ) : (
        <div className="gx-page gx-in">
          {variant === "door" || variant === "browndoor" ? <DoorWindow room={variant === "browndoor"} cardOnly={screen === "reply" || screen === "thanks" || screen === "rsvp"} thanksPreview={screen === "thanks"} rsvpPreview={screen === "rsvp"} thanksText={{ yes: czText(content.texts as unknown as Record<string, string>, "czThanks"), no: czText(content.texts as unknown as Record<string, string>, "czThanksNo") }} phone={czText(content.texts as unknown as Record<string, string>, "czPhone")} text={{ ...cozyCityText(content), directions: czText(content.texts as unknown as Record<string, string>, "czDirections", "Get location") }} blocks={[{ label: content.texts.detailsExtraTitle, text: content.texts.detailsExtraText }, { label: content.texts.detailsDressCode || "Dress code", text: content.dressCode.note }].map((b) => ({ label: (b.label ?? "").trim(), text: (b.text ?? "").trim() })).filter((b) => b.text)} calendarHref={calendarHref} card={screen ? screen !== "street" : undefined} rsvp={{ slug: rsvpSlug, deadline: content.rsvp.deadline, maxParty: content.rsvp.maxParty, email: content.rsvp.email, labels: { food: content.texts.rsvpFoodLabel } }} /> : <GiftStreet variant={variant === "chicago" ? "amsterdam" : variant} text={cozyCityText(content)} calendarHref={calendarHref} page={screen && screen !== "cover" ? PAGE_OF[screen] : undefined} rsvp={{ slug: rsvpSlug, deadline: content.rsvp.deadline, maxParty: content.rsvp.maxParty, email: content.rsvp.email, labels: { food: content.texts.rsvpFoodLabel } }} />}
        </div>
      )}
    </div>
  );
  const musicBtn = music !== "none" && (
    <button type="button" className="music-btn gx-music" onClick={toggleMusic} aria-pressed={music === "on"} aria-label={music === "on" ? "Turn the music off" : "Turn the music on"}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" />
        {music === "off" && <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
  // Christmas Brown Door beside the editor: every screen as a still picture (nothing to tap, nothing moving); the page still scrolls over it
  const still = !fill && variant === "browndoor";
  return fill ? <main className="gx-stage">{view}{musicBtn}</main> : <div className={still ? "gx-embed gx-still" : "gx-embed"} inert={still}>{view}</div>;
}
