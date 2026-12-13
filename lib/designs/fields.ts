/**
 * The vocabulary an invitation's editor is built from: fields, grouped into sections (one section is one screen or card of the
 * invitation). A design family lists its sections in the order guests see them; app/editor/[id]/SectionsEditor.tsx draws them.
 * Every field writes to a fixed place of the stored content (lib/content/schema.ts), so a new design cannot change what is saved.
 */
import type { CozyScreen } from "@/components/invitation/CozyCity";
import type { Content } from "@/lib/content/schema";
import type { CzKey } from "@/lib/cozy-texts";

export type TextKey = keyof Content["texts"];

export type FieldDef =
  /** a line of the design's own wording: the field starts with it; the host rewrites or deletes it */
  | { type: "wording"; key: CzKey | TextKey; label: string; max: number; own?: string }
  /** a plain text of the host's own; empty shows the placeholder as a hint only. `rows` makes it a text box */
  | { type: "text"; key: TextKey; label: string; max: number; placeholder: string; rows?: number }
  | { type: "dressNote"; label: string; max: number; placeholder: string; rows: number }
  /** the hosts' name */
  | { type: "host"; label: string; max: number; placeholder: string }
  | { type: "dateTime" }
  /** the invitation's photo, with the crop tool (the editor draws it) */
  | { type: "photo"; label: string }
  /** one of a few choices shown as coloured dots; the first is the default */
  | { type: "choice"; key: TextKey; label: string; options: { id: string; name: string; color: string }[] }
  /** place search, map, name, address and map link */
  | { type: "venue"; searchPlaceholder: string }
  | { type: "music"; help: string }
  | { type: "rsvpDeadline"; label: string }
  | { type: "rsvpEmail"; label: string }
  | { type: "maxParty"; label: string }
  | { type: "heading"; text: string }
  | { type: "help"; text: string }
  /** two fields side by side */
  | { type: "row"; fields: FieldDef[] };

export type SectionDef = {
  /** the screen of the invitation the preview shows while this section is edited */
  screen: CozyScreen;
  /** the short name on the phone wizard's tab */
  step: string;
  /** the section's heading; the editor puts its number in front */
  title: string;
  /** set only where the design lets the host hide this screen: the number kept in `content.hidden` (the renderer must honour it) */
  hideAs?: number;
  fields: FieldDef[];
};
