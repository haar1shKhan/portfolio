"use client";
import { useCallback, useEffect, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import AIcon from "./icons";
import { FieldForm } from "./Fields";
import SectionsEditor from "./SectionsEditor";
import { DOC_SCHEMAS } from "../../lib/cms/schemas";
import { plainText } from "../../lib/cms/accent";
import { saveDoc, duplicateDoc, removeDoc } from "../../app/admin/actions";

export function useToast() {
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.error ? 7000 : 2600);
    return () => clearTimeout(t);
  }, [toast]);
  const node = toast && <div className={`adm-toast${toast.error ? " adm-toast--error" : ""}`} role="status">{toast.text}</div>;
  return [node, setToast];
}

// Local date and time, rendered after hydration so the server's locale and time zone can't cause a mismatch.
const noSubscribe = () => () => {};
export function When({ iso }) {
  const onClient = useSyncExternalStore(noSubscribe, () => true, () => false);
  return onClient ? new Date(iso).toLocaleString() : "";
}

// Saving with Ctrl/Cmd+S and a warning before leaving with unsaved changes.
export function useSaveShortcuts(dirty, save) {
  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); } };
    const onLeave = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("beforeunload", onLeave); };
  }, [dirty, save]);
}

const SEO_FIELDS = [
  { key: "title", label: "SEO title", type: "text", counter: 60, help: "Shown in Google and the browser tab. Empty uses the title." },
  { key: "description", label: "Meta description", type: "textarea", rows: 3, counter: 160 },
  { key: "image", label: "Share image", type: "image", help: "Shown when the link is shared. 1200 × 630 works best." },
  { key: "noindex", label: "Hide from search engines", type: "toggle" },
];

export function SeoCard({ seo = {}, onChange, ctx, fallbackTitle, fallbackDescription, path }) {
  const title = seo.title || plainText(fallbackTitle || "");
  const shown = path === "/" ? ctx.seoDefaults.defaultTitle : (ctx.seoDefaults.titleTemplate || "%s").replace("%s", title);
  const desc = seo.description || fallbackDescription || ctx.seoDefaults.description;
  return (
    <div className="adm-card">
      <h2>SEO</h2>
      <div className="adm-snippet" aria-label="Search result preview">
        <div className="u">{ctx.siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}{path === "/" ? "" : path}</div>
        <div className="t">{shown}</div>
        <div className="d">{desc}</div>
      </div>
      <div style={{ height: "1rem" }} />
      <FieldForm fields={SEO_FIELDS} value={seo} onChange={onChange} ctx={ctx} />
    </div>
  );
}

// Where a document lives on the site.
export function pathOf(kind, doc) {
  if (kind === "page") return doc.slug ? `/${doc.slug}` : "/";
  if (kind === "project") return `/projects/${doc.slug}`;
  if (kind === "service") return `/services/${doc.slug}`;
  if (kind === "caseStudy") return `/case-studies/${doc.slug}`;
  return "/";
}

