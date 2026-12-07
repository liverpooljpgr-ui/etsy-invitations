import { notFound } from "next/navigation";
import { Postcard } from "@/components/postcard/Postcard";
import type { CozyScreen } from "@/components/invitation/CozyCity";
import { demoContent } from "@/lib/demo";
import { postcardDesign, POSTCARD_SLUGS } from "@/lib/designs/postcard";

/** Local only: a postcard with its demo words, without the database. /dev-postcard?d=<slug>&s=cover|street|rsvp */
export default async function DevPostcard({ searchParams }: { searchParams: Promise<{ s?: string; d?: string; n?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { s, d = POSTCARD_SLUGS[0], n } = await searchParams;
  const design = postcardDesign(d);
  if (!design) notFound();
  const sample = demoContent(new Date(), d);
  const content = n ? { ...sample, couple: { ...sample.couple, first: n.slice(0, 20) } } : sample;
  return (
    <>
      {/* where scripts/postcard-pictures.mjs writes this design's pictures */}
      <div hidden id="pc-files" data-thumb={design.thumb} data-share={design.shareCard} data-pic={`${design.art}/${design.sharePic}.webp`} data-colors={JSON.stringify(design.colors)} />
      <Postcard template={d} content={content} screen={(s === "print" ? "street" : s) as CozyScreen | undefined} print={s === "print"} calendarHref="#" />
    </>
  );
}
