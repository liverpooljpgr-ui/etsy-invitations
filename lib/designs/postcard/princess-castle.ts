import type { Motion, PostcardDesign, SlotPiece } from "./types";

/** a butterfly beats its wings and drifts */
const butterfly = (pic: string, delay = 0): SlotPiece => ({ ratio: "1/1", motion: { type: "bob", seconds: 4.2, delay }, layers: [{ pic: `${pic}-sq`, motion: { type: "flutter", delay } }] });
/** the sparkles on a crown, twinkling in turn */
const twinkles = {
  "princess-sitting": [{ pic: "twinkle-princess-sitting-1", motion: { type: "twinkle", delay: -0.4, origin: "55.7% 2.2%" } }, { pic: "twinkle-princess-sitting-2", motion: { type: "twinkle", delay: -1.5, origin: "47.5% 4.9%" } }],
  "princess-pink": [{ pic: "twinkle-princess-pink-1", motion: { type: "twinkle", delay: -0.8, origin: "55.7% 2.2%" } }, { pic: "twinkle-princess-pink-2", motion: { type: "twinkle", delay: -1.9, origin: "62.1% 5.3%" } }],
  "princess-green": [{ pic: "twinkle-princess-green-1", motion: { type: "twinkle", delay: -1.2, origin: "54.9% 2.2%" } }, { pic: "twinkle-princess-green-2", motion: { type: "twinkle", delay: -2.3, origin: "49.8% 4.0%" } }],
  "princess-blue": [{ pic: "twinkle-princess-blue-1", motion: { type: "twinkle", delay: -1.6, origin: "54.9% 2.2%" } }, { pic: "twinkle-princess-blue-2", motion: { type: "twinkle", delay: -2.7, origin: "59.9% 4.0%" } }],
  "carriage": [{ pic: "twinkle-carriage-1", motion: { type: "twinkle", delay: -2.0, origin: "50.0% 2.7%" } }, { pic: "twinkle-carriage-2", motion: { type: "twinkle", delay: -3.1, origin: "56.5% 6.0%" } }],
} satisfies Record<string, { pic: string; motion: Motion }[]>;
/** the carriage stands still, its wheels turning */
const carriage: SlotPiece = { ratio: "800/672", layers: [{ pic: "carriage-body" }, { pic: "wheel-back", motion: { type: "spin", seconds: 9, origin: "17.2% 79.5%" } }, { pic: "wheel-front", motion: { type: "spin", seconds: 6.6, origin: "83.8% 85.1%" } }, ...twinkles.carriage] };
/** the birds sit, lifting their wings now and then */
const birds: SlotPiece = { ratio: "640/393", layers: [{ pic: "birds" }, { pic: "wing-blue", motion: { type: "swing", seconds: 1.3, from: 0, to: 13, origin: "29.7% 31%" } }, { pic: "wing-green", motion: { type: "swing", seconds: 1.3, delay: -0.5, from: 0, to: -13, origin: "67.2% 33.6%" } }] };
/** the castle with its flags in the wind */
const castle: SlotPiece = { ratio: "790/900", layers: [{ pic: "castle-body" }, { pic: "flag-1", motion: { type: "wave", origin: "61% 2.9%" } }, { pic: "flag-2", motion: { type: "wave", delay: -0.6, origin: "27.8% 23.6%" } }, { pic: "flag-3", motion: { type: "wave", delay: -1.1, origin: "85.1% 45.7%" } }] };
const RATIO = { "princess-sitting": "722/900", "princess-pink": "691/900", "princess-green": "689/900", "princess-blue": "688/900" };
/** a princess sways as if dancing, from her feet */
const dancer = (pic: "princess-pink" | "princess-green" | "princess-blue", delay = 0): SlotPiece => ({ ratio: RATIO[pic], layers: [{ pic }, ...twinkles[pic]], motion: { type: "swing", seconds: 3.6, delay, from: -1.8, to: 1.8, origin: "50% 100%" } });

