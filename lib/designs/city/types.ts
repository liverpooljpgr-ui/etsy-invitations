import type { CzKey } from "@/lib/cozy-texts";

/** Everything that sets one city design apart from another. The street itself is drawn by components/invitation/GiftStreet.tsx. */
export type CityDesign = {
  slug: string;
  /** which street GiftStreet and the stylesheet paint */
  variant: "amsterdam" | "paris" | "newyork";
  /** the present on the cover: its picture, the little thing hanging on it, and how it behaves */
  cover: { gift: string; bell: string; starDots?: boolean; jingle?: boolean };
  /** the street's houses (house1.webp ... houseN.webp), fetched while the cover is on the screen */
  houses: { dir: string; count: number };
  /** the design's own wording where it differs from the family's (lib/cozy-texts.ts) */
  wording?: Partial<Record<CzKey, string>>;
  /** the picture of a shared guest link */
  shareCard: string;
  /** the groups of the music library the host chooses from, in this order */
  songGroups: readonly string[];
};
