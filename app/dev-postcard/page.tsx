import { notFound } from "next/navigation";
import { Postcard } from "@/components/postcard/Postcard";
import type { CozyScreen } from "@/components/invitation/CozyCity";
import { demoContent } from "@/lib/demo";
import { postcardDesign, POSTCARD_SLUGS } from "@/lib/designs/postcard";

/** Local only: a postcard with its demo words, without the database. /dev-postcard?d=<slug>&s=cover|street|rsvp (and, to try long words, &n=name &v=venue &a=address) */
export default async function DevPostcard({ searchParams }: { searchParams: Promise<{ s?: string; d?: string; n?: string; v?: string; a?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { s, d = POSTCARD_SLUGS[0], n, v, a } = await searchParams;
  const design = postcardDesign(d);
  if (!design) notFound();
  const sample = demoContent(new Date(), d);
  const content = {
    ...sample,
    couple: n ? { ...sample.couple, first: n.slice(0, 40) } : sample.couple,
    event: { ...sample.event, ...(v && { venue: v.slice(0, 80) }), ...(a && { address: a.slice(0, 120) }) },
  };
  return (
    <>
      {/* where scripts/postcard-pictures.mjs writes this design's pictures */}
      <div hidden id="pc-files" data-thumb={design.thumb} data-share={design.shareCard} data-pic={`${design.art}/${design.sharePic}.webp`} data-colors={JSON.stringify(design.colors)} />
      <Postcard template={d} content={content} screen={(s === "print" ? "street" : s) as CozyScreen | undefined} print={s === "print"} calendarHref="#" />
    </>
  );
}
