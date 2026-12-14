import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Experience } from "@/components/invitation/Experience";
import { demoContent, designOfDemo, etsyListing, newerDemoAddress } from "@/lib/demo";
import { TEMPLATES, type TemplateSlug } from "@/lib/templates";
import { createAdminClient } from "@/lib/supabase/admin";
import { postcardDesign } from "@/lib/designs/postcard";
import { TabletDemo } from "./TabletDemo";
import { CountView } from "../CountView";

export const dynamic = "force-dynamic"; // the sample date is always in the future

async function nameOf(slug: string): Promise<string | null> {
  const { data } = await createAdminClient().from("templates").select("name, is_active").eq("slug", slug).maybeSingle();
  return data?.is_active ? data.name : null;
}

export async function generateMetadata({ params }: { params: Promise<{ template: string }> }): Promise<Metadata> {
  const { template: address } = await params;
  const template = designOfDemo(address);
  const name = (TEMPLATES as readonly string[]).includes(template) ? await nameOf(template) : null;
  return { title: name ? `${name} · demo` : "Demo", description: "A live demo of the invitation. Nothing is saved or sent.", robots: { index: false, follow: false } };
}

/** A demo of one design for anyone with the link: the real invitation with sample names, no login, nothing to edit, nothing sent. */
export default async function DemoPage({ params, searchParams }: { params: Promise<{ template: string }>; searchParams: Promise<{ bare?: string }> }) {
  const { template: address } = await params;
  const { bare } = await searchParams;
  const newer = newerDemoAddress(address); // an old demo address goes to the new one
  if (newer) redirect(`/demo/${newer}${bare ? `?bare=${encodeURIComponent(bare)}` : ""}`);
  const template = designOfDemo(address);
  if (!(TEMPLATES as readonly string[]).includes(template) || !(await nameOf(template))) notFound();
  const etsy = etsyListing(template);
  // Christmas Brown Door has its own words and music button at the top: there the Etsy button stands at the bottom (and the sound button above it)
  const etsyBelow = template === "christmas-brown-door";
  const experience = <Experience content={demoContent(new Date(), template)} mode="public" calendarHref={`/demo/calendar.ics?t=${template}`} template={template as TemplateSlug} />;
  const design = postcardDesign(template);
  return (
    <main className="px-4 py-6">
      {!bare && (
        <Link
          href="/demo"
          style={{ position: "fixed", top: 10, left: 10, zIndex: 60, padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,.88)", color: "#333", font: "600 12px/1 system-ui, sans-serif", letterSpacing: ".04em", boxShadow: "0 2px 10px rgba(0,0,0,.18)", textDecoration: "none", backdropFilter: "blur(6px)" }}
        >
          ← All demos
        </Link>
      )}
      {!bare && etsy && (
        <a
          href={etsy}
          className="demo-etsy"
          target="_blank"
          rel="noopener noreferrer"
          style={{ position: "fixed", top: 10, right: 10, zIndex: 60, width: "max-content", maxWidth: "calc(100vw - 130px)", padding: "12px 22px", borderRadius: 999, background: "#F1641E", color: "#fff", font: "700 14px/1.2 system-ui, sans-serif", letterSpacing: ".05em", textAlign: "center", textDecoration: "none", boxShadow: "0 3px 12px rgba(0,0,0,.28)", ...(etsyBelow ? { top: "auto", bottom: 10, right: "auto", left: "50%", transform: "translateX(-50%)", maxWidth: "none", whiteSpace: "nowrap" as const, padding: "11px 20px", fontSize: 12 } : {}) }}
        >
          {postcardDesign(template)?.memorial ? "BUY ON ETSY" : "CLICK HERE TO SEE IT ON ETSY"}
        </a>
      )}
      {!bare && etsy && etsyBelow && <style>{".bd-hear{bottom:calc(env(safe-area-inset-bottom, 0px) + 62px)}.gx-browndoor .bd .dc-hint{top:calc(env(safe-area-inset-top, 0px) + 50px)}"}</style>}
      {/* Disco Maltipu Birthday on a phone or tablet: the date stands at the very top, so the Etsy button goes to the bottom and the cover's hint above it */}
      {!bare && etsy && template === "disco-maltipu-birthday" && <style>{"@media (max-width:819px){.demo-etsy{top:auto!important;bottom:10px!important;right:auto!important;left:50%;transform:translateX(-50%);max-width:none!important;white-space:nowrap;padding:11px 20px!important;font-size:12px!important}.gx-disco .bc-hint{bottom:calc(env(safe-area-inset-bottom, 0px) + 54px)!important}}"}</style>}
      {!bare && <CountView page={template} />}
      {/* a memorial: a small Etsy button in the corner, the music button just under it */}
      {!bare && etsy && design?.memorial && <style>{".demo-etsy{padding:10px 15px!important;font-size:12px!important;max-width:none!important;white-space:nowrap}.mc-music{top:calc(env(safe-area-inset-top, 0px) + 54px)!important}"}</style>}
      {design?.memorial && !bare ? <TabletDemo src={`/demo/${address}?bare=1`} sky={`${design.art}/sky.webp`}>{experience}</TabletDemo> : experience}
    </main>
  );
}
