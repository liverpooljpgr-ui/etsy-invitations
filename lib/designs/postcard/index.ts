/**
 * The postcard family: simpler than an animated invitation. The guest sees the stamp side, taps, the card flips to ONE slightly
 * moving screen with every fact, "Get directions" and "RSVP". A new theme is one design file and its pictures: see README.md.
 */
import { partyAnimals } from "./party-animals";
import { safariAdventure } from "./safari-adventure";
import { unicornMagic } from "./unicorn-magic";
import { mermaidTale } from "./mermaid-tale";
import { princessCastle } from "./princess-castle";
import { dinoAdventure } from "./dino-adventure";
import { littleAstronaut } from "./little-astronaut";
import { raceDay } from "./race-day";
import { petMemorial } from "./pet-memorial";
import { petMemorialBlue } from "./pet-memorial-blue";
import { petMemorialMeadow } from "./pet-memorial-meadow";
import { sectionsOf } from "./sections";
import type { PostcardDesign } from "./types";

export type { PostcardDesign };
export { SLOTS, type Motion, type Piece, type Slot, type SlotPiece } from "./types";

/** every postcard: a new one is imported above and added here */
const LIST = [partyAnimals, safariAdventure, unicornMagic, mermaidTale, princessCastle, dinoAdventure, littleAstronaut, raceDay, petMemorial, petMemorialBlue, petMemorialMeadow];

export type PostcardSlug = (typeof LIST)[number]["slug"];
export const POSTCARD_DESIGNS: readonly (PostcardDesign & { slug: PostcardSlug })[] = LIST;
export const POSTCARD_SLUGS: readonly PostcardSlug[] = LIST.map((d) => d.slug);
export const postcardDesign = (slug: string | null | undefined): PostcardDesign | undefined => POSTCARD_DESIGNS.find((d) => d.slug === slug);

/** the same entry for every postcard, for the lists that need one per design */
export const forPostcards = <V>(value: (d: PostcardDesign) => V) => Object.fromEntries(POSTCARD_DESIGNS.map((d) => [d.slug, value(d)])) as Record<PostcardSlug, V>;

export const postcardSections = (slug: string | null | undefined) => sectionsOf(postcardDesign(slug) ?? POSTCARD_DESIGNS[0]);
export const isMemorialDesign = (slug: string | null | undefined): boolean => !!postcardDesign(slug)?.memorial;
/** the screens are the same for every postcard */
export const POSTCARD_SECTIONS = sectionsOf(POSTCARD_DESIGNS[0]);
/** "cover" is the stamp side, "street" the party side, "rsvp" the reply form, "thanks" the thank-you card (the names the editor's preview already uses) */
export const POSTCARD_SCREENS = POSTCARD_SECTIONS.map((s) => s.screen);
