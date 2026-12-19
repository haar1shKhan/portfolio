"use client";
import { useActionState, useState } from "react";
import AIcon from "./icons";
import { createDoc } from "../../app/admin/actions";

// "New …" button that opens a small form: title and URL, then goes to the editor.
export default function CreateForm({ kind, label, prefix, withSlug = true, disabled }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  const [state, action, pending] = useActionState((_, fd) => createDoc(kind, fd), null);
  const auto = title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  if (!open) return <button type="button" className="adm-btn adm-btn--primary" disabled={disabled} onClick={() => setOpen(true)}><AIcon name="plus" size={16} /> New {label}</button>;
  return (
    <div className="adm-modal-back" onClick={() => setOpen(false)}>
      <form className="adm-modal adm-form" style={{ width: "min(30rem, 100%)" }} action={action} onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal-head"><h2>New <em>{label}</em></h2>
          <button type="button" className="adm-icon-btn" onClick={() => setOpen(false)} title="Close"><AIcon name="x" /></button></div>
        <div className="adm-field"><label htmlFor="new-title">{kind === "testimonial" ? "Client name" : "Title"}</label>
          <input id="new-title" name="title" className="adm-input" autoFocus required={kind !== "testimonial"} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        {withSlug && (
          <div className="adm-field"><label htmlFor="new-slug">URL</label>
            <div className="adm-prefixed"><span>{prefix}</span>
              <input id="new-slug" name="slug" value={touched ? slug : auto} onChange={(e) => { setTouched(true); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")); }} /></div>
            <span className="adm-help">It starts as a draft, so nobody sees it until you publish.</span></div>
        )}
        {state?.error && <p className="adm-error">{state.error}</p>}
        <div><button className="adm-btn adm-btn--primary" disabled={pending}>{pending ? "Creating…" : "Create"}</button></div>
      </form>
    </div>
  );
}
