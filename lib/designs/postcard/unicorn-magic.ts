import type { PostcardDesign, SlotPiece } from "./types";

/** the flying unicorn: its wings beat slowly (the pivot is where they leave its back) */
const pegasus: SlotPiece = { ratio: "900/774", layers: [{ pic: "pegasus-body" }, { pic: "pegasus-wings", motion: { type: "swing", seconds: 2.2, from: -3.5, to: 3, origin: "48.9% 51.7%" } }, { pic: "pegasus-mane" }] };
/** a cloud rocks a little on its drops */
const cloud = (n: number, delay = 0): SlotPiece => ({ pic: `cloud-${n}`, motion: { type: "swing", seconds: 5, delay, from: -1.8, to: 1.8, origin: "50% 0%" } });

/** A girls' birthday: watercolour unicorns, rainbows and clouds with golden drops. */
export const unicornMagic = {
  slug: "unicorn-magic-birthday" as const,
  name: "Unicorn Magic",
  occasion: "birthday",
  blurb: "An animated birthday postcard for a unicorn party: it flips to one screen with unicorns, rainbows, the details, directions and the reply.",

  art: "/templates/unicorn-magic/v1",
  shareCard: "/share-card-unicorn-magic.jpg",
  sharePic: "pegasus",
  thumb: "/templates/unicorn-magic/v1/thumb.webp",

  colors: {
    accent: "#C4568C", // rose
    second: "#3F968F", // teal
    line: "#E3B457", // gold
    mark: "#8C78C4", // lilac
    ink: "#5D4A7E", // plum
    paper: "#FFF8FB",
    card: "#FFFFFF",
    backdrop: "#CFC0EA",
    stamp: "#FFFFFF",
    letters: ["#D4578B", "#B563B8", "#8671CB", "#4A8FC4", "#3F968F", "#C98A2E"],
  },
  fonts: { display: "var(--font-delius-swash), cursive", name: "var(--font-dancing), cursive", hand: "var(--font-delius), cursive", body: "var(--font-quicksand), system-ui, sans-serif" },
  script: true,

  stampPic: "cupcake",
  hero: { ...pegasus, size: 1.06, motion: { type: "bob", seconds: 3.8 } },
  scene: {
    garland: { pic: "tassels" }, // phone only
    // the four clouds across the top of a tablet
    accentLeft: cloud(3),
    topLeft: cloud(5, -1.3),
    topRight: cloud(6, -2.6),
    accentRight: cloud(2, -3.9),
    edgeLeft: cloud(1, -2),
    edgeRight: cloud(4, -0.7),
    sideLeft: { ratio: "600/837", layers: [{ pic: "foal-rainbow" }, { pic: "foal-flame", motion: { type: "flicker", origin: "87.3% 5%" } }] },
    sideRight: pegasus,
    bottom1: { pic: "lying-unicorn" },
    bottom2: { pic: "star", motion: { type: "bob", seconds: 4.5 } },
    bottom4: { ratio: "583/820", layers: [{ pic: "balloon-unicorn-body" }, { pic: "balloons", motion: { type: "swing", seconds: 3.6, from: -3, to: 3.5, origin: "25% 39.6%" } }] },
  },
  thanksPic: "cupcake",
  sprinkles: "/templates/unicorn-magic/v1/confetti-bg.webp",
  confetti: { base: "/templates/unicorn-magic/v1/confetti-", count: 36 },

  words: {
    mailTitle: "You've got magical mail!",
    to: "a very magical friend",
    hint: "Tap to flip",
    postmark: "unicorn post",
    kicker: "You're invited to a",
    title: "Magical Party",
    join: "Join us for a day of sparkles celebrating",
    age: "turning 5!",
    thanksYes: "Yay! We can't wait to sparkle with you.",
    thanksNo: "We will miss you! Thank you for letting us know.",
  },
  // Pixabay: "Happy Fairy Tale" by electroanimals, "Realm of the Fairy" by geoffharvey
  songs: [
    { id: "happy-fairy-tale", name: "Happy Fairy Tale" },
    { id: "realm-of-the-fairy", name: "Realm of the Fairy" },
  ],
  demo: { child: "Sophia", time: "11:00 AM", venue: "Rainbow Play House", address: "123 Anywhere Street, Springfield", song: "happy-fairy-tale" },
} satisfies PostcardDesign;
