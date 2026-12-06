"use client";

import { useRef } from "react";
import type { Content } from "@/lib/content/schema";
import { czText } from "@/lib/cozy-texts";
import { submitRsvp } from "@/app/[slug]/actions";
import { BIRTHDAY_WORDS, BirthdayInvitation, type BirthdayReply, type BirthdayScreen, type BirthdayWords } from "./BirthdayInvitation";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th"}`;

/** The words of every page, from the invitation's content: each line has its own field (the cozy words, lib/cozy-texts.ts); an empty field gives the design's own wording. */
export function discoWords(c: Content): BirthdayWords {
  const t = c.texts as unknown as Record<string, string | undefined>;
  const D = BIRTHDAY_WORDS;
  const w = (k: Parameters<typeof czText>[1], own: string) => czText(t, k, own);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(c.event.date);
  const date = m ? `${ordinal(+m[3])} of ${MONTHS[+m[2] - 1]}` : "Date";
  const place = c.event.venue.trim() || "The place";
  const address = (c.event.address || "").split("\n").map((x) => x.trim()).filter(Boolean).join(", ");
  return {
    cover: { intro: w("czCoverTop", D.cover.intro), title: w("czCoverTitle", D.cover.title), hint: w("czCoverHint", D.cover.hint) },
    date: { label: w("czIntro", D.date.label), date, time: c.event.time ? `at ${c.event.time.toLowerCase()}` : "", rules: w("czTitle", D.date.rules), next: w("czDetailsButton", D.date.next) },
    place: { label: w("czPlaceIntro", D.place.label), place, address, link: w("czDirections", D.place.link), directionsUrl: c.event.mapUrl || undefined, next: w("czComeButton", D.place.next) },
    legend: { promise: w("czReplyTitle", D.legend.promise), line: w("czClosing", D.legend.line), rsvp: w("czReplyButton", D.legend.rsvp) },
    thanks: { yes: w("czThanks", D.thanks.yes), no: w("czThanksNo", D.thanks.no) },
  };
}

/**
 * Disco Maltipu Birthday, as a cozy design of the app: the cover, the date, the place and the last page with the reply (see BirthdayInvitation).
 * `rsvpSlug` is given on a guest's page only; without it (the editor, a preview) a reply is not saved and the thank-you shows at once.
 */
export function DiscoBirthday({ content, rsvpSlug, calendarHref, screen, onTap }: { content: Content; rsvpSlug?: string; calendarHref?: string; screen?: BirthdayScreen; onTap?: () => void }) {
  const key = useRef<string>("");
  const words = discoWords(content);
  const onReply = async (r: BirthdayReply): Promise<string | void> => {
    if (!rsvpSlug) return; // a preview: nothing is saved
    if (!key.current) key.current = crypto.randomUUID(); // one key per reply, so a double tap or a retry never records two
    const res = await submitRsvp({ slug: rsvpSlug, key: key.current, name: r.name, attendance: r.attending ? "attending" : "declined", count: r.attending ? 1 : 0, dietary: "", message: r.note, website: "" });
    if (!res.ok) { key.current = ""; return res.message; }
  };
  return <BirthdayInvitation words={{ ...words, thanks: { ...words.thanks, calendarHref: content.showCalendar ? calendarHref : undefined } }} onReply={onReply} screen={screen} onTap={onTap} />;
}
