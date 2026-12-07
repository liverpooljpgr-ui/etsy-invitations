"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyPlan, contentSchema, publishMissing } from "@/lib/content/schema";
import { giveLink, isLinkFor, isMadeLink, linkBase, RANDOM_SLUG } from "@/lib/slug-names";
import { demoPath } from "@/lib/demo";
import { isPartyTemplate, templateSlug } from "@/lib/templates";

const UUID = /^[0-9a-f-]{36}$/i;

export type SaveResult =
  | { ok: true; version: number }
  // `conflict` = someone/something else changed the stored draft since this tab last saved; it carries the stored copy
  | { ok: false; error: string; conflict?: { version: number; draft: unknown } };
export type PublishResult = { ok: true; slug: string } | { ok: false; error: string; missing?: string[] };

/** Autosave: runs as the signed-in user, so RLS + column grants + the content trigger apply. */
export async function saveDraft(id: string, draft: unknown, expectedVersion: number): Promise<SaveResult> {
  if (!UUID.test(id)) return { ok: false, error: "Invalid invitation." };
  const parsed = contentSchema.safeParse(draft);
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    return { ok: false, error: `${i.path.join(" › ")}: ${i.message}` };
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invitation_content")
    .update({ draft: parsed.data })
    .eq("invitation_id", id)
    .eq("draft_version", expectedVersion)
    .select("draft_version");
  if (error) return { ok: false, error: "Could not save. Check your connection and try again." };
  if (!data?.length) {
    // Version mismatch (or the row is no longer visible/editable). Hand the stored copy back so the editor can recover.
    const { data: cur } = await supabase.from("invitation_content").select("draft, draft_version").eq("invitation_id", id).maybeSingle();
    if (cur) return { ok: false, error: "This invitation was changed elsewhere.", conflict: { version: cur.draft_version, draft: cur.draft } };
    return { ok: false, error: "This invitation is no longer editable." };
  }
  return { ok: true, version: data[0].draft_version };
}

async function authorize(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: inv } = await supabase.from("invitations").select("id, slug, plan_code").eq("id", id).maybeSingle(); // RLS: owner or admin
  return inv ? { supabase, user: auth.user, inv } : null;
}

export async function publishInvitation(id: string): Promise<PublishResult> {
  const a = await authorize(id);
  if (!a) return { ok: false, error: "Please sign in again." };

  // An order a buyer started themselves with an Etsy order number stays a draft until the shop owner has checked the number.
  {
    const db = createAdminClient();
    const [{ data: inv }, { data: me }] = await Promise.all([
      db.from("invitations").select("order_id").eq("id", id).maybeSingle(),
      db.from("profiles").select("role").eq("id", a.user.id).maybeSingle(),
    ]);
    if (me?.role !== "admin" && inv?.order_id) {
      const { data: ord } = await db.from("orders").select("payment_status").eq("id", inv.order_id).maybeSingle();
      if (ord?.payment_status === "pending_verification") {
        return { ok: false, error: "We are still checking your Etsy order. Your changes are saved. You can publish as soon as it is confirmed, usually within a few hours. Please try again later." };
      }
    }
  }

  const [{ data: row }, { data: plan }] = await Promise.all([
    a.supabase.from("invitation_content").select("draft, published").eq("invitation_id", id).maybeSingle(),
    a.supabase.from("plans").select("features").eq("code", a.inv.plan_code).single(),
  ]);
  const parsed = contentSchema.safeParse(row?.draft);
  if (!parsed.success || !plan) return { ok: false, error: "Some fields are invalid. Fix them and try again." };
  // which design this invitation uses decides which fields are required (the Christmas party has no beloved names)
  const adminDb = createAdminClient();
  const { data: tRow } = await adminDb.from("invitations").select("template_id").eq("id", id).maybeSingle();
  const { data: tpl } = tRow?.template_id ? await adminDb.from("templates").select("slug").eq("id", tRow.template_id).maybeSingle() : { data: null };
  const missing = publishMissing(parsed.data, tpl?.slug ?? null);
  if (missing.length) return { ok: false, error: "Please complete the required fields first.", missing };

  const snapshot = applyPlan(parsed.data, plan.features);
  const { error } = await createAdminClient().rpc("publish_invitation", { p_actor: a.user.id, p_invitation: id, p_snapshot: snapshot });
  if (error) return { ok: false, error: "Could not publish. Your hosting may be inactive. Please contact Tamara from PIXELINVITE on Etsy." };

  // The guest link is the design's name and whose invitation it is. It is made at the first publish (replacing the random code) and
  // renewed when the names change; the old address is kept in invitation_slug_history and goes to the new one, so links already sent
  // keep working. Addresses chosen by hand are left alone.
  let slug = a.inv.slug;
  const design = templateSlug(tpl?.slug);
  const linkName = demoPath(design).replace("/demo/", ""); // the name customers know the design by
  const base = linkBase(linkName, isPartyTemplate(design), parsed.data.couple.first, parsed.data.couple.second);
  const random = !row?.published && RANDOM_SLUG.test(slug);
  const renew = !!row?.published && (isMadeLink(slug, linkName) || RANDOM_SLUG.test(slug)) && !isLinkFor(slug, base);
  if (base && (random || renew)) {
    const db = createAdminClient();
    const kept = renew ? await db.from("invitation_slug_history").insert({ old_slug: slug, invitation_id: id }) : null;
    if (!kept?.error) {
      const named = await giveLink(db, id, slug, base);
      if (named) { revalidatePath(`/${slug}`); slug = named; }
      else if (renew) await db.from("invitation_slug_history").delete().eq("old_slug", slug);
    }
  }
  revalidatePath(`/${slug}`);
  return { ok: true, slug };
}

export async function unpublishInvitation(id: string): Promise<{ ok: boolean; error?: string }> {
  const a = await authorize(id);
  if (!a) return { ok: false, error: "Please sign in again." };
  const { error } = await createAdminClient().rpc("unpublish_invitation", { p_actor: a.user.id, p_invitation: id });
  if (error) return { ok: false, error: "Could not unpublish." };
  revalidatePath(`/${a.inv.slug}`);
  return { ok: true };
}
