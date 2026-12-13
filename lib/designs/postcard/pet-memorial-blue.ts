import { petMemorial } from "./pet-memorial";
import type { PostcardDesign } from "./types";

/** The pet memorial under a blue sky: a softer, smaller sun, a silver plate under the candle, blue words and a cat in the demo. */
export const petMemorialBlue = {
  ...petMemorial,
  slug: "pet-memorial-candle-blue" as const,
  name: "Pet Memorial Candle Blue Sky",
  blurb: "A memorial for a beloved pet under a calm blue sky: their photo in soft sunlight, your words, and a candle that family and friends light. Shared with one link.",

  art: "/templates/memorial-blue/v1",
  shareCard: "/share-card-pet-memorial-blue.jpg",
  sharePic: "demo-cat",
  thumb: "/templates/memorial-blue/v1/thumb.webp",

  colors: { ...petMemorial.colors, accent: "#435f93", second: "#435f93", mark: "#435f93", ink: "#28365a", card: "#dfe8f4", backdrop: "#dfe8f4", letters: ["#28365a", "#28365a", "#28365a", "#28365a", "#28365a", "#28365a"] },

  stampPic: "demo-cat",
  hero: { pic: "demo-cat" },
  thanksPic: "demo-cat",
  confetti: { base: "/templates/memorial-blue/v1/confetti-", count: 0 },

  verse: "You curled up in our quiet evenings\nand made our house a home.\nWe will carry you with us, always.",
  words: { ...petMemorial.words, title: "Milo", join: "2012 – 2026" },
  demo: { child: "Milo", time: "", venue: "", address: "" },
} satisfies PostcardDesign;
