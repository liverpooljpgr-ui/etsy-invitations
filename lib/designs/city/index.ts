import { christmasAmsterdam } from "./amsterdam";
import { christmasNewYork } from "./new-york";
import { christmasParis } from "./paris";
import { CITY_SECTIONS } from "./sections";
import type { CityDesign } from "./types";

export type { CityDesign };
export { CITY_SECTIONS };

/** The city designs. A new one: its manifest beside these, a line here, its pictures and street (see CityDesign). */
export const CITY_DESIGNS: readonly CityDesign[] = [christmasAmsterdam, christmasParis, christmasNewYork];

export const cityDesign = (slug: string | null | undefined): CityDesign | undefined => CITY_DESIGNS.find((d) => d.slug === slug);
export const cityByVariant = (variant: string): CityDesign | undefined => CITY_DESIGNS.find((d) => d.variant === variant);

/** The screens of a city invitation in order (the editor's preview and the PDF walk through them). */
export const CITY_SCREENS = CITY_SECTIONS.map((s) => s.screen);
