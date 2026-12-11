import type { PostcardDesign } from "./types";

const swing = (from: number, to: number, origin: string, seconds: number, delay = -0.01) => ({ type: "swing" as const, from, to, origin, seconds, delay });
/** the bottom of the card as one box (start lights, five lamps, the track, the car), so the car always sits on its track */
const finish = { ratio: "1400/802", layers: [{ pic: "group-lights" }, { pic: "lamp-1" }, { pic: "lamp-2" }, { pic: "lamp-3" }, { pic: "lamp-4" }, { pic: "lamp-5" }, { pic: "track" }, { pic: "group-car" }] };
/** the trophy with a shine crossing it */
const trophy = { ratio: "706/900", layers: [{ pic: "trophy" }, { pic: "trophy-shine", motion: { type: "glint" as const, seconds: 3.6, delay: -0.01 } }] };

/** A boys' birthday at the races: a smiling red race car on its track, start lights, chequered flags, tyres, cones, a trophy and bunting. */
export const raceDay = {
  slug: "race-day-birthday" as const,
  name: "Race Day",
  occasion: "birthday",
  blurb: "An animated birthday postcard for a race car party: it flips to one screen with a smiling race car, start lights, flags and a trophy, the details, directions and the reply.",

  art: "/templates/race-day/v1",
  shareCard: "/share-card-race-day.jpg",
  sharePic: "car",
  thumb: "/templates/race-day/v1/thumb.webp",

  colors: {
    accent: "#D7262E", // racing red
    second: "#1F4FA0", // racing blue
    line: "#E8B21E", // yellow
    mark: "#1F4FA0",
    ink: "#1D2333",
    paper: "#FFFFFF",
    card: "#FFFFFF",
    backdrop: "#DDE4EF",
    stamp: "#FFFFFF",
    letters: ["#1F4FA0", "#1F4FA0", "#1F4FA0", "#1F4FA0", "#1F4FA0", "#1F4FA0"],
  },

  fonts: { display: "var(--font-racing-sans), system-ui, sans-serif", name: "var(--font-russo), system-ui, sans-serif", hand: "var(--font-barlow-c), system-ui, sans-serif", body: "var(--font-barlow-c), system-ui, sans-serif" },
  script: true,

  stampPic: "trophy",
  hero: { pic: "car-blue", size: 1.32, y: -70 },
  scene: {
    garland: { pic: "bunting", motion: swing(-1.2, 1.2, "50% 0%", 4) },
    topLeft: { pic: "tyres" },
    topRight: trophy,
    sideLeft: { pic: "cones" },
    sideRight: { pic: "wheel", motion: swing(-6, 6, "50% 50%", 2.6) },
    edgeLeft: { pic: "flags", motion: { type: "wave", seconds: 2.2, delay: -0.01 } },
    bottom1: finish,
  },
  thanksPic: "flags",
  confetti: { base: "/templates/race-day/v1/confetti-", count: 30 },

  words: {
    mailTitle: "You've got race mail!",
    to: "a speedy little racer",
    hint: "Tap to flip",
    postmark: "race post",
    kicker: "Get ready to race to a",
    title: "Race Party",
    join: "Start your engines for",
    age: "turning 5!",
    thanksYes: "Vroom! We can't wait to see you.",
    thanksNo: "We will miss you! Thank you for letting us know.",
  },
  // Pixabay: "Kids Music" by bombinsound (shown as Race Day Fun), "Kids Happy Motivation" by redproductions (shown as Ready, Set, Go)
  songs: [
    { id: "ready-set-go", name: "Ready, Set, Go" },
    { id: "race-day-fun", name: "Race Day Fun" },
  ],
  demo: { child: "Leo", time: "11:00 AM", venue: "Speedway Play Center", address: "123 Anywhere Street, Springfield", song: "ready-set-go" },
} satisfies PostcardDesign;
