/** What one postcard design says about itself. The layout, the flip, the reply form and the editor are the family's (see README.md). */

/**
 * How a picture moves. "float" drifts up and down (balloons), "bob" flutters (a bird), "sway" rocks (plants), "glow" is a light breathing, "glint" a shine crossing the shape of its picture (glasses), "swing" turns
 * between two angles around `origin` (a wing, an arm), "grow" swells and shrinks around `origin` (bubble gum), "flicker" is a flame,
 * "flutter" is a butterfly's wings, "roam" flies a little round, "spin" turns a wheel, "wave" is a flag in the wind, "twinkle" is a sparkle coming and going, "bloom" is a flower opening from a bud, "unroll" and "roll" are a party whistle blown: its paper tube and its rolled end (how far they go is the design's own, in postcard.css).
 */
export type Motion = {
  type: "float" | "bob" | "sway" | "swing" | "grow" | "flicker" | "glow" | "glint" | "unroll" | "roll" | "flutter" | "spin" | "wave" | "roam" | "twinkle" | "bloom";
  /** one round, in seconds (each type has its own) */
  seconds?: number;
  /** negative starts it partway, so two of a kind do not move together */
  delay?: number;
  /** "swing": the two angles in degrees */
  from?: number;
  to?: number;
  /** the point it turns or grows around, in percent of the picture: "40% 50%" */
  origin?: string;
};

/** Pictures are file names in the design's `art` folder, without ".webp". Layers lie on top of each other (first = underneath) and share one size. */
export type Piece = { pic: string } | { layers: { pic: string; motion?: Motion }[]; /** width / height of the layers: "700/661" */ ratio: string };

export type SlotPiece = Piece & {
  /** moves the whole piece */
  motion?: Motion;
  /** mirror it */
  flip?: boolean;
  /** bigger or smaller than the slot's usual size: 1.1 */
  size?: number;
  /** a nudge in screen pixels (x to the right, y down) */
  x?: number;
  y?: number;
};

/** The places around the words, in the order they are painted (a later one lies over an earlier one). Any of them may stay empty. */
export const SLOTS = [
  "garland", // across the top
  "topLeft", "topRight", // balloons, clouds, planets
  "edgeLeft", "edgeRight", // leaves peeking in from the sides (the right one is mirrored by the layout)
  "accentLeft", "accentRight", // phone only: small sprigs higher up the sides (the right one is mirrored by the layout)
  "ground1", "ground2", "ground3", // grass or similar behind the bottom row
  "sideLeft", "sideRight", // two characters at the sides, above the bottom row
  "bottom1", "bottom2", "bottom3", "bottom4", // the bottom row, left to right
  "bottom5", // a fifth in the row, painted in front: a design that uses it gives it a place in postcard.css
] as const;
export type Slot = (typeof SLOTS)[number];

export type PostcardDesign = {
  slug: string;
  name: string;
  occasion: "birthday" | "christmas" | "memorial";
  /** the pet memorial: not a postcard that flips, but one page with the photo in the sun and a candle (components/memorial) */
  memorial?: true;
  /** a memorial without the golden sunburst behind the photo */
  noSun?: true;
  /** a memorial's own starting message, when the usual one does not suit (the demo pet is a cat) */
  verse?: string;
  /** one sentence for the demo gallery and the store */
  blurb: string;

  /** folder of its pictures */
  art: string;
  shareCard: string;
  /** the one picture on the envelope of the link preview */
  sharePic: string;
  thumb: string;

  colors: {
    /** the title, the buttons, the stamp side's heading */
    accent: string;
    /** "Get directions", the big day number, the music button */
    second: string;
    /** the dotted lines of the date */
    line: string;
    /** the postmark and the second airmail stripe */
    mark: string;
    /** the small writing */
    ink: string;
    /** the stamp side and the reply form */
    paper: string;
    /** the party side */
    card: string;
    /** around the card */
    backdrop: string;
    /** behind the picture on the stamp */
    stamp: string;
    /** the letters of the name, in turn */
    letters: [string, string, string, string, string, string];
  };
  /** CSS font families (the fonts themselves are loaded in app/layout.tsx) */
  fonts: { display: string; hand: string; body: string; /** the child's name, when it has a font of its own */ name?: string };
  /** the name is joined handwriting: no capitals-only for it and the title, and the name in one piece, painted through the letter colours */
  script?: boolean;
  /** the big title stays on one line, made smaller when it is long */
  titleOnOneLine?: boolean;

  /** the picture on the postage stamp */
  stampPic: string;
  /** the big picture of the stamp side */
  hero: SlotPiece;
  scene: Partial<Record<Slot, SlotPiece>>;
  /** the picture above the thank-you */
  thanksPic: string;
  /** a faint pattern behind the party side (a picture's address), if any */
  sprinkles?: string;
  /** air bubbles (or the like) drifting up the party side, over the pictures and under the words */
  rising?: { pic: string; count: number };
  /** what falls as the card turns: `${base}1.webp` … `${base}${count}.webp` */
  confetti: { base: string; count: number };

  /** the words a new card starts with (the host rewrites them in the editor) */
  words: {
    mailTitle: string;
    to: string;
    hint: string;
    postmark: string;
    kicker: string;
    title: string;
    join: string;
    age: string;
    thanksYes: string;
    thanksNo: string;
  };
  /** the songs the editor offers: public/music/<id>.mp3 */
  songs: { id: string; name: string }[];
  /** what the demo shows */
  demo: { child: string; time: string; venue: string; address: string; song?: string };
};
