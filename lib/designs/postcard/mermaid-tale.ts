import type { PostcardDesign, SlotPiece } from "./types";

const bubble = (seconds: number, delay = 0): SlotPiece => ({ pic: "bubble", motion: { type: "float", seconds, delay } });
/** a plant rocks from its root */
const plant = (pic: string, delay = 0): SlotPiece => ({ pic, motion: { type: "swing", seconds: 4.8, delay, from: -3, to: 3, origin: "50% 100%" } });

/** A birthday under the sea: young mermaids and their friends, shells and corals. */
export const mermaidTale = {
  slug: "mermaid-tale-birthday" as const,
  name: "Mermaid Tale",
  occasion: "birthday",
  blurb: "An animated birthday postcard for a mermaid party: it flips to one screen with mermaids, sea friends, the details, directions and the reply.",

  art: "/templates/mermaid-tale/v1",
  shareCard: "/share-card-mermaid-tale.jpg",
  sharePic: "mermaid-lying",
  thumb: "/templates/mermaid-tale/v1/thumb.webp",

  colors: {
    accent: "#7B5FB4", // deep lilac
    second: "#2F9297", // sea teal
    line: "#E3B457", // gold
    mark: "#4B9DB5", // water blue
    ink: "#4E4272", // plum
    paper: "#F7FBFF",
    card: "#FFFFFF",
    backdrop: "#B9E0E4",
    stamp: "#FFFFFF",
    letters: ["#8A5FBE", "#6C74C8", "#3E93B5", "#2F9297", "#B96BA8", "#D86C86"],
  },
  fonts: { display: "var(--font-cherry-swash), cursive", name: "var(--font-courgette), cursive", hand: "var(--font-comfortaa), system-ui, sans-serif", body: "var(--font-comfortaa), system-ui, sans-serif" },
  script: true,

  stampPic: "seahorse",
  hero: { ratio: "960/626", size: 1.08, layers: [{ pic: "fin-lying", motion: { type: "swing", seconds: 2.8, from: -5, to: 6, origin: "86.3% 41.9%" } }, { pic: "lying-body" }] },
  scene: {
    topLeft: { ratio: "582/820", layers: [{ pic: "octopus-body" }, { pic: "balloons", motion: { type: "swing", seconds: 3.6, from: -3, to: 3.5, origin: "73.2% 48%" } }] },
    topRight: { ratio: "689/900", layers: [{ pic: "wave-body" }, { pic: "wave-hand", motion: { type: "swing", seconds: 1.5, from: -7, to: 8, origin: "17.3% 34.1%" } }] },
    edgeLeft: plant("weed-leaf"),
    edgeRight: { pic: "starfish", motion: { type: "swing", seconds: 3, from: -8, to: 10 } }, // phone only
    accentLeft: bubble(5),
    accentRight: bubble(6.5, -2),
    ground1: plant("sea-grass", -1.6),
    ground2: plant("coral-fan", -3),
    ground3: plant("sea-grass", -2.4),
    sideLeft: { ratio: "686/900", layers: [{ pic: "fin-dolphin", motion: { type: "swing", seconds: 2.6, delay: -0.9, from: -6, to: 6, origin: "36.7% 64.2%" } }, { pic: "dolphin-body" }, { pic: "fin-mermaid", motion: { type: "swing", seconds: 2.8, from: -5, to: 6, origin: "36% 83.6%" } }] },
    sideRight: { pic: "fish-teal", flip: true, motion: { type: "bob", seconds: 3, delay: -0.6 } },
    bottom1: { ratio: "519/640", flip: true, motion: { type: "sway", seconds: 4 }, layers: [{ pic: "whistle-tube", motion: { type: "unroll" } }, { pic: "seahorse-body" }, { pic: "whistle-roll", motion: { type: "roll" } }] },
    bottom2: { pic: "shell-pile" },
    bottom4: { ratio: "603/900", flip: true, layers: [{ pic: "fin-pearl", motion: { type: "swing", seconds: 2.8, delay: -0.7, from: -5, to: 6, origin: "50.6% 76.9%" } }, { pic: "pearl-body" }, { pic: "pearl-glow", motion: { type: "glow", seconds: 2.8 } }] },
    bottom5: bubble(4.2, -1),
    // phone only: the fish and the starfish once more on the left, mirrored (in two places the design had free)
    garland: { pic: "fish-teal", motion: { type: "bob", seconds: 3.4, delay: -2 } },
    bottom3: { pic: "starfish", flip: true, motion: { type: "swing", seconds: 3.4, delay: -1.5, from: -8, to: 10 } },
  },
  rising: { pic: "bubble", count: 16 },
  thanksPic: "cupcake",
  sprinkles: "/templates/mermaid-tale/v1/confetti-bg.webp",
  confetti: { base: "/templates/mermaid-tale/v1/confetti-", count: 36 },

  words: {
    mailTitle: "You've got mermaid mail!",
    to: "a very special mermaid",
    hint: "Tap to flip",
    postmark: "sea post",
    kicker: "Let's shellebrate",
    title: "Mermaid Party",
    join: "Dive into an under the sea celebration for",
    age: "turning 7!",
    thanksYes: "Splash! We can't wait to see you under the sea.",
    thanksNo: "We will miss you! Thank you for letting us know.",
  },
  // Pixabay: "Mermaid at the Waterside" by geoffharvey, "Peaceful Joy" by the_mountain
  songs: [
    { id: "mermaid-at-the-waterside", name: "Mermaid at the Waterside" },
    { id: "peaceful-joy", name: "Peaceful Joy" },
  ],
  demo: { child: "Olivia", time: "11:00 AM", venue: "Coral Cove Club", address: "123 Anywhere Street, Seaside City", song: "mermaid-at-the-waterside" },
} satisfies PostcardDesign;
