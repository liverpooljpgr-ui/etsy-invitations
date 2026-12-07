import type { CityDesign } from "./types";

const DIR = "/templates/christmas-gift/v1";

export const christmasAmsterdam: CityDesign = {
  slug: "christmas-amsterdam",
  variant: "amsterdam",
  cover: { gift: `${DIR}/gift.webp`, bell: `${DIR}/bell.webp` },
  houses: { dir: DIR, count: 7 },
  shareCard: "/share-card-christmas-amsterdam.jpg",
  songGroups: ["christmas-party"],
};