export default function DocEditor({ kind, id, initial, updatedAt: initialUpdatedAt, readOnly, ctx, backHref }) {
  const schema = DOC_SCHEMAS[kind];
  const [doc, setDoc] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [pending, start] = useTransition();
  const [toast, setToast] = useToast();
  const dirty = JSON.stringify(doc) !== saved;
  const system = kind === "page" && doc.system;
  const path = pathOf(kind, doc);

  // Saves `next` (the current edits by default). Publishing and unpublishing save straight away with the new status.
  const saveAs = useCallback((next, message) => {
    if (readOnly || pending) return;
    start(async () => {
      const res = await saveDoc(kind, id, next, updatedAt);
      if (res?.error) return setToast({ error: true, text: res.error });
      setDoc(next);
      setSaved(JSON.stringify(next));
      setUpdatedAt(res.updatedAt);
      setToast({ text: message || (next.status === "draft" ? "Saved as a draft." : "Saved. The live site is updated.") });
    });
  }, [readOnly, pending, kind, id, updatedAt, setToast]);
  const save = useCallback(() => saveAs(doc), [saveAs, doc]);
  useSaveShortcuts(dirty, save);

  // Status lives in its own card on the right, not in the form.
  const hasStatus = schema.fields.some((f) => f.key === "status");
  const formFields = hasStatus ? schema.fields.filter((f) => f.key !== "status") : schema.fields;
  const live = doc.status !== "draft";
  const publish = hasStatus && (
    <div className="adm-card">
      <h2>Publish</h2>
      <p className="adm-card-sub">
        <span className={`adm-badge adm-badge--${live ? "published" : "draft"}`}>{live ? "Published" : "Draft"}</span>{" "}
        {live ? "Live on the site." : doc.devSample ? "Development sample: shown when you run the site on your computer, never on the live site. Publish puts it live." : "Hidden from visitors. Preview shows it."}
      </p>
      <div className="adm-head-actions">
        {live ? (
          <button type="button" className="adm-btn adm-btn--sm" disabled={readOnly || pending}
            onClick={() => saveAs({ ...doc, status: "draft" }, "Unpublished. It's a draft again.")}>Unpublish</button>
        ) : (
          <button type="button" className="adm-btn adm-btn--primary" disabled={readOnly || pending}
            onClick={() => saveAs({ ...doc, status: "published" }, "Published. The live site is updated.")}>Publish</button>
        )}
      </div>
      {dirty && <p className="adm-help" style={{ marginTop: 10 }}>Your unsaved changes are saved with it.</p>}
    </div>
  );

  const details = (
    <div className="adm-card">
      <h2>{schema.hasSections ? "Details" : schema.label}</h2>
      <FieldForm fields={formFields} value={doc} onChange={setDoc} ctx={{ ...ctx, lockSlug: system }} />
      {system && <p className="adm-help" style={{ marginTop: 12 }}><AIcon name="lock" size={12} /> Built-in page: its URL is fixed{doc.mode === "fixed" ? " and its sections can be edited, reordered and hidden, but not added or removed" : ""}.</p>}
    </div>
  );

  const seo = doc.seo !== undefined && (
    <SeoCard seo={doc.seo} onChange={(s) => setDoc({ ...doc, seo: s })} ctx={ctx} path={path}
      fallbackTitle={doc.title} fallbackDescription={doc.summary || doc.description || doc.intro} />
  );

  const danger = !readOnly && (
    <div className="adm-card">
      <h2>More</h2>
      <div className="adm-head-actions">
        {kind !== "testimonial" && <button type="button" className="adm-btn adm-btn--sm" disabled={dirty || pending} title={dirty ? "Save first" : ""}
          onClick={() => start(async () => { const r = await duplicateDoc(kind, id); if (r?.error) setToast({ error: true, text: r.error }); })}><AIcon name="copy" size={14} /> Duplicate</button>}
        {!system && <button type="button" className="adm-btn adm-btn--sm adm-btn--danger" disabled={pending}
          onClick={() => { if (confirm(`Delete “${doc.title || doc.name || "this item"}”? This can't be undone.`)) start(async () => { const r = await removeDoc(kind, id); if (r?.error) setToast({ error: true, text: r.error }); }); }}>
          <AIcon name="trash" size={14} /> Delete</button>}
      </div>
    </div>
  );

  return (
    <>
      <div className="adm-savebar">
        <div className="adm-savebar-title">
          <Link className="adm-icon-btn" href={backHref} title="Back to the list"><AIcon name="left" /></Link>
          <h1>{plainText(doc.title || doc.name || schema.label)}</h1>
          {doc.status && <span className={`adm-badge adm-badge--${doc.status}`}>{doc.status === "published" ? "Published" : "Draft"}</span>}
          {dirty ? <span className="adm-dirty">Unsaved changes</span> : updatedAt && <span className="adm-saved">Saved <When iso={updatedAt} /></span>}
        </div>
        {path && <a className="adm-btn adm-btn--ghost" href={`/api/admin/preview?path=${encodeURIComponent(path)}`} target="_blank" rel="noreferrer" title={dirty ? "Preview shows the last saved version" : "Opens the page with drafts visible"}>
          <AIcon name="external" size={14} /> Preview</a>}
        <button type="button" className="adm-btn adm-btn--primary" onClick={save} disabled={readOnly || pending || !dirty}>{pending ? "Saving…" : "Save"}</button>
      </div>

      {readOnly && <div className="adm-notice adm-notice--warn"><div><b>Read-only.</b> Connect and fill the database to edit (see the dashboard).</div></div>}

      {schema.hasSections ? (
        <div className="adm-editor">
          <div className="adm-card">
            <h2>Sections</h2>
            <p className="adm-card-sub">{doc.mode === "fixed" ? "Edit, drag to reorder, or hide sections." : "Add, edit, drag to reorder, hide or remove sections."}</p>
            <SectionsEditor sections={doc.sections || []} mode={doc.mode === "fixed" ? "fixed" : "full"} ctx={ctx} onChange={(sections) => setDoc({ ...doc, sections })} />
          </div>
          <div className="adm-editor-side">{publish}{details}{seo}{danger}</div>
        </div>
      ) : (
        <div className="adm-editor">
          <div>{details}</div>
          <div className="adm-editor-side">{publish}{seo}{danger}</div>
        </div>
      )}
      {toast}
    </>
  );
}
