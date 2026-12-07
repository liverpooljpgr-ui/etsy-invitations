import type { PostcardDesign, SlotPiece } from "./types";

/** the parrot in three layers, so its wings can flap behind the body (the pivots are its shoulders) */
const parrot: SlotPiece = {
  ratio: "700/661",
  layers: [
    { pic: "parrot-wing-left", motion: { type: "swing", from: -3, to: 7, origin: "40.7% 49.2%" } },
    { pic: "parrot-wing-right", motion: { type: "swing", from: 3, to: -7, origin: "70.3% 50.7%" } },
    { pic: "parrot-body" },
  ],
  motion: { type: "bob" },
};

/** A children's birthday: jungle friends in party hats. */
export const partyAnimals = {
  slug: "party-animals-birthday" as const,
  name: "Party Animals",
  occasion: "birthday",
  blurb: "An animated birthday postcard for a children's party: it flips to one screen with party animals, the details, directions and the reply.",

  art: "/templates/party-animals/v1",
  shareCard: "/share-card-party-animals.jpg?v=2", // a new number makes chat apps fetch it again
  sharePic: "parrot",
  thumb: "/templates/party-animals/v1/thumb.webp",

  colors: {
    accent: "#F2766B", // coral
    second: "#4FB6A8", // turquoise
    line: "#F6A5C0", // candy pink
    mark: "#5B8FD6", // cornflower blue
    ink: "#3d63a8",
    paper: "#FFF6EC",
    card: "#fffcf7",
    backdrop: "#8fd0c6",
    stamp: "#F7C548", // sunny yellow
    letters: ["#F2766B", "#F6A5C0", "#F7C548", "#4FB6A8", "#5B8FD6", "#8CC56B"],
  },
  fonts: { display: "var(--font-chewy), cursive", hand: "var(--font-gaegu), cursive", body: "var(--font-nunito), system-ui, sans-serif" },

  stampPic: "cake",
  hero: parrot,
  scene: {
    garland: { pic: "bunting-pink", y: -25 },
    topLeft: { pic: "balloons-left", motion: { type: "float" } },
    topRight: { pic: "balloons-right", motion: { type: "float", delay: -2.7 } },
    edgeLeft: { pic: "fern" },
    edgeRight: { pic: "fern" },
    accentLeft: { pic: "flower-sprig" },
    accentRight: { pic: "flower-sprig" },
    ground1: { pic: "grass-green" },
    ground2: { pic: "grass-gold" },
    ground3: { pic: "grass-green" },
    sideLeft: parrot,
    sideRight: { ratio: "467/640", flip: true, layers: [{ pic: "hippo-arm", motion: { type: "swing", seconds: 1.6, from: 3, to: -9, origin: "72.8% 43.4%" } }, { pic: "hippo-body" }] },
    bottom1: { pic: "elephant" },
    bottom2: { ratio: "640/614", layers: [{ pic: "turtle-body" }, { pic: "turtle-flame", motion: { type: "flicker", origin: "44% 11.8%" } }] },
    bottom3: { pic: "tiger", y: 5 },
    bottom4: { ratio: "627/700", layers: [{ pic: "zebra-body" }, { pic: "zebra-gum", motion: { type: "grow", origin: "20.3% 45.8%" } }] },
  },
  thanksPic: "cupcake-bunny",
  sprinkles: "/templates/party-animals/v1/confetti-bg.webp",
  confetti: { base: "/templates/party-animals/v1/confetti-", count: 42 },

  words: {
    mailTitle: "You've got party mail!",
    to: "a very special party animal",
    hint: "Tap to flip",
    postmark: "party post",
    kicker: "Calling all",
    title: "Party Animals",
    join: "Join us for a wild party celebrating",
    age: "turning 3!",
    thanksYes: "Hooray! We can't wait to party with you.",
    thanksNo: "We will miss you! Thank you for letting us know.",
  },
  // Pixabay: "Safari Star" by avigeiaavetian, "Fun Happy Africa Safari" by redproductions
  songs: [
    { id: "safari-star", name: "Safari Star" },
    { id: "happy-africa-safari", name: "Happy Africa Safari" },
  ],
  demo: { child: "Caroline", time: "11:00 AM", venue: "Jungle Play House", address: "123 Anywhere Street, Springfield", song: "safari-star" },
} satisfies PostcardDesign;
