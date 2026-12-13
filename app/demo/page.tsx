import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoPath } from "@/lib/demo";
import { isBirthdayTemplate, isPartyTemplate } from "@/lib/templates";
import { isMemorialDesign } from "@/lib/designs/postcard";
import { CountView } from "./CountView";
import { DemoTabs, type DemoItem } from "./DemoTabs";

/** One sentence per design: what it is, not what happens inside it. */
const BLURB: Record<string, string> = {
  "sage-story": "An animated wedding invitation in soft watercolour wildflowers, sent to guests as one link.",
  "white-roses": "A classic white and gold animated wedding invitation, sent to guests as one link.",
  "mono-script": "A minimal black and ivory animated wedding invitation with handwritten script.",
  "cupid-script": "A romantic animated wedding invitation with elegant script lettering.",
  "lilac-script": "A soft lilac animated wedding invitation with elegant script lettering.",
  "sage-forest": "A sage green animated wedding invitation with a woodland feel.",
  "christmas-party": "A cozy red and green animated invitation for a Christmas party or dinner.",
  "christmas-velvet": "An elegant plum and gold animated invitation for a Christmas party or dinner.",
  "peach-website": "A one-page wedding website in soft peach, shared with guests as one link.",
  "burgundy-olive-website": "A one-page wedding website in burgundy and olive, shared with guests as one link.",
  "chandelier-garden-website": "A one-page wedding website in sage, dusty blue and mauve, shared with guests as one link.",
  "country-dahlia-wedding-website": "A one-page wedding website for a country or garden wedding, shared with guests as one link.",
  "christmas-amsterdam": "An illustrated animated invitation for a Christmas party, in snowy winter blues.",
  "christmas-paris": "An illustrated animated invitation for a Christmas party, in Paris evening colours.",
  "christmas-new-york": "An illustrated animated invitation for a Christmas party, in New York at blue hour.",
  "christmas-brown-door": "A snowy front door, then a cozy room with a Christmas tree, a sleeping cat and a hidden invitation.",
  "disco-maltipu-birthday": "An illustrated animated invitation for a girls' birthday party: a maltipoo with a glass of wine, wrecking balls and a disco floor.",
  "party-animals-birthday": "An animated birthday postcard for a children's party: it flips to one screen with party animals, the details, directions and the reply.",
};

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Invitation demos", description: "Open a live demo of every design. Nothing is saved or sent.", robots: { index: false, follow: false } };

/** All designs with a link to a live demo of each: for showing customers what they get, without logging in and without any editing. */
export default async function DemoGallery() {
  const { data } = await createAdminClient().from("templates").select("slug, name, description").eq("is_active", true).order("created_at");
  const list = data ?? [];
  const items: DemoItem[] = list.map((t) => ({ slug: t.slug, name: t.name, blurb: BLURB[t.slug] ?? t.description ?? "", href: demoPath(t.slug), topic: isMemorialDesign(t.slug) ? "petloss" : isBirthdayTemplate(t.slug) ? "birthday" : isPartyTemplate(t.slug) ? "christmas" : "wedding" }));
  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="mb-2 text-center font-serif text-3xl">Invitation demos</h1>
      <p className="mx-auto mb-8 max-w-xl text-center text-sm text-stone-600">Tap a design to open its live demo, exactly as your guests would see it. Nothing here is saved or sent.</p>
      <DemoTabs items={items} />
      <CountView page="list" />
    </main>
  );
}
