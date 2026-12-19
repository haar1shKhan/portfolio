"use client";
import { useCallback, useState, useTransition } from "react";
import { FieldForm } from "./Fields";
import { useToast, useSaveShortcuts, When } from "./DocEditor";
import { SETTINGS_SCHEMAS } from "../../lib/cms/schemas";
import { saveDoc } from "../../app/admin/actions";

// Edits some parts of the single settings document (e.g. ["site", "footer"]); other parts are saved unchanged.
export default function SettingsForm({ parts, initial, updatedAt: initialUpdatedAt, readOnly, ctx, title, children }) {
  const [doc, setDoc] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [pending, start] = useTransition();
  const [toast, setToast] = useToast();
  const dirty = JSON.stringify(doc) !== saved;

  const save = useCallback(() => {
    if (readOnly || pending) return;
    start(async () => {
      const res = await saveDoc("settings", "main", doc, updatedAt);
      if (res?.error) return setToast({ error: true, text: res.error });
      setSaved(JSON.stringify(doc));
      setUpdatedAt(res.updatedAt);
      setToast({ text: "Saved. Every page is updated." });
    });
  }, [readOnly, pending, doc, updatedAt, setToast]);
  useSaveShortcuts(dirty, save);

  return (
    <>
      <div className="adm-savebar">
        <div className="adm-savebar-title">
          <h1>{title}</h1>
          {dirty ? <span className="adm-dirty">Unsaved changes</span> : updatedAt && <span className="adm-saved">Saved <When iso={updatedAt} /></span>}
        </div>
        <button type="button" className="adm-btn adm-btn--primary" onClick={save} disabled={readOnly || pending || !dirty}>{pending ? "Saving…" : "Save"}</button>
      </div>
      {readOnly && <div className="adm-notice adm-notice--warn"><div><b>Read-only.</b> Connect and fill the database to edit (see the dashboard).</div></div>}
      <div className="adm-editor">
        <div>
          {parts.map((p) => (
            <div className="adm-card" key={p}>
              <h2>{SETTINGS_SCHEMAS[p].title}</h2>
              <FieldForm fields={SETTINGS_SCHEMAS[p].fields} value={doc[p]} ctx={ctx} onChange={(v) => setDoc({ ...doc, [p]: v })} />
            </div>
          ))}
        </div>
        <div className="adm-editor-side">{children}</div>
      </div>
      {toast}
    </>
  );
}
