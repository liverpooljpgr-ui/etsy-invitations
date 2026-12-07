import type { CityDesign } from "./types";

const DIR = "/templates/christmas-new-york/v1";

export const christmasNewYork: CityDesign = {
  slug: "christmas-new-york",
  variant: "newyork",
  cover: { gift: `${DIR}/gift.webp`, bell: `${DIR}/bell.webp`, jingle: true },
  houses: { dir: DIR, count: 6 },
  wording: { czCoverTitle: "a Christmas Invitation" },
  shareCard: "/share-card-christmas-new-york.jpg?v=2",
  songGroups: ["christmas-party"],
};
