import { petMemorial } from "./pet-memorial";
import type { PostcardDesign } from "./types";

/** The pet memorial in a flower meadow under a rainbow: no sun behind the photo, a candle wreathed in blossoms. */
export const petMemorialMeadow = {
  ...petMemorial,
  slug: "pet-memorial-candle-meadow" as const,
  name: "Pet Memorial Candle Rainbow Meadow",
  blurb: "A memorial for a beloved pet in a flower meadow under a rainbow: their photo, your words, and a candle that family and friends light. Shared with one link.",
  noSun: true,

  art: "/templates/memorial-meadow/v1",
  shareCard: "/share-card-pet-memorial-meadow.jpg",
  thumb: "/templates/memorial-meadow/v1/thumb.webp",

  colors: { ...petMemorial.colors, accent: "#55704a", second: "#55704a", mark: "#55704a", ink: "#38432f", card: "#e6ecf5", backdrop: "#e6ecf5", letters: ["#38432f", "#38432f", "#38432f", "#38432f", "#38432f", "#38432f"] },

  confetti: { base: "/templates/memorial-meadow/v1/confetti-", count: 0 },

  verse: "Run free where the flowers never fade.\nWe will meet you again\nat the end of the rainbow.",
  words: { ...petMemorial.words, title: "Biscuit", join: "2015 – 2026" },
  demo: { child: "Biscuit", time: "", venue: "", address: "" },
} satisfies PostcardDesign;