/** A girls' birthday: little princesses, a castle and a carriage among roses. */
export const princessCastle = {
  slug: "princess-castle-birthday" as const,
  name: "Princess Castle",
  occasion: "birthday",
  blurb: "An animated birthday postcard for a princess party: it flips to one screen with princesses, a castle, the details, directions and the reply.",

  art: "/templates/princess-castle/v1",
  shareCard: "/share-card-princess-castle.jpg",
  sharePic: "princess-sitting",
  thumb: "/templates/princess-castle/v1/thumb.webp",

  colors: {
    accent: "#BE5583", // rose
    second: "#74906A", // sage
    line: "#D3A94E", // gold
    mark: "#A98544", // old gold
    ink: "#5B4468", // plum
    paper: "#FFF8F9",
    card: "#FFFFFF",
    backdrop: "#F4D5DF",
    stamp: "#FFFFFF",
    letters: ["#B1842C", "#C2902F", "#CD8458", "#D26F86", "#BE5583", "#9E5C9C"],
  },
  fonts: { display: "var(--font-cinzel-deco), serif", name: "var(--font-great-vibes), cursive", hand: "var(--font-xm-garamond), serif", body: "var(--font-xm-garamond), serif" },
  script: true,
  titleOnOneLine: true,

  stampPic: "crown",
  hero: { ratio: RATIO["princess-sitting"], size: 0.84, layers: [{ pic: "princess-sitting" }, ...twinkles["princess-sitting"]] },
  scene: {
    // the garland is still; its roses open wider and close again, one after another
    garland: { ratio: "1300/440", layers: [{ pic: "garland" }, { pic: "rose-1", motion: { type: "bloom", delay: 0, origin: "9.8% 21.6%" } }, { pic: "rose-2", motion: { type: "bloom", delay: -2.6, origin: "6.7% 32.0%" } }, { pic: "rose-3", motion: { type: "bloom", delay: -5.1, origin: "54.6% 21.6%" } }, { pic: "rose-4", motion: { type: "bloom", delay: -1.3, origin: "90.8% 22.0%" } }, { pic: "rose-5", motion: { type: "bloom", delay: -3.9, origin: "93.8% 32.3%" } }] },
    topLeft: { ratio: "1/1", motion: { type: "bob", seconds: 4.2 }, layers: [{ pic: "pink-wing-far", motion: { type: "flutter", seconds: 0.8, origin: "68.5% 57%" } }, { pic: "pink-body" }, { pic: "pink-wing-near", motion: { type: "flutter", seconds: 0.8, origin: "64.3% 64.7%" } }] },
    topRight: butterfly("butterfly-blue", -1.7),
    edgeRight: birds,
    edgeLeft: { ...birds, flip: true }, // the printed card only: the birds once more, mirrored
    // she takes her skirt down with her hand and lifts it again (green-move is an animated picture); she does not sway meanwhile
    sideLeft: { ratio: RATIO["princess-green"], layers: [{ pic: "green-still" }, { pic: "green-move" }, ...twinkles["princess-green"]] },
    sideRight: carriage,
    bottom1: castle,
    bottom2: dancer("princess-pink", -1.2),
    // she stands and nods now and then (blue-move is an animated picture)
    bottom4: { ratio: RATIO["princess-blue"], layers: [{ pic: "blue-still" }, { pic: "blue-move" }, ...twinkles["princess-blue"]] },
  },
  thanksPic: "carriage",
  sprinkles: "/templates/princess-castle/v1/flowers-bg.webp",
  confetti: { base: "/templates/princess-castle/v1/confetti-", count: 36 },

  words: {
    mailTitle: "You've got royal mail!",
    to: "a very special princess",
    hint: "Tap to flip",
    postmark: "royal post",
    kicker: "You are royally invited",
    title: "Princess Party",
    join: "Join us at the castle to celebrate",
    age: "turning 4!",
    thanksYes: "Hooray! The castle gates will be open for you.",
    thanksNo: "We will miss you! Thank you for letting us know.",
  },
  // Pixabay: "Magic You Can Believe In" by geoffharvey, "Fairy Tale" by music_for_videos
  songs: [
    { id: "magic-you-can-believe-in", name: "Magic You Can Believe In" },
    { id: "fairy-tale", name: "Fairy Tale" },
  ],
  demo: { child: "Charlotte", time: "11:00 AM", venue: "The Rose Garden Hall", address: "123 Anywhere Street, Springfield", song: "magic-you-can-believe-in" },
} satisfies PostcardDesign;
