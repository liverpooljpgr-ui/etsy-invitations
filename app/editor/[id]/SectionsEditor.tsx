"use client";

/** Draws the editor of a design family from its list of sections (lib/designs/fields.ts): one section per screen of the invitation. */
import { DateInput, type DateOrder } from "@/components/DateInput";
import { TimeInput } from "@/components/TimeInput";
import { PlaceSearch, type Place } from "@/components/PlaceSearch";
import { MapPicker } from "@/components/MapPicker";
import { SongPicker } from "@/components/SongPicker";
import { isMapsLink } from "@/lib/maps-link";
import type { Content } from "@/lib/content/schema";
import type { CzKey } from "@/lib/cozy-texts";
import type { FieldDef, SectionDef, TextKey } from "@/lib/designs/fields";
import type { TemplateSlug } from "@/lib/templates";
import { Field, FilePick, inputCls, Section } from "./ui";

type Typed = React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;

/** What the fields need from the editor: the draft, how to change it, and the editor's own helpers. */
export type SectionsForm = {
  draft: Content;
  set: <K extends keyof Content>(k: K, v: Content[K]) => void;
  cz: (k: CzKey | TextKey, own?: string) => { value: string; onChange: (e: Typed) => void };
  tp: (k: TextKey) => { value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void };
  template?: TemplateSlug;
  dateOrder?: DateOrder;
  /** the open step of the phone wizard (index of the section) */
  step: number;
  screenToggle: (n: number) => { on: boolean; set: (v: boolean) => void };
  onMusic: (file: File | undefined) => Promise<unknown>;
  /** the photo upload and crop block, drawn by the editor */
  photoField?: React.ReactNode;
  venue: { pos: { lat: number; lng: number } | null; pick: (p: Place) => void; fromLink: (link: string) => Promise<void>; note: string };
};

type Wording = Partial<Record<string, string>>;

