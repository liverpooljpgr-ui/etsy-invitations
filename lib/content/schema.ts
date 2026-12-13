import { z } from "zod";
import { isPartyTemplate } from "@/lib/templates";
import { POSTCARD_DESIGNS, postcardDesign } from "@/lib/designs/postcard";
import { MEMORIAL_VERSE } from "@/lib/designs/postcard/pet-memorial";

const text = (max: number) => z.string().trim().max(max);
const httpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => {
    try {
      return new URL(v).protocol === "https:";
    } catch {
      return false;
    }
  }, "Must be a link starting with https://");
const optUrl = z.union([z.literal(""), httpsUrl]);
const optDate = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date")]);
const optEmail = z.union([z.literal(""), z.email().max(200)]);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

// Photos may only come from our own public storage bucket. Compare parsed URLs, not raw strings:
// an env value with stray characters (e.g. a BOM added when it was pasted into Vercel) must not break uploads.
const SUPABASE_ORIGIN = (() => {
  try {
    return new URL((process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim()).origin;
  } catch {
    return "";
  }
})();
const PHOTO_PATH = "/storage/v1/object/public/invitation-media/";
const photoUrl = z
  .string()
  .max(500)
  .refine((v) => {
    try {
      const u = new URL(v);
      return !!SUPABASE_ORIGIN && u.origin === SUPABASE_ORIGIN && u.pathname.startsWith(PHOTO_PATH);
    } catch {
      return false;
    }
  }, "Photo must be uploaded through the editor");
// background music is either one of our own library songs (/music/...) or a file uploaded to our own storage bucket
const musicUrl = z.union([z.string().regex(/^\/music\/[a-z0-9-]+\.mp3$/), photoUrl]);

export const THEMES = ["sage", "ivory", "burgundy"] as const;

export const contentSchema = z.object({
  couple: z.object({ first: text(40), second: text(40) }),
  // New keys use .default() so drafts saved before they existed still parse.
  texts: z.object({
    invited: text(80),
    headline: text(60),
    celebration: text(80),
    receptionNote: text(80),
    timelineTitle: text(30).default("Timeline"),
    rsvpTitle: text(30).default("please RSVP"),
    closing: text(80).default(""),
    closingNote: text(120).default(""), // second line of the closing screen (the Christmas party: regular text under the script line)
    // the headings of the reply form (empty: the form's own words). The Christmas party designs show them in the editor.
    rsvpFoodLabel: text(60).default(""),
    rsvpMessageLabel: text(60).default(""),
    rsvpPrivacy: text(120).default(""),
    // Christmas Amsterdam: every word of the invitation (lib/cozy-texts.ts; empty: the design's own wording)
    czCoverTop: text(60).default(""),
    czCoverTitle: text(60).default(""),
    czCoverHint: text(60).default(""),
    czIntro: text(60).default(""),
    czTitle: text(60).default(""),
    czHost: text(100).default(""),
    czTimeWord: text(20).default(""),
    czWhere: text(30).default(""),
    czPlaceIntro: text(60).default(""),
    czDirections: text(40).default(""),
    czDetailsButton: text(30).default(""),
    czDetailsTitle: text(40).default(""),
    czComeButton: text(40).default(""),
    czReplyTitle: text(40).default(""),
    czReplyByWord: text(20).default(""),
    czClosing: text(140).default(""),
    czReplyButton: text(30).default(""),
    czCalendar: text(40).default(""),
    czDown: text(40).default(""),
    czFind: text(80).default(""), // Christmas Brown Door: the words on the wall over the hidden envelope
    czThanks: text(160).default(""), // Green Christmas Door: the warm sentence of the thank-you (a guest who comes)
    czThanksNo: text(160).default(""), // ...and for a guest who cannot come
    czPhone: text(40).default(""), // Green Christmas Door: the hosts' phone number, shown to a guest after they reply
    czCleared: text(600).default(""), // Christmas Amsterdam: the lines the owner deleted (see lib/cozy-texts.ts)
    saveTheDate: text(60).default("Save the Date"), // a postcard's line above the child's name is the longest of its uses
    saveSubtitle: text(60).default("to celebrate a big day"),
    venueTitle: text(40).default("Celebration"),
    venueIntro: text(60).default("ceremony will take place"),
    detailsTitle: text(30).default("Details"),
    detailsAccommodation: text(30).default("Accommodation"),
    detailsAccommodationNote: text(300).default(""),
    detailsDressCode: text(30).default("Dress code"),
    detailsRegistry: text(30).default("Registry"),
    detailsExtraTitle: text(30).default(""),
    detailsExtraText: text(300).default(""),
    detailsExtra2Title: text(30).default(""),
    detailsExtra2Text: text(300).default(""),
    coverTop: text(40).default("the wedding of"),
    coverBottom: text(40).default("you are invited"),
    coverIntro: text(40).default(""),
    // Peach Website: every word of the website can be changed; an empty field shows the design's own wording (lib/website-texts.ts)
    cardTop: text(60).default(""),
    cardNote: text(60).default(""),
    dirText: text(30).default(""),
    rsvpKindly: text(20).default(""),
    rsvpWord: text(12).default(""),
    rsvpHere: text(20).default(""),
    detailsButton: text(16).default(""),
    bannerTitle: text(40).default(""),
    bannerLink: text(60).default(""),
    detailsIntro: text(600).default(""),
    detailsDressNote: text(300).default(""),
    detailsRegistryNote: text(300).default(""),
    calendarText: text(30).default(""),
    goBackText: text(20).default(""),
  }),
  decor: z.enum(["butterfly", "none"]).default("butterfly"),
  event: z.object({ date: optDate, time: text(30), venue: text(120), address: text(300), mapUrl: optUrl }),
  photo: z.object({ url: photoUrl, alt: text(200), ar: z.number().min(0.1).max(10).optional(), cx: z.number().min(0).max(1).optional(), cy: z.number().min(0).max(1).optional(), zoom: z.number().min(1).max(4).optional() }).nullable(),
  /** Peach Website: the photo that shows when the guest wipes the misted mirror (the mirror shows the main photo while this one is empty) */
  secretPhoto: z.object({ url: photoUrl, alt: text(200), ar: z.number().min(0.1).max(10).optional(), cx: z.number().min(0).max(1).optional(), cy: z.number().min(0).max(1).optional(), zoom: z.number().min(1).max(4).optional() }).nullable().default(null),
  /** screens (3–7) the host switched off: not shown to guests */
  hidden: z.array(z.number().int().min(3).max(15)).max(12).default([]), // switched-off screens (3-7); on a website design also its details blocks (11 dress code, 12 accommodation, 13 registry, 15 own block)
  /** show the "Add to calendar" link on the closing screen */
  showCalendar: z.boolean().default(true),
  music: z.object({ url: musicUrl, name: text(80) }).nullable().default(null),
  timeline: z.array(z.object({ time: text(20), label: text(60), icon: z.string().max(20).optional() })).max(10),
  registry: z.array(z.object({ label: text(40), url: optUrl })).max(2),
  dressCode: z.object({ label: text(60), colors: z.array(hex).max(4), note: text(160).default("") }), // note: a sentence about the dress code, in regular text (the Christmas designs)
  hotel: z.object({ name: text(100), address: text(200) }),
  parking: text(100).default(""),
  /** blocks of the host's own on the details page of a website design (as many as they like: gifts, kids, transport…) */
  extraBlocks: z.array(z.object({ title: text(30), text: text(300) })).max(12).default([]),
  rsvp: z.object({ deadline: optDate, email: optEmail, note: text(160), online: z.boolean().default(true), maxParty: z.number().int().min(1).max(20).default(6) }),
  theme: z.enum(THEMES),
});

export type Content = z.infer<typeof contentSchema>;

export const defaultContent: Content = {
  couple: { first: "", second: "" },
  texts: {
    invited: "you are cordially invited to our wedding",
    headline: "We're getting married",
    celebration: "with joy in our hearts",
    receptionNote: "Reception to follow",
    timelineTitle: "Timeline",
    rsvpTitle: "please RSVP",
    closing: "",
    closingNote: "",
    rsvpFoodLabel: "",
    rsvpMessageLabel: "",
    rsvpPrivacy: "",
    czCoverTop: "",
    czCoverTitle: "",
    czCoverHint: "",
    czIntro: "",
    czTitle: "",
    czHost: "",
    czTimeWord: "",
    czWhere: "",
    czPlaceIntro: "",
    czDirections: "",
    czDetailsButton: "",
    czDetailsTitle: "",
    czComeButton: "",
    czReplyTitle: "",
    czReplyByWord: "",
    czClosing: "",
    czReplyButton: "",
    czCalendar: "",
    czDown: "", czFind: "", czPhone: "", czThanks: "", czThanksNo: "",
    czCleared: "",
    saveTheDate: "Save the Date",
    saveSubtitle: "to celebrate a big day",
    venueTitle: "Celebration",
    venueIntro: "ceremony will take place",
    detailsTitle: "Details",
    detailsAccommodation: "Accommodation",
    detailsAccommodationNote: "",
    detailsDressCode: "Dress code",
    detailsRegistry: "Registry",
    detailsExtraTitle: "",
    detailsExtraText: "",
    detailsExtra2Title: "",
    detailsExtra2Text: "",
    coverTop: "the wedding of",
    coverBottom: "you are invited",
    coverIntro: "",
    cardTop: "",
    cardNote: "",
    dirText: "",
    rsvpKindly: "",
    rsvpWord: "",
    rsvpHere: "",
    detailsButton: "",
    bannerTitle: "",
    bannerLink: "",
    detailsIntro: "",
    detailsDressNote: "",
    detailsRegistryNote: "",
    calendarText: "",
    goBackText: "",
  },
  decor: "butterfly",
  event: { date: "", time: "", venue: "", address: "", mapUrl: "" },
  photo: null,
  secretPhoto: null,
  hidden: [],
  showCalendar: true,
  music: null,
  // four common moments of the day, without times: the couple adds the times (or removes what they do not need)
  timeline: [
    { time: "", label: "Getting ready" },
    { time: "", label: "Ceremony" },
    { time: "", label: "Cocktail hour" },
    { time: "", label: "Reception" },
  ],
  registry: [],
  dressCode: { label: "", colors: [], note: "" },
  hotel: { name: "", address: "" },
  parking: "",
  extraBlocks: [],
  rsvp: { deadline: "", email: "", note: "Please include all guests name you are taking with you", online: true, maxParty: 6 },
  theme: "sage",
};

/** Parse stored JSON; fall back to defaults so a bad row can never crash a page. */
export function parseContent(raw: unknown): Content {
  const r = contentSchema.safeParse(raw);
  if (!r.success) console.error("invitation content does not parse, the default words are shown:", r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
  return r.success ? r.data : defaultContent;
}

/*
 * A design whose own starting words break a limit would silently open as a wedding invitation (parseContent falls back):
 * it happened to Unicorn Magic and Mermaid Tale. So it stops the build instead.
 */
for (const d of POSTCARD_DESIGNS) {
  const r = contentSchema.safeParse(defaultContentFor(d.slug));
  if (!r.success) throw new Error(`${d.slug}: its starting words do not fit the content limits: ${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
}

export function publishMissing(c: Content, template?: string | null): string[] {
  const m: string[] = [];
  // a pet memorial has no date or place: the pet's name and photo are what it needs
  if (postcardDesign(template)?.memorial) {
    if (!c.couple.first) m.push("Pet's name");
    if (!c.photo) m.push("Photo of your pet");
    return m;
  }
  // the Christmas party has no beloved names: the host is optional and only the date and the place are required
  if (!isPartyTemplate(template)) {
    if (!c.couple.first) m.push("First beloved's name");
    if (!c.couple.second) m.push("Second beloved's name");
  }
  if (!c.event.date) m.push("Event date");
  if (!c.event.venue) m.push(isPartyTemplate(template) ? "Place name" : "Venue name");
  return m;
}

export type PlanFeatures = Record<string, boolean>;

/** Remove sections the purchased plan does not include. Applied in preview AND at publish. */
export function applyPlan(c: Content, f: PlanFeatures): Content {
  return {
    ...c,
    timeline: f.schedule ? c.timeline : [],
    registry: f.registry ? c.registry : [],
    dressCode: f.dress_code ? c.dressCode : { label: "", colors: [], note: "" },
  };
}

/**
 * The content a new invitation of this design starts with. A party design (the Christmas party) starts with the wording of a party,
 * not of a wedding: the host in the first name field, the title of the party in `headline`, the dinner page in `saveTheDate`.
 */
export function defaultContentFor(slug: string | null | undefined): Content {
  if (!isPartyTemplate(slug)) return defaultContent;
  const postcard = postcardDesign(slug);
  if (postcard?.memorial) {
    // a pet memorial: couple.first is the pet; the verse, the years and the "from" line start with the design's own words
    const w = postcard.words;
    return { ...defaultContent, couple: { first: "", second: "" }, texts: { ...defaultContent.texts, coverIntro: w.kicker, saveTheDate: w.join, closing: w.age, detailsIntro: postcard.verse ?? MEMORIAL_VERSE }, music: { url: "/music/memories.mp3", name: "Memories" }, rsvp: { ...defaultContent.rsvp, note: "" } };
  }
  if (postcard) {
    // a postcard: the words of the card itself, all written in the fields so the host edits them in place (an emptied line is not shown)
    const w = postcard.words;
    return {
      ...defaultContent,
      couple: { first: "", second: "" },
      texts: { ...defaultContent.texts, coverTop: "", coverBottom: w.mailTitle, venueIntro: w.to, czCoverHint: w.hint, coverIntro: w.kicker, headline: w.title, saveTheDate: w.join, closing: w.age },
      rsvp: { ...defaultContent.rsvp, note: "", maxParty: 6 },
    };
  }
  if (slug === "disco-maltipu-birthday") {
    // a girls' birthday: the words come from the design itself (the cozy fields stay empty); "Birthday party" is only the name of the calendar event
    return { ...defaultContent, couple: { first: "", second: "" }, hidden: [], texts: { ...defaultContent.texts, coverTop: "Birthday", headline: "party" }, rsvp: { ...defaultContent.rsvp, note: "", maxParty: 1 } };
  }
  return {
    ...defaultContent,
    couple: { first: "", second: "" },
    hidden: [3, 4],
    texts: {
      ...defaultContent.texts,
      coverIntro: "You are invited to a",
      coverTop: "Christmas",
      headline: "dinner party",
      coverBottom: "",
      saveTheDate: "Join us for party",
      detailsTitle: "Details",
      detailsDressCode: "Dress code",
      detailsExtraTitle: "Presents",
      detailsExtraText: "A small wrapped gift for our Secret Santa exchange, please.",
      rsvpTitle: "please RSVP",
      closing: "We are waiting for you:",
      closingNote: "come hungry, come merry and be ready to have fun!",
    },
    dressCode: { label: "Cozy & festive", colors: ["#6b7048", "#b5434b", "#c9a96b"], note: "" },
    rsvp: { ...defaultContent.rsvp, note: "Please let us know how many of you are coming." },
  };
}
