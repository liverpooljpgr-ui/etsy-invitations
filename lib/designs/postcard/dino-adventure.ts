import type { PostcardDesign, SlotPiece } from "./types";

/** the pterodactyl and the little feathered flyer glide up and down */
const glide = (pic: string, seconds: number, delay = 0): SlotPiece => ({ pic, motion: { type: "bob", seconds, delay } });
/** a cloud drifts a little */
const cloud = (delay = 0, flip = false): SlotPiece => ({ pic: "cloud", flip, motion: { type: "float", seconds: 9, delay } });

/** A boys' birthday: friendly watercolour dinosaurs, ferns and a smoking volcano. */
export const dinoAdventure = {
  slug: "dino-adventure-birthday" as const,
  name: "Dino Adventure",
  occasion: "birthday",
  blurb: "An animated birthday postcard for a dinosaur party: it flips to one screen with dinosaurs, ferns and a volcano, the details, directions and the reply.",

  art: "/templates/dino-adventure/v1",
  shareCard: "/share-card-dino-adventure.jpg",
  sharePic: "trex",
  thumb: "/templates/dino-adventure/v1/thumb.webp",

  colors: {
    accent: "#3F7A4A", // fern green
    second: "#2F6F93", // lake blue
    line: "#D9B77E", // sand
    mark: "#2F6F93", // blue
    ink: "#2F4650", // dark blue-grey
    paper: "#E8F2F8",
    card: "#FFFFFF",
    backdrop: "#BBD8E8",
    stamp: "#FFFFFF",
    letters: ["#2F6F93", "#2F6F93", "#2F6F93", "#2F6F93", "#2F6F93", "#2F6F93"],
  },

  fonts: { display: "var(--font-rye), serif", name: "var(--font-alfa), serif", hand: "var(--font-roboto-slab), Georgia, serif", body: "var(--font-roboto-slab), Georgia, serif" },
  script: true,

  stampPic: "eggs",
  hero: { pic: "trex", flip: true, size: 0.92, motion: { type: "sway", seconds: 5 } },
  scene: {
    garland: cloud(0), // the left cloud, behind the pterodactyl
    topLeft: cloud(-4, true), // the right cloud, behind the little flyer
    edgeLeft: glide("pterodactyl", 4.4),
    accentRight: cloud(-2), // tablet and print only: a small third cloud, top centre
    topRight: glide("archaeopteryx", 3.6, -1.4),
    sideLeft: { pic: "ref-stego" },
    accentLeft: { pic: "ref-leaf" },
    edgeRight: { pic: "ref-frond-b" },
    sideRight: { pic: "ref-brachio" },
    ground1: { pic: "fern-b" },
    ground2: { pic: "palm-b" },
    ground3: { pic: "palms-b" },
    bottom1: { pic: "trex-b" },
    bottom2: { pic: "volcano" },
    bottom5: { pic: "fern-b" },
    bottom4: { pic: "plesiosaur", flip: true, motion: { type: "bob", seconds: 5.4, delay: -2 } },
    bottom3: { pic: "plesiosaur-face", flip: true, motion: { type: "bob", seconds: 5.4, delay: -2 } }, // only the face, in front of the volcano smoke
  },
  thanksPic: "eggs",
  confetti: { base: "/templates/dino-adventure/v1/confetti-", count: 30 },

  words: {
    mailTitle: "You've got dino mail!",
    to: "a brave little dino hunter",
    hint: "Tap to flip",
    postmark: "dino post",
    kicker: "Roar! You're invited to a",
    title: "Dino Party",
    join: "Stomp over and celebrate with",
    age: "turning 4!",
    thanksYes: "Roar! We can't wait to see you.",
    thanksNo: "We will miss you! Thank you for letting us know.",
  },
  songs: [],
  demo: { child: "Oliver", time: "11:00 AM", venue: "Dino Discovery Park", address: "123 Anywhere Street, Springfield" },
} satisfies PostcardDesign;
