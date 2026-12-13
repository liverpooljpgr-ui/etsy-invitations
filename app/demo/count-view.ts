"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { TEMPLATES } from "@/lib/templates";

/** One visit of a demo page (or of the demos list). Not counted: the admin's own visits, robots, and anything outside the live site. */
export async function countDemoView(page: string): Promise<void> {
  if (process.env.VERCEL_ENV !== "production") return; // local work shares the live database: it must not count
  if (page !== "list" && !(TEMPLATES as readonly string[]).includes(page)) return;
  if (/bot|crawl|spider|preview|headless/i.test((await headers()).get("user-agent") ?? "")) return;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (data.user) {
    const { data: me } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
    if (me?.role === "admin") return;
  }
  await createAdminClient().rpc("hit_demo_view", { p_page: page }); // an error (the table is not there yet) is ignored
}
