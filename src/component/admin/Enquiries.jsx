"use client";
import { useState, useTransition } from "react";
import { useToast, When } from "./DocEditor";
import AIcon from "./icons";
import { updateEnquiry, deleteEnquiry } from "../../app/admin/enquiry-actions";

const STAGES = [["new", "New"], ["contacted", "Contacted"], ["won", "Won"], ["lost", "Lost"]];

export default function Enquiries({ initial }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState("all");
  const [pending, start] = useTransition();
  const [toast, setToast] = useToast();
  const count = (s) => items.filter((e) => e.status === s).length;
  const shown = filter === "all" ? items : items.filter((e) => e.status === filter);

  const patch = (id, change, text) => start(async () => {
    const r = await updateEnquiry(id, change);
    if (r?.error) return setToast({ error: true, text: r.error });
    setItems((l) => l.map((e) => (e.id === id ? { ...e, ...change } : e)));
    setToast({ text });
  });
  const remove = (id) => confirm("Delete this enquiry for good?") && start(async () => {
    const r = await deleteEnquiry(id);
    if (r?.error) return setToast({ error: true, text: r.error });
    setItems((l) => l.filter((e) => e.id !== id));
    setToast({ text: "Deleted." });
  });

  return (
    <>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", margin: "1.25rem 0" }}>
        {[["all", "All", items.length], ...STAGES.map(([k, l]) => [k, l, count(k)])].map(([k, label, n]) => (
          <button key={k} type="button" className={`adm-btn adm-btn--sm${filter === k ? " adm-btn--primary" : ""}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label} ({n})</button>
        ))}
      </div>
      {!shown.length && <p className="adm-help">Nothing here yet.</p>}
      {shown.map((e) => (
        <article key={e.id} className="adm-card">
          <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
            <div>
              <h2 style={{ marginBottom: "0.2rem" }}>{e.name}</h2>
              <div className="adm-mono">{e.email} · <When iso={e.createdAt} />{e.repliedAt ? " · thank-you sent" : ""}</div>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <select className="adm-select" style={{ width: "auto" }} value={e.status} disabled={pending} aria-label={`Stage for ${e.name}`}
                onChange={(ev) => patch(e.id, { status: ev.target.value }, "Stage saved.")}>
                {STAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              <a className="adm-icon-btn" title="Reply by email" href={`mailto:${e.email}?subject=${encodeURIComponent("Your enquiry")}`}><AIcon name="mail" /></a>
              <button type="button" className="adm-icon-btn" title="Delete" disabled={pending} onClick={() => remove(e.id)}><AIcon name="trash" /></button>
            </div>
          </div>
          <p style={{ whiteSpace: "pre-wrap", margin: "0.9rem 0" }}>{e.message}</p>
          <textarea className="adm-textarea" rows={2} placeholder="Private notes (saved when you click away)" defaultValue={e.notes} aria-label={`Notes on ${e.name}`}
            onBlur={(ev) => ev.target.value !== e.notes && patch(e.id, { notes: ev.target.value }, "Note saved.")} />
        </article>
      ))}
      {toast}
    </>
  );
}
