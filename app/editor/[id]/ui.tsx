"use client";

/** The building blocks of the editor's form: a section, a field with its label, a switch and a file button. */
import { createContext, useContext } from "react";

/** The field in focus tells the preview (a phone) which area to show. */
export const PvFocus = createContext<(k: string | null) => void>(() => {});
/** The area of the preview that belongs to the field being edited keeps its red dashed border for as long as the field has the focus. */
export const PvEdit = createContext<(k: string | null) => void>(() => {});

export const inputCls = "ui-input";

export function Field({ label, children, pv }: { label: string; children: React.ReactNode; pv?: string }) {
  return <label className="ui-field" data-pv={pv}><span className="ui-label">{label}</span>{children}</label>;
}

/** iOS-style switch. */
export function Switch({ on, onChange, label, small }: { on: boolean; onChange: (v: boolean) => void; label: string; small?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={small ? "ui-switch ui-switch-sm" : "ui-switch"}>
      <span />
    </button>
  );
}

/** A "choose file" capsule (the native file input is hidden). */
export function FilePick({ accept, label, onFile }: { accept: string; label: string; onFile: (f: File | undefined) => void }) {
  return (
    <label className="ui-btn ui-btn-soft">
      {label}
      <input type="file" accept={accept} hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
    </label>
  );
}

/** Focusing any field scrolls the live preview to the matching card (desktop side-by-side only). */
export function Section({ title, n, children, toggle, mobileHidden, pv, toggleLabel }: { title: string; n?: number; children: React.ReactNode; toggle?: { on: boolean; set: (v: boolean) => void }; mobileHidden?: boolean; pv?: string; toggleLabel?: string }) {
  const focusKey = useContext(PvFocus);
  const editKey = useContext(PvEdit);
  const jump = (e: React.SyntheticEvent<HTMLElement>) => {
    const key = (e.target as HTMLElement).closest("[data-pv]")?.getAttribute("data-pv") ?? pv;
    // a phone: the small preview window follows the field (see pvKey in EditorForm)
    if (!window.matchMedia("(min-width: 1024px)").matches) { focusKey(key ?? null); return; }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the preview shows the area of the field that has the focus (a website-type design names its areas with data-pv; the other designs scroll to their card);
    // only the preview panel scrolls: scrollIntoView would also move the whole page under the cursor
    let card: HTMLElement | null = null;
    if (key) card = Array.from(document.querySelectorAll<HTMLElement>(`aside [data-pv="${key}"]`)).find((x) => x.getClientRects().length > 0) ?? null;
    else if (n) card = document.querySelector<HTMLElement>(`aside [data-card="${n}"]`);
    if (!card) return;
    let box = card.parentElement;
    while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    if (!box) return;
    const c = card.getBoundingClientRect(), b = box.getBoundingClientRect();
    box.scrollTo({ top: box.scrollTop + (c.top - b.top) - (b.height - c.height) / 2, behavior: reduce ? "auto" : "smooth" });
    if (key) { card.classList.remove("pv-flash"); void card.offsetWidth; card.classList.add("pv-flash"); setTimeout(() => card?.classList.remove("pv-flash"), 1700); }
  };
  const cut = title.indexOf(" · ");
  const num = cut > 0 ? title.slice(0, cut).replace(/^(Card|Screen) /, "") : "";
  const name = cut > 0 ? title.slice(cut + 3) : title;
  return (
    <section
      onFocus={(e) => { jump(e); editKey((e.target as HTMLElement).closest("[data-pv]")?.getAttribute("data-pv") ?? pv ?? null); }}
      onBlur={(e) => { const to = e.relatedTarget as HTMLElement | null; if (!to || !to.closest(".ui-section")) editKey(null); }}
      onClickCapture={jump} className={`ui-section ${mobileHidden ? "max-lg:hidden" : "wiz-in"}`}>
      <div className="ui-sec-row">
        <h2 className="ui-sec-head">{num && <span className="ui-badge">{num}</span>}{name}</h2>
        {toggle && (
          <span className="ui-sec-toggle">
            <span>{toggleLabel ?? "Show page to guests"}</span>
            <Switch small on={toggle.on} onChange={toggle.set} label={`${toggleLabel ?? "Show page to guests"}: ${name}`} />
          </span>
        )}
      </div>
      <div className={`ui-group ${toggle && !toggle.on ? "ui-group-off" : ""}`} inert={toggle && !toggle.on ? true : undefined}>
        <div className={`ui-fields ${toggle && !toggle.on ? "ui-dim" : ""}`}>{children}</div>
      </div>
    </section>
  );
}
