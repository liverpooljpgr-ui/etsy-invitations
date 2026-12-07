import type { SectionDef } from "@/lib/designs/fields";

/** The city family (a present on the cover, then a walk down a Christmas street): its editor, screen by screen. */
export const CITY_SECTIONS: readonly SectionDef[] = [
  {
    screen: "cover", step: "Cover", title: "Cover · the present",
    fields: [
      { type: "wording", key: "czCoverTop", label: "Small line at the top", max: 60 },
      { type: "wording", key: "czCoverTitle", label: "Title", max: 60 },
      { type: "wording", key: "czCoverHint", label: "Line under the present", max: 60 },
      { type: "music", help: "Plays when your guest taps the present. Your own MP3 can be up to 4 MB; please use music you have the right to share." },
    ],
  },
  {
    screen: "street", step: "Invitation", title: "Invitation · the street",
    fields: [
      { type: "wording", key: "czIntro", label: "Small line above the title", max: 60 },
      { type: "wording", key: "czTitle", label: "Title", max: 60 },
      { type: "host", label: "Hosted by (the hosts' name)", max: 40, placeholder: "The Martins" },
      { type: "dateTime" },
      { type: "wording", key: "czWhere", label: "Button", max: 30 },
    ],
  },
  {
    screen: "place", step: "Place", title: "Place · the street goes on",
    fields: [
      { type: "wording", key: "czPlaceIntro", label: "Small line above the place", max: 60 },
      { type: "venue", searchPlaceholder: "Restaurant or home, an address or a Google Maps link" },
      { type: "row", fields: [
        { type: "wording", key: "czDirections", label: "Map link text", max: 40 },
        { type: "wording", key: "czDetailsButton", label: "Button", max: 30 },
      ] },
    ],
  },
  {
    screen: "details", step: "Details", title: "Details · by the Christmas tree",
    fields: [
      { type: "wording", key: "czDetailsTitle", label: "Title", max: 40 },
      { type: "text", key: "detailsExtraTitle", label: "First block · heading", max: 30, placeholder: "Secret Santa" },
      { type: "text", key: "detailsExtraText", label: "First block · text", max: 300, placeholder: "Bring one small wrapped gift, up to $20. Keep it small and thoughtful.", rows: 2 },
      { type: "text", key: "detailsDressCode", label: "Second block · heading", max: 30, placeholder: "Dress code" },
      { type: "dressNote", label: "Second block · text", max: 160, placeholder: "Festive but comfortable: warm knits, velvet and a touch of red.", rows: 2 },
      { type: "wording", key: "czComeButton", label: "Button", max: 40 },
      { type: "help", text: "Two blocks fit above the tree. Leave a block empty and it is not shown." },
    ],
  },
  {
    screen: "reply", step: "RSVP", title: "RSVP · under the star",
    fields: [
      { type: "wording", key: "czReplyTitle", label: "Title", max: 40 },
      { type: "rsvpDeadline", label: "Reply by" },
      { type: "wording", key: "czClosing", label: "Warm line", max: 140 },
      { type: "wording", key: "czDown", label: "Link back to the street", max: 40 },
      { type: "rsvpEmail", label: "Reply to (email)" },
      { type: "maxParty", label: "Most guests in one reply" },
      { type: "heading", text: "The reply form" },
      { type: "wording", key: "rsvpFoodLabel", label: "Food question", max: 60, own: "Food allergy, if any" },
      { type: "help", text: "Guests reply in the invitation until the “Reply by” date. After that day the form closes and guests see your e-mail address. You will see every reply in the Guest link tab once the invitation is published." },
    ],
  },
];
