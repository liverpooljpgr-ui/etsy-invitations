"use client";

import { Anton, Courier_Prime, Nothing_You_Could_Do } from "next/font/google";
import { useId, useRef, useState } from "react";
import { crackerSound } from "./birthday-sounds";

// the fonts belong to this design only, so they load only where it is shown
const anton = Anton({ variable: "--font-anton", subsets: ["latin", "latin-ext"], weight: "400" }); // the loud poster title
const script = Nothing_You_Could_Do({ variable: "--font-bscript", subsets: ["latin"], weight: "400" }); // the scribbled words
const mono = Courier_Prime({ variable: "--font-bmono", subsets: ["latin", "latin-ext"], weight: "400" }); // the typewriter lines

/** the three fonts of the design, as the classes that carry them */
export const BIRTHDAY_FONTS = `${anton.variable} ${script.variable} ${mono.variable}`;

/* eslint-disable @next/next/no-img-element */
const BIMG = "/templates/birthday-maltipu/v1";

/** where the dog's picture (1196 x 1550) has its glass of wine and its sunglasses: the animations are drawn over them */
const LENS = "M360 272 L570 345 L545 390 L470 415 L400 375 Z M640 322 L885 312 L880 360 L750 448 L690 415 Z";
const DROPS = [[104, 7, 118, 0], [138, 10, 150, 0.55], [172, 8, 130, 1.05], [208, 12, 160, 0.3], [244, 7, 112, 0.8], [124, 6, 98, 1.5], [226, 6, 104, 1.3]];

const el = (cls: string, name: string) => <img className={`bc-el ${cls}`} src={`${BIMG}/${name}.webp`} alt="" draggable={false} />;

/**
 * Birthday Maltipoo, the cover: a cool maltipoo in sunglasses and a tiara, raising a glass of wine that splashes, among the disco balls,
 * foil balloons and bows of a party, on white. "You're invited, bestie" is scribbled in pink, "I'm getting old" shouts like a poster.
 * Tap anywhere: a holiday cracker pops, confetti flies, and `onOpen` is called.
 */
export function BirthdayCover({ intro = "you're invited, bestie", title = "I'M GETTING OLD", hint = "tap to start the party", onOpen, onTap }: { intro?: string; title?: string; hint?: string; onOpen?: () => void; onTap?: () => void }) {
  const uid = useId().replace(/:/g, ""); // the editor shows a design several times on one page: every svg needs ids of its own
  const [burst, setBurst] = useState(0);
  const done = useRef(false);
  const tap = () => {
    crackerSound(); // the crack first...
    setTimeout(() => { onTap?.(); setBurst((n) => n + 1); }, 130); // ...and the confetti right after it
    if (!done.current) { done.current = true; setTimeout(() => onOpen?.(), 1630); }
  };
  return (
    <div className={`bc ${BIRTHDAY_FONTS}`} data-burst={burst} onClick={tap} role="button" tabIndex={0} aria-label={hint} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") tap(); }}>
      {/* on a tablet the page is wider than the phone's column: more party at the sides */}
      <div className="bc-side" aria-hidden="true">
        {el("bc-s bc-sl-1", "disco-c")}
        {el("bc-s bc-sl-2", "star-b")}
        {el("bc-s bc-sl-3", "glitter")}
        {el("bc-s bc-sl-4", "cake")}
        {el("bc-s bc-sr-1", "heart-b")}
        {el("bc-s bc-sr-2", "lips")}
        {el("bc-s bc-sr-3", "bow-c")}
        {el("bc-s bc-sr-4", "megaphone")}
        {[1, 2, 3, 4].map((n) => <i key={n} className={`bc-tw bc-sw-${n}`} />)}
      </div>
      <div className="bcs"><div className="bci">
        {/* the party, behind the dog */}
        {el("bc-disco-a", "disco-a")}
        {el("bc-star-c", "star-c")}
        {el("bc-heart-a", "heart-a")}
        {el("bc-star-a", "star-a")}
        {el("bc-disco-b", "disco-b")}

        <div className="bc-dogbox">
          <div className="bc-dog">
            <img className="bc-dogimg" src={`${BIMG}/dog.webp`} alt="" draggable={false} />
            <svg className="bc-fx" viewBox="0 0 1196 1539" aria-hidden="true">
              <defs>
                <clipPath id={`${uid}S`}><ellipse cx="165" cy="518" rx="118" ry="24" /></clipPath>
                <clipPath id={`${uid}L`}><path d={LENS} /></clipPath>
                <linearGradient id={`${uid}G`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
              </defs>
              {/* the wine moves in the glass */}
              <g clipPath={`url(#${uid}S)`}><g className="bc-wave"><path d="M-300 518 q30 -13 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V560 H-300 Z" fill="#ee9ca4" opacity=".7" /></g></g>
              {/* and splashes */}
              {DROPS.map(([x, r, h, d], i) => <g key={i} className="bc-drop" style={{ "--h": `${h}px`, "--dx": `${(i % 2 ? 1 : -1) * (10 + (i * 7) % 28)}px`, animationDelay: `${d}s` } as React.CSSProperties}><circle cx={x} cy="505" r={r * 2} fill="#d96b7d" /><circle cx={x - r * .4} cy={505 - r * .4} r={r * .6} fill="#fff" opacity=".7" /></g>)}
              {/* a sweep of light across the sunglasses */}
              <g clipPath={`url(#${uid}L)`}><rect className="bc-glint" x="300" y="250" width="110" height="260" fill={`url(#${uid}G)`} transform="skewX(-22)" /></g>
            </svg>
          </div>
          <img className="bc-crown" src={`${BIMG}/crown.webp`} alt="" draggable={false} />
          <span className="bc-csp bc-csp-1" /><span className="bc-csp bc-csp-2" /><span className="bc-csp bc-csp-3" />
        </div>

        {/* in front of it */}
        <img className="bc-stars bc-stars-1" src={`${BIMG}/glitter.webp`} alt="" draggable={false} />
        <img className="bc-stars bc-stars-2" src={`${BIMG}/glitter.webp`} alt="" draggable={false} />
        <img className="bc-cake" src={`${BIMG}/cake.webp`} alt="" draggable={false} />
        {[1, 2, 3, 4, 5, 6].map((n) => <i key={n} className={`bc-tw bc-tw-${n}`} aria-hidden="true" />)}

        {/* the words */}
        <p className="bc-intro">{intro}</p>
        <h1 className="bc-title">{title}</h1>
        <p className="bc-hint"><span>{hint}</span></p>
        <div className="bc-confetti" key={burst} aria-hidden="true">
          {burst > 0 && Array.from({ length: 34 }, (_, i) => <b key={i} style={{ "--a": `${(i / 34) * 360 + (i % 3) * 9}deg`, "--d": `${120 + (i * 53) % 190}px`, "--c": ["#f4a6b8", "#1b1a1c", "#c9ccd2", "#fff", "#e56f93"][i % 5], "--s": `${6 + (i * 7) % 9}px`, animationDelay: `${(i % 6) * 0.02}s` } as React.CSSProperties} />)}
        </div>
      </div></div>
    </div>
  );
}
