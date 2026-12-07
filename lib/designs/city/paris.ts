import type { CityDesign } from "./types";

const DIR = "/templates/christmas-paris/v1";

export const christmasParis: CityDesign = {
  slug: "christmas-paris",
  variant: "paris",
  cover: { gift: `${DIR}/gift.webp`, bell: `${DIR}/medal.webp`, starDots: true },
  houses: { dir: DIR, count: 8 },
  wording: { czCoverTitle: "a Christmas Invitation" },
  shareCard: "/share-card-christmas-paris.jpg",
  songGroups: ["christmas-paris", "christmas-party"],
};
