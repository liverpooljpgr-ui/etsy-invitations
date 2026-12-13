import type { PostcardDesign } from "./types";

/** the colours a host can choose for the words and the button */
export const MEMORIAL_COLORS = [
  { id: "plum", name: "Plum", color: "#834a70" },
  { id: "gold", name: "Warm gold", color: "#a8772f" },
  { id: "blue", name: "Dusty blue", color: "#4e6494" },
  { id: "sage", name: "Sage green", color: "#5a7456" },
  { id: "rose", name: "Terracotta", color: "#a8533f" },
  { id: "pink", name: "Pink", color: "#bb5580" },
];

export const MEMORIAL_VERSE = "You filled our home with muddy paws\nand our hearts with love.\nWe will carry you with us, always.";

/**
 * A pet memorial: a pastel sky, a golden sun behind the pet's photo, the name and years, a few words, and a candle every
 * visitor can light. It lives with the postcards (same editor, publishing and demo) but draws its own page.
 */
export const petMemorial = {
  slug: "pet-memorial-candle" as const,
  name: "Pet Memorial Candle",
  occasion: "memorial",
  memorial: true,
  blurb: "A memorial for a beloved pet: their photo in golden sunlight, your words, and a candle that family and friends light. Shared with one link.",

  art: "/templates/memorial/v1",
  shareCard: "/share-card-pet-memorial.jpg",
  sharePic: "demo-dog",
  thumb: "/templates/memorial/v1/thumb.webp",

  colors: { accent: "#834a70", second: "#834a70", line: "#d9b77e", mark: "#834a70", ink: "#4a2f4e", paper: "#FFFFFF", card: "#e9d8e2", backdrop: "#e9d8e2", stamp: "#FFFFFF", letters: ["#4a2f4e", "#4a2f4e", "#4a2f4e", "#4a2f4e", "#4a2f4e", "#4a2f4e"] },
  fonts: { display: "var(--font-fraunces), serif", hand: "var(--font-nunito-sans), sans-serif", body: "var(--font-nunito-sans), sans-serif" },

  stampPic: "demo-dog",
  hero: { pic: "demo-dog" },
  scene: {},
  thanksPic: "demo-dog",
  confetti: { base: "/templates/memorial/v1/confetti-", count: 0 },

  words: {
    mailTitle: "In loving memory",
    to: "our family and friends",
    hint: "Light a candle",
    postmark: "with love",
    kicker: "In loving memory of",
    title: "Bella",
    join: "2011 – 2025",
    age: "Love always, the Miller family",
    thanksYes: "Thank you for remembering",
    thanksNo: "Thank you for remembering",
  },
  songs: [],
  demo: { child: "Bella", time: "", venue: "", address: "" },
} satisfies PostcardDesign;
