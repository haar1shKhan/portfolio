"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import AIcon from "./icons";
import { useToast } from "./DocEditor";
import { reorderDocs, setStatus } from "../../app/admin/actions";

// A list screen: drag rows to change the order they appear on the site, click the badge to publish / unpublish.
export default function CollectionList({ kind, rows, base, sortable, readOnly, columns = [] }) {
  const [list, setList] = useState(rows);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const [pending, start] = useTransition();
  const [toast, setToast] = useToast();

  const drop = (to) => {
    if (drag == null || drag === to) return;
    const next = [...list];
    const [it] = next.splice(drag, 1);
    next.splice(to, 0, it);
    setList(next);
    start(async () => {
      const r = await reorderDocs(kind, next.map((x) => x.id));
      setToast(r?.error ? { error: true, text: r.error } : { text: "Order saved." });
    });
  };
  const toggle = (row) => {
    const status = row.status === "published" ? "draft" : "published";
    start(async () => {
      const r = await setStatus(kind, row.id, status);
      if (r?.error) return setToast({ error: true, text: r.error });
      setList((l) => l.map((x) => (x.id === row.id ? { ...x, status } : x)));
      setToast({ text: status === "published" ? "Published." : "Moved to drafts." });
    });
  };

  if (!list.length) return <div className="adm-card adm-empty">Nothing here yet.</div>;
  const canSort = sortable && !readOnly;
  return (
    <div className="adm-card" style={{ padding: "1rem 0.5rem" }}>
      <table className="adm-table">
        <thead><tr>{canSort && <th style={{ width: 36 }} />}<th>Title</th>{columns.map((c) => <th key={c.key} className="hide-sm">{c.label}</th>)}<th>Status</th></tr></thead>
        <tbody>
          {list.map((row, i) => (
            <tr key={row.id} className={`${drag === i ? "is-dragging" : ""}${over === i && drag !== i ? " is-over" : ""}`}
              onDragOver={(e) => { if (drag != null) { e.preventDefault(); setOver(i); } }}
              onDrop={(e) => { e.preventDefault(); drop(i); setDrag(null); setOver(null); }}>
              {canSort && <td><span className="adm-handle" draggable title="Drag to reorder" onDragStart={(e) => { setDrag(i); e.dataTransfer.setData("text/plain", row.id); }} onDragEnd={() => { setDrag(null); setOver(null); }}><AIcon name="drag" /></span></td>}
              <td>
                <Link className="adm-row-title" href={`${base}/${encodeURIComponent(row.id)}`}>
                  {row.image !== undefined && (row.image ? <img src={row.image} alt="" /> : <img alt="" />)}
                  <span>{row.title}{row.featured && <span className="adm-badge" style={{ marginLeft: 8 }}>Featured</span>}{row.locked && <span className="adm-badge adm-badge--locked" style={{ marginLeft: 8 }}><AIcon name="lock" size={11} /> Built-in</span>}</span>
                </Link>
              </td>
              {columns.map((c) => <td key={c.key} className={`hide-sm ${c.mono ? "adm-mono" : ""}`}>{row[c.key]}</td>)}
              <td>
                {row.status && (
                  <button type="button" className={`adm-badge adm-badge--${row.status}`} style={{ cursor: readOnly ? "default" : "pointer" }} disabled={readOnly || pending}
                    title={row.status === "published" ? "Click to unpublish" : "Click to publish"} onClick={() => toggle(row)}>
                    {row.status === "published" ? "Published" : "Draft"}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {toast}
    </div>
  );
}
