import type { PostcardDesign } from "./types";

/** the pictures drift a little in the sky (the gentle float is in postcard.css) */
const drift = (seconds: number, delay = -0.01) => ({ type: "float" as const, seconds, delay });

/** the astronaut waves (his arm turns at the shoulder), a light runs round Saturn's ring, and the UFO's lights change colour (postcard.css) */
const astronaut = { ratio: "1011/1254", layers: [{ pic: "astronaut-base" }, { pic: "astronaut-arm", motion: { type: "swing" as const, from: 0, to: 8, origin: "32.4% 51%", seconds: 2.4, delay: -0.01 } }] };
const saturn = { ratio: "1306/755", layers: [{ pic: "saturn" }, { pic: "saturn-ring", motion: { type: "glint" as const, seconds: 7, delay: -0.01 } }] };
const comet = { ratio: "1293/962", layers: [{ pic: "comet" }, { pic: "comet-fire-2" }, { pic: "comet-fire-1" }] };
const ufo = { ratio: "972/974", layers: [{ pic: "ufo" }, { pic: "ufo-lights-1" }, { pic: "ufo-lights-2" }, { pic: "ufo-lights-3" }, { pic: "ufo-lights-4" }] };

/** A boys' birthday in space: a little astronaut, a rocket, planets, a comet and a friendly UFO on a deep blue starry sky. */
export const littleAstronaut = {
  slug: "little-astronaut-birthday" as const,
  name: "Little Astronaut",
  occasion: "birthday",
  blurb: "An animated birthday postcard for a space party: it flips to one screen with a little astronaut, a rocket, planets and a UFO among the stars, the details, directions and the reply.",

  art: "/templates/little-astronaut/v1",
  shareCard: "/share-card-little-astronaut.jpg",
  sharePic: "astronaut",
  thumb: "/templates/little-astronaut/v1/thumb.webp",

  colors: {
    accent: "#F2C14E", // star yellow
    second: "#8E86E8", // soft violet
    line: "#F2C14E",
    mark: "#5B62C9", // the postmark
    ink: "#26306E", // deep navy (stamp side and reply form)
    paper: "#FFFFFF",
    card: "#0F1B5E",
    backdrop: "#0B1446",
    stamp: "#FFFFFF",
    letters: ["#A9DBFF", "#B9C8FF", "#C9B8FF", "#DDB8F5", "#F5C2E0", "#FFD1DC"],
  },

  fonts: { display: "var(--font-orbitron), system-ui, sans-serif", name: "var(--font-baloo2), system-ui, sans-serif", hand: "var(--font-exo2), system-ui, sans-serif", body: "var(--font-exo2), system-ui, sans-serif" },
  script: true,

  stampPic: "rocket",
  hero: { ...astronaut, size: 0.82, y: 20, motion: drift(6) },
  scene: {
    topLeft: saturn,
    topRight: { ...comet, flip: true, motion: drift(8, -3) },
    edgeLeft: { pic: "earth", motion: drift(8, -3.5) },
    edgeRight: { pic: "planet", motion: drift(9, -5) },
    sideLeft: { pic: "rocket", motion: drift(5.5, -1.5) },
    sideRight: { ...astronaut, motion: drift(7, -2.5) },
    bottom1: { pic: "moon", motion: drift(7, -1) },
    bottom4: { ...ufo, motion: drift(6.5, -4) },
  },
  thanksPic: "cupcake",
  confetti: { base: "/templates/little-astronaut/v1/confetti-", count: 30 },

  words: {
    mailTitle: "You've got space mail!",
    to: "a brave little astronaut",
    hint: "Tap to flip",
    postmark: "space post",
    kicker: "You're invited to a",
    title: "Space Party",
    join: "Blast off and celebrate with",
    age: "turning 5!",
    thanksYes: "Blast off! We can't wait to see you.",
    thanksNo: "We will miss you! Thank you for letting us know.",
  },
  // Pixabay: "Funny Spaceship" by dmitr_1st, "Space" by paulyudin (shown as Space Journey)
  songs: [
    { id: "funny-spaceship", name: "Funny Spaceship" },
    { id: "space-journey", name: "Space Journey" },
  ],
  demo: { child: "Noah", time: "11:00 AM", venue: "Star Play Center", address: "123 Anywhere Street, Springfield", song: "funny-spaceship" },
} satisfies PostcardDesign;
