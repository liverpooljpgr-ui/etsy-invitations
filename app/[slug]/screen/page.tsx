import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadPublicInvitation as load } from "@/lib/public-invitation";
import { parseContent } from "@/lib/content/schema";
import { templateOfSlug } from "@/lib/template-of";
import { cozyVariant, isCozyTemplate, isPostcardTemplate } from "@/lib/templates";
import { Postcard } from "@/components/postcard/Postcard";
import { CozyCity, type CozyScreen } from "@/components/invitation/CozyCity";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Invitation", robots: { index: false, follow: false } };

const SCREENS: CozyScreen[] = ["cover", "street", "place", "details", "reply", "thanks"];

/**
 * One screen of a published invitation of the cozy kind (the present or the door, the street, the window, the details card...), standing still on a phone-sized page.
 * It is what the PDF copy photographs (lib/invitation-pdf.ts): the guest's own page needs taps to get from screen to screen.
 */
export default async function CozyScreenPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ s?: string }> }) {
  const { slug } = await params;
  const { s } = await searchParams;
  const print = s === "print"; // a postcard as it is printed
  const screen = print ? "street" : SCREENS.find((x) => x === s);
  const inv = await load(slug);
  const tpl = await templateOfSlug(slug);
  if (!inv || inv.status !== "published" || !screen || !(isCozyTemplate(tpl) || isPostcardTemplate(tpl)) || (print && !isPostcardTemplate(tpl))) notFound();
  if (isPostcardTemplate(tpl)) return <Postcard template={tpl} content={parseContent(inv.content)} screen={screen} print={print} />;
  return <CozyCity variant={cozyVariant(tpl)} content={parseContent(inv.content)} rsvpSlug={slug} calendarHref={`/${slug}/calendar.ics`} screen={screen} />;
}