function FieldView({ f, form, wording }: { f: FieldDef; form: SectionsForm; wording?: Wording }) {
  const { draft, set, cz, tp, template, dateOrder, onMusic, venue } = form;
  switch (f.type) {
    case "wording":
      return <Field label={f.label}><input className={inputCls} maxLength={f.max} {...cz(f.key, wording?.[f.key] ?? f.own)} /></Field>;
    case "text":
      return (
        <Field label={f.label}>
          {f.rows
            ? <textarea className={inputCls} rows={f.rows} maxLength={f.max} placeholder={f.placeholder} value={draft.texts[f.key]} onChange={(e) => set("texts", { ...draft.texts, [f.key]: e.target.value })} />
            : <input className={inputCls} maxLength={f.max} placeholder={f.placeholder} {...tp(f.key)} />}
        </Field>
      );
    case "dressNote":
      return <Field label={f.label}><textarea className={inputCls} rows={f.rows} maxLength={f.max} placeholder={f.placeholder} value={draft.dressCode.note ?? ""} onChange={(e) => set("dressCode", { ...draft.dressCode, note: e.target.value })} /></Field>;
    case "host":
      return <Field label={f.label}><input className={inputCls} maxLength={f.max} autoComplete="off" placeholder={f.placeholder} value={draft.couple.first} onChange={(e) => set("couple", { ...draft.couple, first: e.target.value })} /></Field>;
    case "photo":
      return <div className="ui-field"><span className="ui-label">{f.label}</span>{form.photoField}</div>;
    case "choice": {
      const now = draft.texts[f.key] || f.options[0].id;
      return (
        <div className="ui-field">
          <span className="ui-label">{f.label}</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {f.options.map((o) => (
              <button key={o.id} type="button" aria-pressed={now === o.id} onClick={() => set("texts", { ...draft.texts, [f.key]: o.id })} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 999, cursor: "pointer", font: "inherit", background: "#fff", border: 0, boxShadow: now === o.id ? `0 0 0 2px ${o.color}` : "0 0 0 1px rgba(0,0,0,.14)" }}>
                <i aria-hidden="true" style={{ width: 16, height: 16, borderRadius: "50%", background: o.color }} />{o.name}
              </button>
            ))}
          </div>
        </div>
      );
    }
    case "dateTime":
      return (
        <div className="ui-two">
          <Field label="Date"><DateInput order={dateOrder} value={draft.event.date} onChange={(date) => set("event", { ...draft.event, date })} /></Field>
          <Field label="Time"><TimeInput value={draft.event.time} onChange={(time) => set("event", { ...draft.event, time })} /></Field>
        </div>
      );
    case "venue":
      return (
        <>
          <PlaceSearch label="Find the place" placeholder={f.searchPlaceholder} onPick={venue.pick} />
          <MapPicker query={[draft.event.venue, draft.event.address].filter(Boolean).join(", ")} center={venue.pos} onPick={venue.pick} />
          <Field label="Name of the place"><input className={inputCls} maxLength={120} value={draft.event.venue} onChange={(e) => set("event", { ...draft.event, venue: e.target.value })} /></Field>
          <Field label="Full address (Enter starts a new line)">
            <textarea className={inputCls} rows={3} maxLength={300} value={draft.event.address} onChange={(e) => set("event", { ...draft.event, address: e.target.value })} />
          </Field>
          <Field label="Map link (https://…)">
            <input className={inputCls} inputMode="url" maxLength={500} value={draft.event.mapUrl} onChange={(e) => set("event", { ...draft.event, mapUrl: e.target.value })}
              onPaste={(e) => { const t = e.clipboardData.getData("text"); if (isMapsLink(t)) void venue.fromLink(t); }} onBlur={(e) => void venue.fromLink(e.target.value)} />
            {venue.note && <span className="ui-help">{venue.note}</span>}
          </Field>
        </>
      );
    case "music":
      return (
        <div className="ui-field">
          <span className="ui-label">Background music (optional)</span>
          <SongPicker currentUrl={draft.music?.url ?? null} template={template} onPick={(song) => set("music", { url: song.url, name: song.name })} />
          <span className="ui-help">Or use your own song:</span>
          <div className="ui-media">
            <FilePick accept="audio/mpeg,.mp3" label={draft.music ? "Change song" : "Choose an MP3"} onFile={(file) => void onMusic(file)} />
            {draft.music && <button type="button" onClick={() => set("music", null)} className="ui-btn ui-btn-danger ui-btn-sm">Remove</button>}
          </div>
          {draft.music && (
            <>
              <p className="ui-help" style={{ color: "var(--ui-label)" }}>{draft.music.name || "Your song"}</p>
              <audio controls preload="none" src={draft.music.url} className="ui-audio" />
            </>
          )}
          <p className="ui-help">{f.help}</p>
        </div>
      );
    case "rsvpDeadline":
      return <Field label={f.label}><DateInput order={dateOrder} value={draft.rsvp.deadline} onChange={(deadline) => set("rsvp", { ...draft.rsvp, deadline })} /></Field>;
    case "rsvpEmail":
      return <Field label={f.label}><input type="email" className={inputCls} maxLength={200} value={draft.rsvp.email} onChange={(e) => set("rsvp", { ...draft.rsvp, email: e.target.value })} /></Field>;
    case "maxParty":
      return (
        <Field label={f.label}>
          <select className={inputCls} value={draft.rsvp.maxParty} onChange={(e) => set("rsvp", { ...draft.rsvp, maxParty: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </Field>
      );
    case "heading":
      return <p className="ui-label" style={{ margin: "6px 0 0" }}>{f.text}</p>;
    case "help":
      return <p className="ui-help">{f.text}</p>;
    case "row":
      return <div className="ui-two">{f.fields.map((x, i) => <FieldView key={i} f={x} form={form} wording={wording} />)}</div>;
  }
}

export function SectionsEditor({ sections, wording, form }: { sections: readonly SectionDef[]; wording?: Wording; form: SectionsForm }) {
  return (
    <>
      {sections.map((s, i) => (
        // n: 21, 22, ... is also how the side preview finds the screen of the section in focus
        <Section key={s.screen} n={21 + i} mobileHidden={form.step !== i} toggle={s.hideAs ? form.screenToggle(s.hideAs) : undefined} title={`${i + 1} · ${s.title}`}>
          {s.fields.map((f, k) => <FieldView key={k} f={f} form={form} wording={wording} />)}
        </Section>
      ))}
    </>
  );
}
