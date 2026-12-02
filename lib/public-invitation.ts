import { createAdminClient, createAnonClient } from "@/lib/supabase/admin";

export type PublicInvitation = { status: string; title?: string; content?: unknown; hosting_grace?: boolean } | null;

/** The address an old guest link was renewed to (see invitation_slug_history), or null. */
export async function newerSlug(slug: string): Promise<string | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 60) return null;
  try {
    const db = createAdminClient();
    const { data: h } = await db.from("invitation_slug_history").select("invitation_id").eq("old_slug", slug).maybeSingle();
    if (!h) return null;
    const { data: inv } = await db.from("invitations").select("slug").eq("id", h.invitation_id).maybeSingle();
    return inv && inv.slug !== slug ? inv.slug : null;
  } catch { return null; } // before the table exists, there is nothing to look up
}

export async function loadPublicInvitation(slug: string): Promise<PublicInvitation> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 40) return null;
  const { data } = await createAnonClient().rpc("get_public_invitation", { p_slug: slug });
  return (data as PublicInvitation) ?? null;
}
