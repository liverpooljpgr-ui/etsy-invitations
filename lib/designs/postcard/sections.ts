import type { SectionDef } from "@/lib/designs/fields";
import type { PostcardDesign } from "./types";
import { MEMORIAL_VERSE } from "./pet-memorial";

/**
 * The editor of a postcard, screen by screen; the grey hints are the design's own words.
 * Where the words are kept (the stored content has fixed places, lib/content/schema.ts):
 *   stamp side: texts.coverBottom (title), texts.venueIntro (the "To:" line), texts.czCoverHint (button)
 *   party side: texts.coverIntro, texts.headline (the big title), texts.saveTheDate, couple.first (the child), texts.closing (the age line)
 */
export const sectionsOf = (d: PostcardDesign): readonly SectionDef[] => (d.memorial ? memorialSections(d) : cardSections(d));

/**
 * The pet memorial's editor. Kept in the stored content as: couple.first = the pet's name, photo = the pet, texts.coverIntro
 * (small line), texts.saveTheDate (years), texts.detailsIntro (the words), texts.closing (from), texts.cardTop (colour).
 */
const memorialSections = ({ words: w, verse }: PostcardDesign): readonly SectionDef[] => [
  {
    screen: "street", step: "Your pet", title: "Your pet",
    fields: [
      { type: "photo", label: "Photo of your pet (a clear photo of the face works best)" },
      { type: "host", label: "Pet's name", max: 20, placeholder: w.title },
      { type: "text", key: "saveTheDate", label: "Years or dates", max: 40, placeholder: w.join },
    ],
  },
  {
    screen: "rsvp", step: "Words", title: "Your words",
    fields: [
      { type: "text", key: "coverIntro", label: "Small line at the top", max: 40, placeholder: w.kicker },
      { type: "text", key: "detailsIntro", label: "A few words", max: 160, placeholder: verse ?? MEMORIAL_VERSE, rows: 3 },
      { type: "text", key: "closing", label: "From", max: 60, placeholder: w.age },
      { type: "heading", text: "The other lines (change them to write in your language)" },
      { type: "text", key: "czCoverHint", label: "Before the candle is lit", max: 60, placeholder: "Tap the candle to light it" },
      { type: "text", key: "czThanks", label: "After it is lit", max: 60, placeholder: "Thank you for remembering" },
      { type: "text", key: "czClosing", label: "After the number of candles (the pet's name follows)", max: 40, placeholder: "candles lit for" },
      { type: "music", help: "It starts when your visitor first taps the page, and they can turn it off. Remove it for a silent memorial. Your own MP3 can be up to 4 MB; please use music you have the right to share." },
      { type: "text", key: "czReplyButton", label: "Share button", max: 30, placeholder: "Share this memorial" },
      { type: "help", text: "Publish, then send your link to family and friends. Everyone can light a candle, and the number of candles grows for all of them." },
    ],
  },
];

const cardSections = ({ words: w, occasion }: PostcardDesign): readonly SectionDef[] => [
  {
    screen: "cover", step: "Stamp side", title: "The stamp side",
    fields: [
      { type: "text", key: "coverBottom", label: "Title", max: 40, placeholder: w.mailTitle },
      { type: "text", key: "venueIntro", label: "After “To:”", max: 60, placeholder: w.to },
      { type: "text", key: "czCoverHint", label: "Button", max: 60, placeholder: w.hint },
      { type: "music", help: "Optional. Plays when your guest flips the card. Your own MP3 can be up to 4 MB; please use music you have the right to share." },
    ],
  },
  {
    screen: "street", step: "Party side", title: "The party side",
    fields: [
      { type: "text", key: "coverIntro", label: "Small line at the top", max: 40, placeholder: w.kicker },
      { type: "text", key: "headline", label: "Big title", max: 40, placeholder: w.title },
      { type: "text", key: "saveTheDate", label: "Line above the name", max: 60, placeholder: w.join },
      { type: "host", label: occasion === "birthday" ? "Birthday child's name" : "Hosted by", max: 20, placeholder: "" }, // empty: a sample name there reads as one already filled in
      { type: "text", key: "closing", label: "Line under the name", max: 40, placeholder: w.age },
      { type: "dateTime" },
      { type: "venue", searchPlaceholder: "A home, a play centre, an address or a Google Maps link" },
      { type: "help", text: "“Get directions” opens the map link, or searches the address when there is no link." },
    ],
  },
  {
    screen: "rsvp", step: "RSVP", title: "The reply form",
    fields: [
      { type: "rsvpDeadline", label: "Reply by" },
      { type: "text", key: "czPhone", label: "Your phone (optional, shown after the reply-by date)", max: 40, placeholder: "999.999.9999" },
      { type: "rsvpEmail", label: "Reply to (email)" },
      { type: "maxParty", label: "Most guests in one reply" },
      { type: "text", key: "rsvpFoodLabel", label: "Food question", max: 60, placeholder: "Food allergy, if any" },
      { type: "help", text: "Guests reply on the card until the “Reply by” date. Your phone and e-mail stay hidden until that day is over. You will see every reply in the Guest link tab once the card is published." },
    ],
  },
  {
    screen: "thanks", step: "Thank you", title: "The thank-you card",
    fields: [
      { type: "text", key: "czThanks", label: "Thank-you for a guest who is coming", max: 160, placeholder: w.thanksYes, rows: 2 },
      { type: "text", key: "czThanksNo", label: "...and for a guest who cannot come", max: 160, placeholder: w.thanksNo, rows: 2 },
      { type: "help", text: "A guest sees this after replying. The preview shows the card of a guest who is coming, with a sample name." },
    ],
  },
];
