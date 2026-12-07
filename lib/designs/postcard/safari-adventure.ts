import { partyAnimals } from "./party-animals";
import type { PostcardDesign, SlotPiece } from "./types";

/** the crocodile: a shine crosses its sunglasses */
const crocodile: SlotPiece = { ratio: "390/540", layers: [{ pic: "crocodile" }, { pic: "croc-lens", motion: { type: "glint" } }] };

/** A boys' birthday: safari friends and explorer things, in blue, terracotta, orange and green. */
export const safariAdventure = {
  slug: "safari-adventure-birthday" as const,
  name: "Safari Adventure",
  occasion: "birthday",
  blurb: "An animated birthday postcard for a little explorer's party: it flips to one screen with safari friends, the details, directions and the reply.",

  art: "/templates/safari-adventure/v1",
  shareCard: "/share-card-safari-adventure.jpg",
  sharePic: "lion",
  thumb: "/templates/safari-adventure/v1/thumb.webp",

  colors: {
    accent: "#C4603A", // terracotta
    second: "#4E8F55", // green
    line: "#EDA04C", // orange
    mark: "#4A78B5", // blue
    ink: "#2F5787",
    paper: "#FFF6E8",
    card: "#fffcf6",
    backdrop: "#9CC3DC",
    stamp: "#BFDCC4",
    letters: ["#4A78B5", "#C4603A", "#E78A26", "#4E8F55", "#4A78B5", "#C4603A"],
  },
  fonts: partyAnimals.fonts,

  stampPic: "camera-compass",
  hero: { pic: "lion", size: 0.63, motion: { type: "sway" } },
  scene: {
    garland: { pic: "bunting", y: -25 },
    topLeft: { ratio: "222/441", layers: [{ pic: "compass-base" }, { pic: "compass-needle", motion: { type: "swing", seconds: 3.6, from: -35, to: 50, origin: "41% 77.3%" } }] },
    topRight: { ratio: "195/422", layers: [{ pic: "lantern" }, { pic: "lantern-glow", motion: { type: "glow" } }, { pic: "lantern-flame", motion: { type: "flicker", origin: "50% 64%" } }] },
    edgeLeft: { pic: "fern" },
    edgeRight: { pic: "fern" },
    ground1: { pic: "grass-green" },
    ground3: { pic: "grass-green" },
    sideLeft: { ...crocodile, y: -5 },
    bottom1: { ratio: "401/510", layers: [{ pic: "rhino-body" }, { pic: "rhino-head", motion: { type: "swing", seconds: 2.4, from: -2.5, to: 2.5, origin: "37.4% 46.1%" } }] },
    bottom2: { pic: "lion", x: 15 },
    bottom3: { ratio: "228/597", x: 15, layers: [{ pic: "meerkat-arm", motion: { type: "swing", seconds: 1.1, from: -4, to: 12, origin: "72.1% 38.5%" } }, { pic: "meerkat-body" }] },
    bottom4: { ratio: "326/900", layers: [{ pic: "giraffe-body" }, { pic: "giraffe-balloons", motion: { type: "swing", seconds: 3.4, from: -3, to: 3.5, origin: "55.2% 29.4%" } }] },
    bottom5: { pic: "tiger", y: 3 },
  },
  thanksPic: "cupcake-tiger",
  sprinkles: partyAnimals.sprinkles,
  confetti: partyAnimals.confetti,

  words: {
    mailTitle: "You've got party mail!",
    to: "a brave little explorer",
    hint: "Tap to flip",
    postmark: "safari post",
    kicker: "Calling all",
    title: "Little Explorers",
    join: "Join us for a wild adventure celebrating",
    age: "turning 3!",
    thanksYes: "Hooray! We can't wait to explore with you.",
    thanksNo: "We will miss you! Thank you for letting us know.",
  },
  songs: partyAnimals.songs,
  demo: { child: "Jonathan", time: "11:00 AM", venue: "Jungle Play House", address: "123 Anywhere Street, Springfield", song: "happy-africa-safari" },
} satisfies PostcardDesign;
