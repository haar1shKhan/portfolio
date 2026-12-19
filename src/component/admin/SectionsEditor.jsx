"use client";
import { useEffect, useState } from "react";
import AIcon from "./icons";
import SectionThumb from "./SectionThumb";
import { FieldForm } from "./Fields";
import { SECTION_TYPES, SECTION_GROUPS, newSection, newSectionId } from "../../lib/cms/sections";
import { plainText } from "../../lib/cms/accent";

const summary = (s) => {
  const d = s.data || {};
  const t = d.heading || d.eyebrow || d.text || d.alt || d.emptyText || "";
  return plainText(String(t)).slice(0, 90);
};

// The ordered sections of a page. "fixed" pages can edit, reorder and hide; "full" pages can also add, duplicate and delete.
export default function SectionsEditor({ sections, onChange, mode, ctx }) {
  const full = mode === "full";
  const [open, setOpen] = useState(null);
  const [picking, setPicking] = useState(false);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);

  const update = (i, patch) => onChange(sections.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  const moveTo = (from, to) => {
    if (from === to || to < 0 || to >= sections.length) return;
    const next = [...sections];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    onChange(next);
  };

  return (
    <div className="adm-sections">
      {sections.map((s, i) => {
        const def = SECTION_TYPES[s.type] || { label: s.type, fields: [] };
        const isOpen = open === s.id;
        return (
          <div key={s.id}
            className={`adm-section${isOpen ? " is-open" : ""}${s.hidden ? " is-hidden" : ""}${drag === i ? " is-dragging" : ""}${over === i && drag !== i ? " is-over" : ""}`}
            onDragOver={(e) => { if (drag != null) { e.preventDefault(); setOver(i); } }}
            onDrop={(e) => { e.preventDefault(); if (drag != null) moveTo(drag, i); setDrag(null); setOver(null); }}>
            <div className="adm-section-head">
              <span className="adm-handle" draggable title="Drag to reorder"
                onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", s.id); }} onDragEnd={() => { setDrag(null); setOver(null); }}>
                <AIcon name="drag" />
              </span>
              <span className="adm-section-thumb"><SectionThumb type={s.type} /></span>
              <button type="button" className="adm-section-name" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}>
                <b>{def.label}{s.hidden && " · hidden"}{def.shared && " · shared"}</b>
                <small>{summary(s) || def.description}</small>
              </button>
              <div className="adm-section-tools">
                <button type="button" className="adm-icon-btn" title="Move up" disabled={i === 0} onClick={() => moveTo(i, i - 1)}><AIcon name="up" /></button>
                <button type="button" className="adm-icon-btn" title="Move down" disabled={i === sections.length - 1} onClick={() => moveTo(i, i + 1)}><AIcon name="down" /></button>
                <button type="button" className="adm-icon-btn" title={s.hidden ? "Show on the page" : "Hide from the page"} onClick={() => update(i, { hidden: !s.hidden })}><AIcon name={s.hidden ? "eyeOff" : "eye"} /></button>
                {full && <button type="button" className="adm-icon-btn" title="Duplicate" onClick={() => { const copy = { ...structuredClone(s), id: newSectionId() }; onChange([...sections.slice(0, i + 1), copy, ...sections.slice(i + 1)]); setOpen(copy.id); }}><AIcon name="copy" /></button>}
                {full && <button type="button" className="adm-icon-btn" title="Delete" onClick={() => { if (confirm(`Delete the “${def.label}” section? (Save afterwards to make it final.)`)) onChange(sections.filter((_, k) => k !== i)); }}><AIcon name="trash" /></button>}
              </div>
            </div>
            {isOpen && (
              <div className="adm-section-body">
                {def.shared
                  ? <p className="adm-section-note">This section is shared by every page. Edit its text once in <a href="/admin/contact">Contact CTA</a>.</p>
                  : <FieldForm fields={def.fields} value={s.data} ctx={ctx} onChange={(data) => update(i, { data })} />}
              </div>
            )}
          </div>
        );
      })}
      {!sections.length && <div className="adm-empty">No sections yet.</div>}
      {full && <button type="button" className="adm-add" onClick={() => setPicking(true)}><AIcon name="plus" size={18} /> Add a section</button>}
      {picking && <SectionPicker onClose={() => setPicking(false)} onPick={(type) => { const s = newSection(type); onChange([...sections, s]); setOpen(s.id); setPicking(false); }} />}
    </div>
  );
}

function SectionPicker({ onPick, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="adm-modal-back" onClick={onClose}>
      <div className="adm-modal" role="dialog" aria-modal="true" aria-label="Add a section" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal-head">
          <h2>Add a <em>section</em></h2>
          <button type="button" className="adm-icon-btn" onClick={onClose} title="Close"><AIcon name="x" /></button>
        </div>
        {SECTION_GROUPS.map((g) => (
          <div key={g}>
            <div className="adm-picker-group">{g === "Home" ? "From the home page" : g}</div>
            <div className="adm-picker">
              {Object.entries(SECTION_TYPES).filter(([, d]) => d.group === g).map(([type, d]) => (
                <button key={type} type="button" className="adm-pick" onClick={() => onPick(type)}>
                  <SectionThumb type={type} />
                  <b>{d.label}</b>
                  <small>{d.description}</small>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
