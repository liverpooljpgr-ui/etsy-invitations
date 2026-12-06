import { templateOfSlug } from "@/lib/template-of";
import { isPartyTemplate, isWebsiteTemplate } from "@/lib/templates";
import { createHash } from "node:crypto";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { loadPublicInvitation as load, newerSlug } from "@/lib/public-invitation";
import { parseContent } from "@/lib/content/schema";
import { Experience } from "@/components/invitation/Experience";

/** Link preview (WhatsApp, iMessage…): deliberately generic, so no names or event details show up before the guest opens the invitation. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const inv = await load(slug);
  const live = inv?.status === "published";
  const c = live ? parseContent(inv.content) : null;
  const first = c?.couple.first.trim(), second = c?.couple.second.trim();
  const named = !!(first && second);
  const tpl = live ? await templateOfSlug(slug) : null;
  const isParty = live && isPartyTemplate(tpl);
  const disco = live && tpl === "disco-maltipu-birthday"; // a girls' birthday party, not a Christmas one
  const title = disco ? "You are invited to a birthday party" : isParty ? "You are invited to a Christmas party" : named ? `${first} & ${second}` : live ? "You are invited" : "Invitation";
  const description = isParty ? "Tap to open your invitation." : named ? `Hi, it's ${first} and ${second}. We are kindly inviting you to our event.` : "Tap to open your invitation.";
  // the couple's photo in the arch; a version number in the address makes chat apps fetch it again after the photo changes
  const ph = c?.photo;
  const v = ph ? createHash("sha1").update(`${ph.url}|${ph.cx}|${ph.cy}|${ph.zoom}`).digest("hex").slice(0, 8) : "";
  // the Christmas party has its own preview card (no beloved names, no wedding picture)
  const images = [{ url: isParty ? (tpl === "christmas-velvet" ? "/share-card-velvet.jpg" : tpl === "christmas-amsterdam" ? "/share-card-christmas-amsterdam.jpg" : tpl === "christmas-paris" ? "/share-card-christmas-paris.jpg" : tpl === "christmas-new-york" ? "/share-card-christmas-new-york.jpg?v=2" : tpl === "green-christmas-door" ? "/share-card-green-christmas-door.jpg?v=3" : tpl === "christmas-brown-door" ? "/share-card-christmas-brown-door.jpg" : tpl === "disco-maltipu-birthday" ? "/share-card-disco-maltipu-birthday.jpg" : "/share-card-christmas.jpg") : ph || isWebsiteTemplate(tpl) ? `/${slug}/og?v=${v || "w"}${isWebsiteTemplate(tpl) ? "-" + createHash("sha1").update(`${first}|${second}|${c?.texts?.coverTop ?? ""}`).digest("hex").slice(0, 6) : ""}` : "/share-card.jpg", width: 1200, height: 630, alt: disco ? "Birthday party invitation" : isParty ? "Christmas party invitation" : title }];
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", siteName: "You are invited", images },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

export default async function PublicInvitation({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inv = await load(slug);
  if (!inv) {
    const renewed = await newerSlug(slug); // a link made before the host's name changed: it goes to the renewed address
    if (renewed) permanentRedirect(`/${renewed}`);
    notFound();
  }
  if (inv.status !== "published") {
    return (
      <main className="mx-auto max-w-sm px-5 py-24 text-center">
        <h1 className="font-serif text-2xl mb-2">This invitation is not available</h1>
        <p className="text-sm text-stone-600">The link may have expired or been withdrawn by the host.</p>
      </main>
    );
  }
  return (
    <main className="px-4 py-6">
      <Experience content={parseContent(inv.content)} mode="public" calendarHref={`/${slug}/calendar.ics`} rsvpSlug={slug} template={await templateOfSlug(slug)} />
    </main>
  );
}
