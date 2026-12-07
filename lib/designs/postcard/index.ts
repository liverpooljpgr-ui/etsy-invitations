/**
 * The postcard family: simpler than an animated invitation. The guest sees the stamp side, taps, the card flips to ONE slightly
 * moving screen with every fact, "Get directions" and "RSVP" (the reply form slides up). Component: components/postcard.
 * A new postcard design: its manifest here, its pictures, and its look in app/templates/postcard.css.
 *
 * Where the words are kept (the stored content has fixed places, lib/content/schema.ts):
 *   stamp side: texts.coverBottom (title), texts.venueIntro (the "To:" line), texts.czCoverHint (hint)
 *   party side: texts.coverIntro, texts.headline (the big colourful title), texts.saveTheDate, couple.first (the child), texts.closing (the age line)
 */
import type { SectionDef } from "@/lib/designs/fields";

export type PostcardDesign = {
  slug: "party-animals-birthday";
  /** folder of its pictures */
  art: string;
  shareCard: string;
  thumb: string;
};

export const partyAnimals: PostcardDesign = {
  slug: "party-animals-birthday",
  art: "/templates/party-animals/v1",
  shareCard: "/share-card-party-animals.jpg",
  thumb: "/templates/party-animals/v1/thumb.webp",
};

export const POSTCARD_DESIGNS: readonly PostcardDesign[] = [partyAnimals];
export const postcardDesign = (slug: string | null | undefined): PostcardDesign | undefined => POSTCARD_DESIGNS.find((d) => d.slug === slug);

export const POSTCARD_SECTIONS: readonly SectionDef[] = [
  {
    screen: "cover", step: "Stamp side", title: "The stamp side",
    fields: [
      { type: "text", key: "coverBottom", label: "Title", max: 40, placeholder: "You've got party mail!" },
      { type: "text", key: "venueIntro", label: "After “To:”", max: 60, placeholder: "a very special party animal" },
      { type: "text", key: "czCoverHint", label: "Button", max: 60, placeholder: "Tap to flip" },
      { type: "music", help: "Optional. Plays when your guest flips the card. Your own MP3 can be up to 4 MB; please use music you have the right to share." },
    ],
  },
  {
    screen: "street", step: "Party side", title: "The party side",
    fields: [
      { type: "text", key: "coverIntro", label: "Small line at the top", max: 40, placeholder: "Calling all" },
      { type: "text", key: "headline", label: "Big colourful title", max: 40, placeholder: "Party Animals" },
      { type: "text", key: "saveTheDate", label: "Line above the name", max: 40, placeholder: "Join us for a wild party celebrating" },
      { type: "host", label: "Birthday child's name", max: 20, placeholder: "Caroline" },
      { type: "text", key: "closing", label: "Line under the name", max: 40, placeholder: "turning 3!" },
      { type: "dateTime" },
      { type: "venue", searchPlaceholder: "A home, a play centre, an address or a Google Maps link" },
      { type: "help", text: "“Get directions” opens the map link, or searches the address when there is no link." },
    ],
  },
  {
    screen: "rsvp", step: "RSVP", title: "The reply form",
    fields: [
      { type: "rsvpDeadline", label: "Reply by" },
      { type: "text", key: "czPhone", label: "Or reply by phone (optional)", max: 40, placeholder: "999.999.9999" },
      { type: "rsvpEmail", label: "Reply to (email)" },
      { type: "maxParty", label: "Most guests in one reply" },
      { type: "text", key: "rsvpFoodLabel", label: "Food question", max: 60, placeholder: "Food allergy, if any" },
      { type: "text", key: "czThanks", label: "Thank-you for a guest who is coming", max: 160, placeholder: "Hooray! We can't wait to party with you.", rows: 2 },
      { type: "text", key: "czThanksNo", label: "...and for a guest who cannot come", max: 160, placeholder: "We will miss you! Thank you for letting us know.", rows: 2 },
      { type: "help", text: "Guests reply on the card until the “Reply by” date. You will see every reply in the Guest link tab once the card is published." },
    ],
  },
];

/** "cover" is the stamp side, "street" the party side, "rsvp" the reply form (the names the editor's preview already uses) */
export const POSTCARD_SCREENS = POSTCARD_SECTIONS.map((s) => s.screen);
