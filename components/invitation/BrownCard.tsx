/* eslint-disable @next/next/no-img-element */
import type { StreetText } from "./GiftStreet";

const RIMG = "/templates/christmas-brown-door/v1";

/** the ornaments at the sides of the card */
const HANGING = ["pink", "gold", "onion", "teal", "snow", "candy", "pine", "bell"];

/** the striped ribbon sweeping across a corner of the card */
function Ribbon({ at }: { at: string }) {
  return (
    <svg className={`bf-ribbon ${at}`} viewBox="0 0 140 110" fill="none" strokeLinecap="butt">
      {["#c8392f", "#e8883a", "#e9a0a4", "#2f6b46"].map((c, i) => <path key={c} d={`M-6 ${96 - i * 15}C30 ${94 - i * 15} 38 ${52 - i * 11} 66 ${40 - i * 9}S ${122 - i * 9} ${26 - i * 8} ${128 - i * 12} -8`} stroke={c} strokeWidth="9.5" />)}
    </svg>
  );
}

/** a string of little coloured lamps hanging across the top */
function Lights() {
  const drops = [[14, 12], [48, 22], [84, 27], [120, 24], [156, 14], [194, 14], [230, 24], [266, 27], [302, 22], [336, 12]];
  return (
    <svg className="bf-lights" viewBox="0 0 350 50" preserveAspectRatio="xMidYMin meet">
      <path d="M-4 4Q86 46 175 8Q264 46 354 4" fill="none" stroke="#2f5a40" strokeWidth="1.6" />
      {drops.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y + 1}) rotate(${i % 2 ? 14 : -14})`}>
          <rect x="-2.4" y="-1" width="4.8" height="4" fill="#2f5a40" />
          <path className="bf-bulb" style={{ animationDelay: `-${(i * 0.37) % 2}s` }} d="M0 3C5.4 5 5.6 11 0 17C-5.6 11 -5.4 5 0 3Z" fill={["#d4453a", "#e9a23a", "#e58f98", "#3f8a5c"][i % 4]} stroke="#4a2a1e" strokeWidth=".9" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Christmas Brown Door: the front of the invitation card, dressed for the feast. Ribbons and a string of lamps across the top, the tree
 * from the room, the title in big seventies letters, the facts of the evening, and at the foot the ribbons again;
 * holly and a bird beside the tree, ornaments at the sides. `children` is the reply button (or the note that the answer was sent).
 */
export function BrownCardFace({ text, blocks, children }: { text: StreetText; blocks: { label: string; text: string }[]; children: React.ReactNode }) {
  const host = text.host.replace(/^Hosted by /, "");
  const map = text.mapUrl || (text.place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([text.place, text.address].filter(Boolean).join(", "))}` : "");
  return (
    <>
      <span className="bf-deco" aria-hidden="true">
        <Ribbon at="bf-tl" /><Ribbon at="bf-tr" /><Ribbon at="bf-bl" /><Ribbon at="bf-br" />
        <Lights />
        {HANGING.map((n) => <span key={n} className={`bf-hang bf-${n}`}><img src={`${RIMG}/orn-${n}.webp`} alt="" draggable={false} /></span>)}
        <img className="bf-holly" src={`${RIMG}/orn-holly.webp`} alt="" draggable={false} />
        <img className="bf-bird" src={`${RIMG}/orn-bird.webp`} alt="" draggable={false} />
      </span>
      <div className="bf-body">
        <img className="bf-tree" src={`${RIMG}/card-tree.webp`} alt="" draggable={false} />
        {text.intro && <p className="bf-intro">{text.intro}</p>}
        {text.title && <p className="bf-title">{text.title}</p>}
        <p className="bf-when">{text.when}{text.time ? <> <span>|</span> {text.time.replace(/^at /, "")}</> : null}</p>
        {host && <p className="bf-host">Hosted by {host}</p>}
        {text.place && <p className="bf-place">{text.place}</p>}
        {text.address && <p className="bf-addr">{text.address}</p>}
        {map && <a className="bf-map" href={map} target="_blank" rel="noopener noreferrer">{text.directions || "Get location"}</a>}
        {blocks.map((d, i) => <div key={i} className="bf-block">{d.label && <p className="bf-label">{d.label}</p>}<p className="bf-para">{d.text}</p></div>)}
        {text.replyBy && <p className="bf-by">Please RSVP until {text.replyBy.replace(/^by /, "")}</p>}
        {children}
      </div>
    </>
  );
}
