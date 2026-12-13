"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { CopyLink } from "./CopyLink";

export type DemoItem = { slug: string; name: string; blurb: string; href: string; topic: "christmas" | "wedding" | "birthday" | "petloss" };

const TABS = [
  { id: "christmas", label: "Christmas" },
  { id: "wedding", label: "Wedding" },
  { id: "birthday", label: "Birthday" },
  { id: "petloss", label: "Pet loss" },
] as const;

/** The demo gallery: a tab for each topic, and in it a card per design (a small picture of its cover, its name, one sentence). */
export function DemoTabs({ items }: { items: DemoItem[] }) {
  const [tab, setTab] = useState<DemoItem["topic"]>("christmas");
  // The chosen tab is remembered (in the address and for this visit), and so is the place on the page where a demo was opened:
  // coming back (the browser's back, or "All demos") shows the same tab at the same place, not the first tab at the top.
  const remember = (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* it only helps to come back */ } };
  const recall = (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } };
  useLayoutEffect(() => {
    const q = new URLSearchParams(window.location.search).get("tab") ?? recall("demo-tab");
    if (q === "wedding" || q === "christmas" || q === "birthday" || q === "petloss") setTab(q);
    const y = Number(recall("demo-scroll"));
    if (y > 0) {
      try { sessionStorage.removeItem("demo-scroll"); } catch { /* ignore */ }
      requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, y)));
    }
  }, []);
  const choose = (id: DemoItem["topic"]) => {
    setTab(id); remember("demo-tab", id);
    try { const u = new URL(window.location.href); u.searchParams.set("tab", id); window.history.replaceState(window.history.state, "", u); } catch { /* the tab still switches */ }
  };
  const list = items.filter((i) => i.topic === tab);
  return (
    <>
      <div role="tablist" className="mx-auto mb-8 flex w-max max-w-full flex-wrap justify-center gap-1 rounded-full border border-stone-200 bg-white p-1 shadow-sm">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => choose(t.id)}
            className={`rounded-full px-4 py-2 sm:px-6 text-sm font-medium transition ${tab === t.id ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"}`}
          >
            {t.label} <span className={tab === t.id ? "text-stone-300" : "text-stone-400"}>{items.filter((i) => i.topic === t.id).length}</span>
          </button>
        ))}
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a[href^=\"/demo/\"]")) { remember("demo-tab", tab); remember("demo-scroll", String(Math.round(window.scrollY))); } }}>
        {list.map((t) => (
          <li key={t.slug} className="flex items-center gap-5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <Link href={t.href} className="block w-28 shrink-0 overflow-hidden rounded-xl border border-stone-200 shadow-sm transition hover:shadow-md" aria-label={`Open the ${t.name} demo`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/demo-thumbs/${t.slug}.webp?v=2`} alt="" width={112} height={199} loading="lazy" className="block aspect-[300/533] w-full object-cover object-top" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <h2 className="mb-1 font-serif text-lg leading-tight">{t.name}</h2>
              <p className="mb-4 text-sm leading-snug text-stone-600">{t.blurb}</p>
              <div className="flex flex-col items-start gap-2">
                <Link href={t.href} className="rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">Open demo</Link>
                <CopyLink path={t.href} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
