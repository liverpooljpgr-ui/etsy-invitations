import { defaultContent, defaultContentFor, type Content } from "@/lib/content/schema";
import { isPartyTemplate } from "@/lib/templates";
import { cityDesign } from "@/lib/designs/city";
import { postcardDesign, type PostcardDesign } from "@/lib/designs/postcard";

/** The address of a demo is the name of the design as customers know it ("Pure Jasmin" is /demo/pure-jasmin), not its internal name (which stays "white-roses", because guest links and files use it). The old addresses go to the new ones. */
const DEMO_ADDRESS: Record<string, string> = {
  "sage-story": "wild-flowers",
  "white-roses": "pure-jasmin",
  "mono-script": "ivory-roses",
  "cupid-script": "cupid-trumpets",
  "lilac-script": "lilac-blossom",
  "sage-forest": "sage-garden",
  "christmas-velvet": "purple-vintage-christmas",
  "burgundy-olive-website": "burgundy-peach-website",
};
const DEMO_DESIGN: Record<string, string> = Object.fromEntries(Object.entries(DEMO_ADDRESS).map(([design, address]) => [address, design]));
/** "/demo/burgundy-peach-website" for a design */
export const demoPath = (design: string) => `/demo/${DEMO_ADDRESS[design] ?? design}`;
/** The Etsy listing of each design (key = internal design name). A demo shows the "see it on Etsy" button only for a design that has a link here. */
const ETSY_LISTING: Record<string, string> = {
  "pet-memorial-candle": "https://pixelinvitedigital.etsy.com/listing/4639244512/pet-memorial-with-candle-dog-loss-gift", // pink sky
  "pet-memorial-candle-blue": "https://pixelinvitedigital.etsy.com/listing/4639286681/pet-memorial-with-candle-cat-loss-gift", // blue sky
  "pet-memorial-candle-meadow": "https://pixelinvitedigital.etsy.com/listing/4639887750/rainbow-bridge-pet-memorial-with-candle", // rainbow meadow
  "sage-story": "https://pixelinvitedigital.etsy.com/listing/4615797375/animated-digital-wedding-invitation", // Wild Flowers
  "white-roses": "https://pixelinvitedigital.etsy.com/listing/4619705848/animated-wedding-invitation-digital-card", // Pure Jasmin
  "mono-script": "https://pixelinvitedigital.etsy.com/listing/4613983905/animated-digital-wedding-invitation", // Ivory Roses
  "cupid-script": "https://pixelinvitedigital.etsy.com/listing/4621239559/animated-wedding-invitation-digital-card", // Cupid Trumpets
  "lilac-script": "https://pixelinvitedigital.etsy.com/listing/4617772945/animated-wedding-invitation-digital-card", // Lilac Blossom
  "sage-forest": "https://pixelinvitedigital.etsy.com/listing/4615750882/animated-digital-wedding-invitation-sage", // Sage Garden
  "christmas-party": "https://pixelinvitedigital.etsy.com/listing/4616674385/christmas-party-invitation-digital", // Christmas Party
  "christmas-velvet": "https://pixelinvitedigital.etsy.com/listing/4618643258/christmas-party-invitation-animated", // Purple Vintage Christmas
  "peach-website": "https://pixelinvitedigital.etsy.com/listing/4622672188/wedding-website-with-animated-envelope", // Peach Website
  "burgundy-olive-website": "https://pixelinvitedigital.etsy.com/listing/4624111553/wedding-website-with-animated-envelope", // Burgundy Peach Website
  "chandelier-garden-website": "https://pixelinvitedigital.etsy.com/listing/4624581372/wedding-website-with-animated-envelope", // Chandelier Garden Website
  "christmas-amsterdam": "https://pixelinvitedigital.etsy.com/listing/4627061146/animated-christmas-party-invitation", // Christmas Amsterdam
  "christmas-paris": "https://pixelinvitedigital.etsy.com/listing/4627169721/animated-christmas-party-invitation", // Christmas Paris
  "christmas-new-york": "https://pixelinvitedigital.etsy.com/listing/4628425605/animated-christmas-party-invitation", // Christmas New York
  "christmas-brown-door": "https://pixelinvitedigital.etsy.com/listing/4632215305/animated-christmas-party-invitation", // Christmas Brown Door
  "disco-maltipu-birthday": "https://pixelinvitedigital.etsy.com/listing/4633928991/animated-birthday-party-invitation-with", // Disco Maltipu Birthday
};
export const etsyListing = (design: string): string | null => ETSY_LISTING[design] ?? null;
/** The design that a demo address stands for (the same text when it has no special address) */
export const designOfDemo = (address: string) => DEMO_DESIGN[address] ?? address;
/** The address that replaced the old one, or null when this address is the current one */
/** Designs whose internal name changed: the old demo address leads to the new one */
const RENAMED: Record<string, string> = { "dahlia-village-website": "country-dahlia-wedding-website", "cozy-blue-city": "christmas-amsterdam" };
export const newerDemoAddress = (address: string) => RENAMED[address] ?? (DEMO_ADDRESS[address] && DEMO_ADDRESS[address] !== address ? DEMO_ADDRESS[address] : null);

