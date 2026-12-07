import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Random guest-link codes made by createPurchase look like "k7m2xq9p" (8 characters, no vowels trick letters i / l / o / 0 / 1). */
export const RANDOM_SLUG = /^[a-hj-km-np-z2-9]{8}$/;

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
  н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch",
  ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", є: "ye", і: "i", ї: "yi", ґ: "g",
};

/** "Anna-Maria Škoda" -> "anna" (first word only, letters and numbers only, latin letters). */
export function slugPart(name: string, max = 12): string {
  const first = name.trim().split(/\s+/)[0] ?? "";
  const latin = first.toLowerCase().split("").map((ch) => CYRILLIC[ch] ?? ch).join("");
  return latin.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "").slice(0, max);
}

/** "The Martins" -> "the-martins" (every word, latin letters and numbers only). */
export function slugWords(name: string, max = 28): string {
  const latin = name.toLowerCase().split("").map((ch) => CYRILLIC[ch] ?? ch).join("");
  return latin.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max).replace(/-+$/, "");
}

/**
 * Every guest link is the design's name and then whose invitation it is: "disco-maltipu-birthday-chloe",
 * "christmas-amsterdam-the-martins", "wild-flowers-anna-and-daniel". Empty when the names give nothing usable.
 */
export function linkBase(design: string, party: boolean, first: string, second: string): string {
  const a = slugPart(first), b = slugPart(second);
  const who = party ? slugWords(first) : a && b ? `${a}-and-${b}` : "";
  return who ? `${design}-${who}` : "";
}

/** The longest address, and the one the database took before migration 0044. */
const LIMITS = [80, 40] as const;
const fit = (slug: string, max: number) => slug.slice(0, max).replace(/-+$/, "");

/** Is this address already the one for these names (perhaps with a number, or cut to the old limit)? */
export function isLinkFor(slug: string, base: string): boolean {
  return LIMITS.some((max) => slug === fit(base, max) || (/-\d+$/.test(slug) && fit(base, max - (slug.length - slug.lastIndexOf("-"))) === slug.slice(0, slug.lastIndexOf("-"))));
}

/** Was this address made by the app (so it may be renewed)? Addresses chosen by hand are left alone. The older kinds count too. */
export const isMadeLink = (slug: string, design: string) => slug.startsWith(`${design}-`) || slug.startsWith("christmas-with-") || /^[a-z0-9]+-and-[a-z0-9]+(-|$)/.test(slug);

/** The first free address for these names: the plain one, then -2, -3 … */
async function freeSlug(db: SupabaseClient, base: string, max: number): Promise<string | null> {
  for (let n = 1; n < 50; n++) {
    const tail = n === 1 ? "" : `-${n}`;
    const slug = fit(base, max - tail.length) + tail;
    const [{ data: taken }, { data: reserved }, { data: old }] = await Promise.all([
      db.from("invitations").select("id").eq("slug", slug).maybeSingle(),
      db.from("reserved_slugs").select("slug").eq("slug", slug).maybeSingle(),
      db.from("invitation_slug_history").select("old_slug").eq("old_slug", slug).maybeSingle(),
    ]);
    if (!taken && !reserved && !old) return slug;
  }
  return null;
}

/** Gives the invitation its address; returns it, or null when it could not be changed. */
export async function giveLink(db: SupabaseClient, id: string, from: string, base: string): Promise<string | null> {
  for (const max of LIMITS) {
    const slug = await freeSlug(db, base, max);
    if (!slug) return null;
    const { error } = await db.from("invitations").update({ slug }).eq("id", id).eq("slug", from);
    if (!error) return slug;
    if (error.code !== "23514") return null; // 23514: too long for the database's old limit, so try the shorter one
  }
  return null;
}
