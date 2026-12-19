"use client";
// Schema-driven form fields. A schema is a list of { key, label, type, ... } (see lib/cms/sections.js and schemas.js);
// <FieldForm> draws them and reports the whole updated object through onChange.
import { useId, useRef, useState } from "react";
import AIcon from "./icons";
import { Accent } from "../../lib/cms/accent";

const optionList = (options, ctx) => {
  if (options === "@services") return ctx.services.map((s) => ({ value: s.slug, label: s.title }));
  if (options === "@projectsOptional") return [{ value: "", label: "None" }, ...ctx.projects.map((p) => ({ value: p.slug, label: p.title }))];
  return (options || []).map((o) => (typeof o === "string" ? { value: o, label: o || "None" } : o));
};

export function FieldForm({ fields, value = {}, onChange, ctx }) {
  const set = (patch) => onChange({ ...value, ...patch });
  return (
    <div className="adm-form">
      {fields.map((f) => <Field key={f.key} f={f} value={value[f.key]} all={value} set={set} ctx={ctx} />)}
    </div>
  );
}

function Wrap({ f, id, children, count }) {
  return (
    <div className="adm-field">
      {f.type !== "toggle" && (
        <label htmlFor={id}>
          <span>{f.label}</span>
          {f.counter && <span className={`adm-count${count > f.counter ? " is-over" : ""}`}>{count} / {f.counter}</span>}
        </label>
      )}
      {children}
      {f.help && <span className="adm-help">{f.help}</span>}
    </div>
  );
}

