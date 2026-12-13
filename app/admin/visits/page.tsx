import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Demo visits" };

type Row = { page: string; day: string; views: number };

/** How many times the demos were opened: all together, and demo by demo. */
export default async function DemoVisits() {
  await requireAdmin();
  const db = createAdminClient();
  const rows: Row[] = [];
  let missing = false;
  // the database hands out at most 1000 rows at a time
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("demo_views").select("page, day, views").order("day").order("page").range(from, from + 999);
    if (error) { missing = true; break; }
    rows.push(...(data as Row[]));
    if (data.length < 1000) break;
  }
  const { data: templates } = await db.from("templates").select("slug, name");
  const name = new Map((templates ?? []).map((t) => [t.slug, t.name]));
  const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const today = ago(0), week = ago(6), month = ago(29);
  const sum = (list: Row[], since = "") => list.reduce((n, r) => (r.day >= since ? n + r.views : n), 0);
  const demos = [...new Set(rows.filter((r) => r.page !== "list").map((r) => r.page))]
    .map((page) => { const own = rows.filter((r) => r.page === page); return { page, name: name.get(page) ?? page, today: sum(own, today), week: sum(own, week), month: sum(own, month), all: sum(own) }; })
    .sort((a, b) => b.all - a.all);
  const opened = rows.filter((r) => r.page !== "list"), list = rows.filter((r) => r.page === "list");
  const cell: React.CSSProperties = { padding: "10px 12px", textAlign: "right", borderTop: ".5px solid var(--ui-hair)", fontVariantNumeric: "tabular-nums" };
  const columns = ["Today", "7 days", "30 days", "All time"];
  const line = (label: React.ReactNode, v: number[], bold = false) => (
    <tr style={{ fontWeight: bold ? 700 : 400 }}>
      <th scope="row" style={{ ...cell, textAlign: "left", fontWeight: "inherit" }}>{label}</th>
      {v.map((n, i) => <td key={i} style={cell}>{n}</td>)}
    </tr>
  );
  return (
    <div className="ui">
      <header className="ui-top">
        <div className="ui-bar" style={{ paddingLeft: 18 }}>
          <div className="ui-bar-title"><h1>Demo visits</h1></div>
          <Link className="ui-btn ui-btn-gray ui-btn-sm" href="/admin">‹ Admin</Link>
        </div>
      </header>
      <main className="ui-wrap" style={{ maxWidth: "48rem", paddingTop: 16, paddingBottom: 56 }}>
        {missing ? (
          <div className="ui-card"><p style={{ margin: 0 }}>The visit counter is not set up in the database yet. Run the file <b>supabase/migrations/0054_demo_views.sql</b> once in the Supabase SQL editor.</p></div>
        ) : (
          <>
            <div className="ui-card" style={{ overflowX: "auto", padding: 0 }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr><th style={{ ...cell, textAlign: "left", borderTop: 0 }}>Page</th>{columns.map((c) => <th key={c} style={{ ...cell, borderTop: 0 }}>{c}</th>)}</tr></thead>
                <tbody>
                  {line("All demos together", [sum(opened, today), sum(opened, week), sum(opened, month), sum(opened)], true)}
                  {line("The demos list", [sum(list, today), sum(list, week), sum(list, month), sum(list)], true)}
                  {demos.map((d) => <tr key={d.page}><th scope="row" style={{ ...cell, textAlign: "left", fontWeight: 400 }}>{d.name}</th>{[d.today, d.week, d.month, d.all].map((n, i) => <td key={i} style={cell}>{n}</td>)}</tr>)}
                </tbody>
              </table>
            </div>
            <p className="ui-help" style={{ marginTop: 14 }}>A visit is counted once per browser tab. Your own visits while signed in as admin, and robots, are not counted. Days are in UTC.{rows.length === 0 ? " Nothing has been counted yet." : ""}</p>
          </>
        )}
      </main>
    </div>
  );
}