/** The sample wedding that every demo shows. The date is always in the future (about 9 months ahead), so the countdown and the "reply by" line look alive. */
export function demoContent(now = new Date(), template?: string): Content {
  const day = (months: number) => { const d = new Date(now); d.setMonth(d.getMonth() + months); return d.toISOString().slice(0, 10); };
  const photo = { url: "/demo/couple.webp", alt: "", ar: 1.5, cx: 0.38, cy: 0.5, zoom: 1 };
  const party = isPartyTemplate(template);
  return {
    ...defaultContent,
    couple: party ? { first: "The Martins", second: "" } : { first: "Anna", second: "Daniel" },
    // the Christmas party is a party, not a wedding: its own words
    texts: party ? { ...defaultContent.texts, coverIntro: "you are invited to a", coverTop: "Christmas", headline: "Dinner Party", saveTheDate: "Join us for dinner", closing: "We are waiting for you:", closingNote: "come hungry, come merry and be ready to have fun!" } : defaultContent.texts,
    event: { date: day(9), time: "4:00 PM", venue: "Villa Rosa Garden", address: "12 Lakeview Road\nLake Como, Italy", mapUrl: "https://maps.google.com" },
    photo,
    secretPhoto: photo,
    timeline: [
      { time: "3:30 PM", label: "Guests arrive", icon: "car" },
      { time: "4:00 PM", label: "Ceremony", icon: "rings" },
      { time: "5:30 PM", label: "Cocktails", icon: "cocktail" },
      { time: "7:00 PM", label: "Dinner", icon: "dinner" },
      { time: "9:00 PM", label: "First dance", icon: "dancing" },
    ],
    registry: [
      { label: "Gift list 1", url: "https://example.com/gifts-1" },
      { label: "Gift list 2", url: "https://example.com/gifts-2" },
    ],
    extraBlocks: [{ title: "Kids", text: "We love your little ones, and they are very welcome to celebrate with us. A children's corner with games and snacks will be ready, and a nanny will look after the kids during the evening." }],
    dressCode: { label: "Formal attire", colors: ["#7b7f6a", "#b8964f", "#efe3c9"], note: "" },
    hotel: { name: "Grand Hotel Lakeside", address: "5 Via Roma, Lake Como, Italy\nBook with code ANNA-DANIEL" },
    rsvp: { deadline: day(7), email: "hello@example.com", note: "", online: true, maxParty: 6 },
    ...(template === "christmas-party" ? christmasPartyDemo(now) : {}),
    ...(cityDesign(template) ? christmasAmsterdamDemo(now) : {}), // the city designs share their words and song
    ...(template === "green-christmas-door" ? { ...christmasAmsterdamDemo(now), music: { url: "/music/holiday-christmas-music-1.mp3", name: "Holiday Christmas Music I" } } : {}), // the same words as Christmas Amsterdam, its own song // the same words as Christmas Amsterdam
    ...(template === "christmas-brown-door" ? { ...christmasAmsterdamDemo(now), music: { url: "/music/christmas-serenade.mp3", name: "The Crooner's Christmas Serenade" } } : {}), // the same words, its own serenade
    ...(template === "disco-maltipu-birthday" ? discoDemo(now) : {}), // a girls' birthday: its own words and song
    ...(postcardDesign(template) ? postcardDemo(now, postcardDesign(template)!) : {}), // a postcard: what its design file says
  };
}