function Field({ f, value, all, set, ctx }) {
  const id = useId();
  const put = (v) => set({ [f.key]: v });
  switch (f.type) {
    case "text":
      return <Wrap f={f} id={id} count={(value || "").length}><input id={id} className="adm-input" value={value ?? ""} placeholder={f.placeholder} onChange={(e) => put(e.target.value)} /></Wrap>;
    case "number":
      return <Wrap f={f} id={id}><input id={id} type="number" min="0" className="adm-input" value={value ?? 0} onChange={(e) => put(Number(e.target.value) || 0)} /></Wrap>;
    case "slug":
      return (
        <Wrap f={f} id={id}>
          <div className="adm-prefixed">
            <span>{f.prefix}</span>
            <input id={id} value={value ?? ""} disabled={ctx.lockSlug} spellCheck="false"
              onChange={(e) => put(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
              onBlur={(e) => put(e.target.value.replace(/-+/g, "-").replace(/^-|-$/g, ""))} />
          </div>
        </Wrap>
      );
    case "textarea":
      return <Wrap f={f} id={id} count={(value || "").length}><textarea id={id} className="adm-textarea" rows={f.rows || 3} value={value ?? ""} placeholder={f.placeholder} maxLength={f.max} onChange={(e) => put(e.target.value)} /></Wrap>;
    case "heading":
      return (
        <Wrap f={{ ...f, help: f.help || "Wrap the highlighted word in *stars*, like Let's make it *unforgettable.*" }} id={id}>
          <input id={id} className="adm-input" value={value ?? ""} onChange={(e) => put(e.target.value)} />
          {value?.includes("*") && <div className="adm-heading-preview" aria-label="Preview"><Accent text={value} /></div>}
        </Wrap>
      );
    case "toggle":
      return (
        <div className="adm-field">
          <label className="adm-toggle"><input type="checkbox" checked={Boolean(value)} onChange={(e) => put(e.target.checked)} /><i />{f.label}</label>
          {f.help && <span className="adm-help">{f.help}</span>}
        </div>
      );
    case "select":
      return (
        <Wrap f={f} id={id}>
          <select id={id} className="adm-select" value={value ?? ""} onChange={(e) => put(e.target.value)}>
            {optionList(f.options, ctx).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Wrap>
      );
    case "checkboxes": {
      const list = value || [];
      return (
        <Wrap f={f} id={id}>
          <div className="adm-checks" id={id}>
            {optionList(f.options, ctx).map((o) => (
              <label key={o.value} className="adm-check">
                <input type="checkbox" checked={list.includes(o.value)} onChange={(e) => put(e.target.checked ? [...list, o.value] : list.filter((v) => v !== o.value))} />
                {o.label}
              </label>
            ))}
          </div>
        </Wrap>
      );
    }
    case "projects": {
      const list = value || [];
      return (
        <Wrap f={{ ...f, help: f.help || "Shown in the order you tick them." }} id={id}>
          <div className="adm-checks" id={id}>
            {ctx.projects.map((p) => (
              <label key={p.slug} className="adm-check">
                <input type="checkbox" checked={list.includes(p.slug)} onChange={(e) => put(e.target.checked ? [...list, p.slug] : list.filter((v) => v !== p.slug))} />
                {list.includes(p.slug) && <span className="adm-mono">{list.indexOf(p.slug) + 1}</span>}{p.title}
              </label>
            ))}
          </div>
        </Wrap>
      );
    }
    case "link":
      return (
        <Wrap f={f} id={id}>
          <div className="adm-row2">
            <input id={id} className="adm-input" placeholder="Label (empty hides it)" value={value?.label ?? ""} onChange={(e) => put({ ...value, label: e.target.value })} />
            <input className="adm-input" placeholder="/projects or https://…" value={value?.href ?? ""} onChange={(e) => put({ ...value, href: e.target.value })} />
          </div>
        </Wrap>
      );
    case "image":
      return (
        <Wrap f={f} id={id}>
          <ImageField id={id} value={value} ctx={ctx} onChange={(url, dims) => set({ [f.key]: url, ...(f.dims && dims ? { [f.dims[0]]: dims.w, [f.dims[1]]: dims.h } : {}) })} />
          {f.dims && all[f.dims[0]] > 0 && <span className="adm-help">{all[f.dims[0]]} × {all[f.dims[1]]} px</span>}
        </Wrap>
      );
    case "strings":
      return <Wrap f={f} id={id}><Strings id={id} value={value || []} onChange={put} /></Wrap>;
    case "repeater":
      return <Wrap f={f} id={id}><Repeater f={f} value={value || []} onChange={put} ctx={ctx} /></Wrap>;
    default:
      return null;
  }
}

const move = (arr, i, d) => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

function Strings({ id, value, onChange }) {
  return (
    <div className="adm-list" id={id}>
      {value.map((s, i) => (
        <div className="adm-list-row" key={i}>
          <input className="adm-input" value={s} onChange={(e) => onChange(value.map((v, k) => (k === i ? e.target.value : v)))}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onChange([...value.slice(0, i + 1), "", ...value.slice(i + 1)]); } }} />
          <button type="button" className="adm-icon-btn" title="Move up" disabled={i === 0} onClick={() => onChange(move(value, i, -1))}><AIcon name="up" /></button>
          <button type="button" className="adm-icon-btn" title="Move down" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}><AIcon name="down" /></button>
          <button type="button" className="adm-icon-btn" title="Remove" onClick={() => onChange(value.filter((_, k) => k !== i))}><AIcon name="x" /></button>
        </div>
      ))}
      <div><button type="button" className="adm-btn adm-btn--sm" onClick={() => onChange([...value, ""])}><AIcon name="plus" size={14} /> Add item</button></div>
    </div>
  );
}

function blankItem(fields) {
  return Object.fromEntries(fields.map((f) => [f.key, f.type === "toggle" ? false : f.type === "select" ? optionList(f.options, { services: [], projects: [] })[0]?.value ?? "" : ""]));
}

