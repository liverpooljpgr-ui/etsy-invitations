import type { PostcardDesign, SlotPiece } from "./types";

/** nothing floats: the pictures stand still and only their parts move (hands, flippers, wings, a nodding head, the volcano) */
const swing = (from: number, to: number, origin: string, seconds: number, delay = 0) => ({ type: "swing" as const, from, to, origin, seconds, delay });
const trex = { ratio: "658/641", layers: [{ pic: "trex-base" }, { pic: "trex-hand-near", motion: swing(-10, 8, "55.9% 46.8%", 1.3) }, { pic: "trex-hand-far", motion: swing(9, -9, "77.8% 52%", 1.3, -0.5) }] };
const pterodactyl = { ratio: "900/628", layers: [{ pic: "pterodactyl-base" }, { pic: "pterodactyl-wing-near", motion: swing(-2.5, 3, "57.8% 66.9%", 1.5) }, { pic: "pterodactyl-wing-far", motion: swing(2.5, -3, "82.2% 47.8%", 1.5, -0.4) }] };
const archaeopteryx = { ratio: "900/698", layers: [{ pic: "archaeopteryx-base" }, { pic: "archaeopteryx-wing-right", motion: swing(-3, 3, "66.7% 54.4%", 1.1, -0.3) }, { pic: "archaeopteryx-wing-left", motion: swing(3.5, -3.5, "42.8% 60.2%", 1.1) }] };
const diplodocus = { ratio: "230/560", layers: [{ pic: "brachio-base" }, { pic: "brachio-head", motion: swing(-2.5, 3, "41.3% 30.4%", 2.6) }] };
const seaDino = { ratio: "900/687", layers: [{ pic: "plesiosaur-base" }, { pic: "plesiosaur-flipper-front", motion: swing(-8, 10, "51.1% 69.9%", 2.1) }, { pic: "plesiosaur-flipper-rear", motion: swing(7, -7, "28.3% 67.2%", 2.4, -0.7) }, { pic: "plesiosaur-flipper-far", motion: swing(-9, 9, "73.9% 67%", 1.9, -1.1) }] };
/** the volcano: lava flows down its streams, glows, and throws drops out of the crater (the movements are in postcard.css) */
const volcano = { ratio: "800/621", layers: [{ pic: "volcano" }, { pic: "volcano-lava" }, { pic: "volcano-lava-glow" }, { pic: "volcano-spark-1" }, { pic: "volcano-spark-2" }, { pic: "volcano-spark-3" }] };
const cloud = (flip = false): SlotPiece => ({ pic: "cloud", flip });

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
    paper: "#FFFFFF",
    card: "#FFFFFF",
    backdrop: "#BBD8E8",
    stamp: "#FFFFFF",
    letters: ["#2F6F93", "#2F6F93", "#2F6F93", "#2F6F93", "#2F6F93", "#2F6F93"],
  },

  fonts: { display: "var(--font-rye), serif", name: "var(--font-alfa), serif", hand: "var(--font-roboto-slab), Georgia, serif", body: "var(--font-roboto-slab), Georgia, serif" },
  script: true,

  stampPic: "eggs",
  hero: { ...trex, size: 0.92 },
  scene: {
    garland: cloud(), // the left cloud, behind the pterodactyl
    topLeft: cloud(true), // the right cloud, behind the little flyer
    edgeLeft: pterodactyl,
    accentRight: cloud(), // tablet and print only: a small third cloud, top centre
    topRight: archaeopteryx,
    sideLeft: { pic: "ref-stego" },
    accentLeft: { pic: "ref-leaf" },
    edgeRight: { pic: "ref-frond-b" },
    sideRight: diplodocus,
    ground1: { pic: "fern-b" },
    ground2: { pic: "palm-b" },
    ground3: { pic: "palms-b" },
    bottom1: trex,
    bottom2: volcano,
    bottom5: { pic: "fern-b" },
    bottom4: { ...seaDino, flip: true },
    bottom3: { pic: "plesiosaur-face", flip: true }, // only the face, in front of the volcano smoke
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