/** A postcard demo: a party on a Saturday about five weeks ahead, the reply a week before. */
function postcardDemo(now: Date, design: PostcardDesign): Partial<Content> {
  const d = new Date(now); d.setDate(d.getDate() + 35);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  const r = new Date(d); r.setDate(r.getDate() - 7);
  const iso = (x: Date) => x.toISOString().slice(0, 10);
  const base = defaultContentFor(design.slug);
  const { child, time, venue, address, song } = design.demo;
  const music = design.songs.find((s) => s.id === song);
  // a pet memorial shows its own demo pet, never the sample photo of a couple
  if (design.memorial) return { couple: { first: child, second: "" }, texts: base.texts, photo: null, secretPhoto: null, hidden: [], music: base.music };
  return {
    couple: { first: child, second: "" },
    texts: base.texts,
    event: { date: iso(d), time, venue, address, mapUrl: "https://maps.google.com" },
    rsvp: { ...base.rsvp, deadline: iso(r) },
    hidden: [],
    music: music ? { url: `/music/${music.id}.mp3`, name: music.name } : null,
  };
}

/** The Disco Maltipu Birthday demo: the design's own words (the cozy fields stay empty), a party on a Saturday about five weeks ahead, the reply a week before. */
function discoDemo(now: Date): Partial<Content> {
  const d = new Date(now); d.setDate(d.getDate() + 35);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  const r = new Date(d); r.setDate(r.getDate() - 7);
  const iso = (x: Date) => x.toISOString().slice(0, 10);
  return {
    couple: { first: "", second: "" },
    texts: { ...defaultContent.texts, coverTop: "Birthday", headline: "party" },
    event: { date: iso(d), time: "9:00 PM", venue: "The Velvet Room", address: "27 Mercer Street\nNew York, NY", mapUrl: "https://maps.google.com" },
    rsvp: { ...defaultContent.rsvp, deadline: iso(r), maxParty: 1 },
    hidden: [],
    music: { url: "/music/epic-piano-movie-ballad.mp3", name: "Epic Piano Movie Ballad" },
  };
}

/** The Christmas Party demo: every part of the invitation filled in (a dinner party on the next 20 December, replies a week before). */
function christmasPartyDemo(now: Date): Partial<Content> {
  const y = now.getMonth() === 11 && now.getDate() > 20 ? now.getFullYear() + 1 : now.getFullYear();
  return {
    texts: {
      ...defaultContent.texts,
      coverIntro: "you are invited to a",
      coverTop: "Christmas",
      headline: "Dinner Party",
      saveTheDate: "Join us for dinner",
      detailsTitle: "Details",
      detailsDressCode: "Dress code",
      detailsExtraTitle: "Secret Santa",
      detailsExtraText: "A small wrapped gift (up to $20) for our gift exchange.",
      rsvpTitle: "please RSVP",
      closing: "We are waiting for you:",
      closingNote: "come hungry, come merry and be ready to have fun!",
    },
    event: { date: `${y}-12-20`, time: "7:00 PM", venue: "The Martins' Home", address: "18 Holly Lane\nYork, United Kingdom", mapUrl: "https://maps.google.com" },
    hotel: { name: "", address: "" },
    dressCode: { label: "Cozy & festive", colors: ["#6b7048", "#b5434b", "#c9a96b", "#f1e6d2"], note: "Warm knits, velvet and a touch of red are very welcome." },
    registry: [],
    rsvp: { deadline: `${y}-12-13`, email: "hello@example.com", note: "Please let us know how many of you are coming and any food wishes.", online: true, maxParty: 6 },
  };
}

/** The Christmas Amsterdam demo: a Christmas dinner at a restaurant, in warm, friendly words (the 20 December after today, replies a week before). */
function christmasAmsterdamDemo(now: Date): Partial<Content> {
  const base = christmasPartyDemo(now);
  return {
    ...base,
    couple: { first: "The Martins", second: "" },
    texts: {
      ...base.texts!,
      coverIntro: "You are invited to a",
      coverTop: "Christmas",
      headline: "Dinner",
      venueIntro: "We have reserved a table at",
      detailsExtraTitle: "Secret Santa",
      detailsExtraText: "Bring one small wrapped gift, up to $20. Keep it small and thoughtful.",
      closingNote: "We look forward to a cozy evening with you!",
    },
    event: { ...base.event!, time: "7 PM", venue: "The Ivy Market Grill", address: "1A Henrietta Street, Covent Garden\nLondon WC2E 8PS, United Kingdom", mapUrl: "https://www.google.com/maps/search/?api=1&query=The+Ivy+Market+Grill+1A+Henrietta+Street+London+WC2E+8PS" },
    dressCode: { label: "Festive but comfortable", colors: ["#6b7048", "#b5434b", "#c9a96b", "#f1e6d2"], note: "Festive but comfortable: warm knits, velvet and a touch of red." },
    music: { url: "/music/winter-glow.mp3", name: "Winter Glow" }, // the demo plays one of the Christmas songs when the present is tapped
  };
}
