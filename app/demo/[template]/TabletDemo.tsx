"use client";

import { useEffect, useState } from "react";

const W = 768, H = 1024, BEZEL = 20; // a tablet held upright

/**
 * A memorial demo on a tablet or a computer stands inside a tablet: the same page in a frame of its own (so it lays itself out as on
 * a tablet), scaled to fit the window. A phone keeps the whole screen (`children`).
 */
export function TabletDemo({ src, sky, children }: { src: string; sky: string; children: React.ReactNode }) {
  const [scale, setScale] = useState(0); // 0: a phone, or not measured yet
  useEffect(() => {
    const fit = () => setScale(window.innerWidth < 700 ? 0 : Math.min(1, (window.innerHeight - 96) / (H + BEZEL * 2), (window.innerWidth - 32) / (W + BEZEL * 2)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  if (!scale) return <div className="demo-phone">{children}<style>{"@media (min-width:700px){.demo-phone{visibility:hidden}}"}</style></div>;
  const w = (W + BEZEL * 2) * scale, h = (H + BEZEL * 2) * scale;
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", background: "#e6e1e8" }}>
      <style>{"html{scrollbar-gutter:auto;overflow:hidden}"}</style>
      <div aria-hidden="true" style={{ position: "absolute", inset: -40, background: `url(${sky}) center / cover`, filter: "blur(22px) saturate(.9)" }} />
      <div style={{ position: "absolute", left: "50%", top: "calc(50% + 24px)", width: w, height: h, transform: "translate(-50%, -50%)" }}>
        <div style={{ width: W + BEZEL * 2, height: H + BEZEL * 2, transform: `scale(${scale})`, transformOrigin: "0 0", padding: BEZEL, borderRadius: 52, background: "#17171c", boxShadow: "0 30px 60px rgba(40,25,50,.35), inset 0 0 0 2px #45454f" }}>
          <iframe src={src} title="Demo" allow="web-share; clipboard-write" style={{ display: "block", width: W, height: H, border: 0, borderRadius: 32, background: "#fff" }} />
        </div>
      </div>
    </div>
  );
}