function Repeater({ f, value, onChange, ctx }) {
  const [open, setOpen] = useState(null);
  const full = f.max && value.length >= f.max;
  return (
    <div className="adm-items">
      {value.map((item, i) => {
        const title = (f.itemLabel && item[f.itemLabel]) || item.title || item.label || `Item ${i + 1}`;
        return (
          <div className="adm-item" key={i}>
            <div className="adm-item-head" onClick={() => setOpen(open === i ? null : i)}>
              <span className="adm-num">{String(i + 1).padStart(2, "0")}</span>
              <strong>{String(title)}</strong>
              <span onClick={(e) => e.stopPropagation()} style={{ display: "flex" }}>
                <button type="button" className="adm-icon-btn" title="Move up" disabled={i === 0} onClick={() => { onChange(move(value, i, -1)); setOpen(null); }}><AIcon name="up" /></button>
                <button type="button" className="adm-icon-btn" title="Move down" disabled={i === value.length - 1} onClick={() => { onChange(move(value, i, 1)); setOpen(null); }}><AIcon name="down" /></button>
                <button type="button" className="adm-icon-btn" title="Duplicate" disabled={full} onClick={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}><AIcon name="copy" /></button>
                <button type="button" className="adm-icon-btn" title="Remove" onClick={() => { if (confirm(`Remove “${title}”?`)) { onChange(value.filter((_, k) => k !== i)); setOpen(null); } }}><AIcon name="trash" /></button>
              </span>
            </div>
            {open === i && (
              <div className="adm-item-body">
                <FieldForm fields={f.fields} value={item} ctx={ctx} onChange={(v) => onChange(value.map((x, k) => (k === i ? v : x)))} />
              </div>
            )}
          </div>
        );
      })}
      <div>
        <button type="button" className="adm-btn adm-btn--sm" disabled={full} onClick={() => { onChange([...value, blankItem(f.fields)]); setOpen(value.length); }}>
          <AIcon name="plus" size={14} /> Add {f.label.toLowerCase().replace(/s$/, "")}
        </button>
        {full && <span className="adm-help" style={{ marginLeft: 10 }}>Up to {f.max}.</span>}
      </div>
    </div>
  );
}

// ---------- images ----------

let uploadMode;
async function getUploadMode() {
  uploadMode ||= fetch("/api/admin/upload").then((r) => r.json()).then((j) => j.mode || "none").catch(() => "none");
  return uploadMode;
}

const imageSize = (file) => new Promise((resolve) => {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => { resolve({ w: img.naturalWidth, h: img.naturalHeight }); URL.revokeObjectURL(url); };
  img.onerror = () => { resolve(null); URL.revokeObjectURL(url); };
  img.src = url;
});

export async function uploadImage(file) {
  if (!file.type.startsWith("image/")) throw new Error("That isn't an image.");
  const mode = await getUploadMode();
  const dims = await imageSize(file);
  if (mode === "local") {
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "Upload failed.");
    return { url: j.url, dims };
  }
  if (mode === "blob") {
    const { upload } = await import("@vercel/blob/client");
    const name = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    const res = await upload(`cms/${name}`, file, { access: "public", handleUploadUrl: "/api/admin/upload" });
    return { url: res.url, dims };
  }
  throw new Error("Uploads aren't set up yet (add Vercel Blob, see ADMIN.md). Paste an image link instead.");
}

function ImageField({ id, value, onChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [over, setOver] = useState(false);

  const take = async (file) => {
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      const { url, dims } = await uploadImage(file);
      onChange(url, dims);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`adm-image${over ? " adm-drop" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }}>
      <div className="adm-image-thumb">{value ? <img src={value} alt="" /> : "No image"}</div>
      <div className="adm-image-side">
        <input id={id} className="adm-input" placeholder="/image.png or https://…" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
        <div className="adm-image-actions">
          <button type="button" className="adm-btn adm-btn--sm" disabled={busy} onClick={() => input.current?.click()}>
            <AIcon name="upload" size={14} /> {busy ? "Uploading…" : "Upload"}
          </button>
          {value && <button type="button" className="adm-btn adm-btn--sm adm-btn--ghost" onClick={() => onChange("")}>Remove</button>}
          <span className="adm-help">or drop a file here</span>
        </div>
        {err && <span className="adm-error">{err}</span>}
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
    </div>
  );
}
