"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import AIcon from "./icons";
import { useToast, When } from "./DocEditor";
import { createFeedbackLink, extendFeedbackLink, expireFeedbackLink, deleteFeedbackLink, emailFeedbackLink, setDefaultMinutes } from "../../app/admin/feedback-actions";
import { formatLeft, formatMinutes, linkStatus } from "../../lib/cms/time";

// Private links a client opens to leave feedback. Each has a timer; what they send becomes a draft testimonial.

const UNITS = [["minutes", 1], ["hours", 60], ["days", 1440]];
const split = (m) => { const [u, f] = [...UNITS].reverse().find(([, f]) => m % f === 0) || UNITS[0]; return { n: m / f, unit: u }; };
const join = ({ n, unit }) => Math.round(Number(n) * UNITS.find(([u]) => u === unit)[1]);

function Duration({ value, onChange, id }) {
  const [d, setD] = useState(() => split(value));
  const update = (next) => { setD(next); const m = join(next); if (m > 0) onChange(m); };
  return (
    <div className="adm-duration">
      <input id={id} className="adm-input" type="number" min="1" step="1" value={d.n} onChange={(e) => update({ ...d, n: e.target.value })} />
      <select className="adm-select" value={d.unit} onChange={(e) => update({ ...d, unit: e.target.value })} aria-label="Unit">
        {UNITS.map(([u]) => <option key={u} value={u}>{u}</option>)}
      </select>
    </div>
  );
}

// "now" that only ticks in the browser, so the server render and the first client render agree.
function useNow(serverNow) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

export default function FeedbackLinks({ initialLinks, defaultMinutes: initialDefault, smtpReady, projects, linkBase, serverNow, readOnly }) {
  const [links, setLinks] = useState(initialLinks);
  const [defaultMinutes, setDefault] = useState(initialDefault);
  const [creating, setCreating] = useState(false);
  const [timing, setTiming] = useState(null); // token whose time limit is being changed
  const [pending, start] = useTransition();
  const [toast, setToast] = useToast();
  const now = useNow(serverNow);
  const url = (token) => `${linkBase}/feedback/${token}`;
  const put = (link) => setLinks((l) => (l.some((x) => x.token === link.token) ? l.map((x) => (x.token === link.token ? link : x)) : [link, ...l]));

  const run = (fn, ok) => start(async () => {
    const r = await fn();
    if (r?.error) return setToast({ error: true, text: r.error });
    ok?.(r);
  });

  return (
    <div className="adm-card adm-fb">
      <div className="adm-fb-head">
        <div>
          <h2>Feedback <em>links</em></h2>
          <p className="adm-card-sub">Send a client a private link. They get a short form with a countdown, and what they write lands here as a draft testimonial.</p>
        </div>
        <button type="button" className="adm-btn adm-btn--primary" disabled={readOnly} onClick={() => setCreating(true)}><AIcon name="link" size={16} /> New feedback link</button>
      </div>

      <DefaultTimer value={defaultMinutes} disabled={readOnly || pending}
        onSave={(m) => run(() => setDefaultMinutes(m), (r) => { setDefault(r.defaultMinutes); setToast({ text: `New links stay open for ${formatMinutes(r.defaultMinutes)}.` }); })} />
      {!smtpReady && <p className="adm-help" style={{ marginTop: "0.5rem" }}>To email links to clients and get notified when feedback arrives, <Link href="/admin/email">set up Email</Link>. Copying the link works without it.</p>}

      {links.length ? (
        <table className="adm-table" style={{ marginTop: "1.25rem" }}>
          <thead><tr><th>Client</th><th>Status</th><th className="hide-sm">Created</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead>
          <tbody>
            {links.map((l) => {
              const status = linkStatus(l, now);
              return (
                <tr key={l.token}>
                  <td>
                    <b>{l.clientName || "No name"}</b>
                    {(l.clientRole || l.clientCompany) && <div>{[l.clientRole, l.clientCompany].filter(Boolean).join(", ")}</div>}
                    <div className="adm-mono">{l.clientEmail || "No email"}{l.emailedAt ? " · emailed" : ""}</div>
                  </td>
                  <td>
                    {status === "active" && <span className="adm-badge adm-badge--published adm-tabular">{formatLeft(new Date(l.expiresAt).getTime() - now)} left</span>}
                    {status === "expired" && <span className="adm-badge adm-badge--draft">Expired</span>}
                    {status === "used" && (l.testimonialId
                      ? <Link href={`/admin/testimonials/${encodeURIComponent(l.testimonialId)}`} className="adm-badge adm-badge--warn">Feedback received →</Link>
                      : <span className="adm-badge adm-badge--warn">Feedback received</span>)}
                  </td>
                  <td className="adm-mono hide-sm"><When iso={l.createdAt} /></td>
                  <td>
                    <div className="adm-fb-actions">
                      {status !== "used" && <>
                        <button type="button" className="adm-icon-btn" title="Copy link" onClick={async () => setToast(await copy(url(l.token)) ? { text: "Link copied." } : { error: true, text: url(l.token) })}><AIcon name="copy" /></button>
                        <a className="adm-icon-btn" title="Open the form" href={url(l.token)} target="_blank" rel="noreferrer"><AIcon name="external" /></a>
                        <button type="button" className="adm-icon-btn" title={status === "active" ? "Change the time left" : "Reopen with more time"} disabled={readOnly || pending} onClick={() => setTiming(l.token)}><AIcon name="clock" /></button>
                        {smtpReady && l.clientEmail && status === "active" && (
                          <button type="button" className="adm-icon-btn" title={l.emailedAt ? "Email it again" : "Email it to the client"} disabled={readOnly || pending}
                            onClick={() => run(() => emailFeedbackLink(l.token), (r) => { put(r.link); setToast({ text: `Sent to ${l.clientEmail}.` }); })}><AIcon name="mail" /></button>
                        )}
                        {status === "active" && (
                          <button type="button" className="adm-icon-btn" title="Close it now" disabled={readOnly || pending}
                            onClick={() => run(() => expireFeedbackLink(l.token), (r) => { put(r.link); setToast({ text: "Link closed." }); })}><AIcon name="lock" /></button>
                        )}
                      </>}
                      <button type="button" className="adm-icon-btn" title="Delete link" disabled={readOnly || pending}
                        onClick={() => confirm(status === "used" ? "Delete this link? The testimonial it created stays." : "Delete this link? It stops working straight away.") &&
                          run(() => deleteFeedbackLink(l.token), () => { setLinks((x) => x.filter((y) => y.token !== l.token)); setToast({ text: "Link deleted." }); })}><AIcon name="trash" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : <p className="adm-help" style={{ marginTop: "1.25rem" }}>No links yet.</p>}

      {creating && <CreateLink defaultMinutes={defaultMinutes} smtpReady={smtpReady} projects={projects} url={url} onClose={() => setCreating(false)} onCreated={put} />}
      {timing && (
        <TimeModal link={links.find((l) => l.token === timing)} defaultMinutes={defaultMinutes} pending={pending} onClose={() => setTiming(null)}
          onSave={(m) => run(() => extendFeedbackLink(timing, m), (r) => { put(r.link); setTiming(null); setToast({ text: `Open for ${formatMinutes(m)} from now.` }); })} />
      )}
      {toast}
    </div>
  );
}

function DefaultTimer({ value, onSave, disabled }) {
  const [m, setM] = useState(value);
  return (
    <div className="adm-fb-default">
      <label className="adm-label" htmlFor="fb-default"><span><AIcon name="clock" size={14} /> Default time limit for new links</span></label>
      <div className="adm-fb-default-row">
        <Duration id="fb-default" value={value} onChange={setM} />
        <button type="button" className="adm-btn adm-btn--sm" disabled={disabled || m === value} onClick={() => onSave(m)}>Save</button>
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="adm-modal-back" onClick={onClose}>
      <div className="adm-modal adm-form" style={{ width: "min(32rem, 100%)" }} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal-head"><h2>{title}</h2><button type="button" className="adm-icon-btn" onClick={onClose} title="Close"><AIcon name="x" /></button></div>
        {children}
      </div>
    </div>
  );
}

function CreateLink({ defaultMinutes, smtpReady, projects, url, onClose, onCreated }) {
  const [f, setF] = useState({ clientName: "", clientRole: "", clientCompany: "", clientEmail: "", projectSlug: "", minutes: defaultMinutes, sendEmail: smtpReady });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = (e) => {
    e.preventDefault();
    setError("");
    start(async () => {
      const r = await createFeedbackLink(f);
      if (r?.error) return setError(r.error);
      onCreated(r.link);
      setResult(r);
    });
  };

  if (result) {
    const link = url(result.link.token);
    return (
      <Modal title={<>Link <em>ready</em></>} onClose={onClose}>
        <p className="adm-help" style={{ fontSize: "0.9rem" }}>
          It stays open for {formatMinutes(result.link.minutes)} and works once.
          {result.emailed && <> It was also emailed to <b>{result.link.clientEmail}</b>.</>}
        </p>
        {result.emailError && <p className="adm-error">{result.emailError}</p>}
        <div className="adm-fb-url">
          <input className="adm-input adm-mono" readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Feedback link" />
          <button type="button" className="adm-btn adm-btn--primary" onClick={async () => setCopied(await copy(link))}><AIcon name="copy" size={15} /> {copied ? "Copied" : "Copy"}</button>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <a className="adm-btn" href={link} target="_blank" rel="noreferrer"><AIcon name="external" size={14} /> Open the form</a>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>Done</button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={<>New feedback <em>link</em></>} onClose={onClose}>
      <form className="adm-form" onSubmit={submit}>
        <div className="adm-row2">
          <div className="adm-field"><label htmlFor="fl-name">Client name</label><input id="fl-name" className="adm-input" value={f.clientName} onChange={set("clientName")} autoFocus /></div>
          <div className="adm-field"><label htmlFor="fl-email">Client email <span className="adm-count">optional</span></label><input id="fl-email" type="email" className="adm-input" value={f.clientEmail} onChange={set("clientEmail")} /></div>
        </div>
        <div className="adm-row2">
          <div className="adm-field"><label htmlFor="fl-role">Position <span className="adm-count">optional</span></label><input id="fl-role" className="adm-input" maxLength={80} value={f.clientRole} onChange={set("clientRole")} placeholder="Founder" /></div>
          <div className="adm-field"><label htmlFor="fl-company">Company <span className="adm-count">optional</span></label><input id="fl-company" className="adm-input" maxLength={80} value={f.clientCompany} onChange={set("clientCompany")} /></div>
        </div>
        <span className="adm-help">Name, position and company appear on the link&apos;s preview picture and are filled into the form. The client can correct them.</span>
        <div className="adm-field">
          <label htmlFor="fl-project">Project <span className="adm-count">optional</span></label>
          <select id="fl-project" className="adm-select" value={f.projectSlug} onChange={set("projectSlug")}>
            <option value="">None</option>
            {projects.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
          </select>
          <span className="adm-help">Shown on the form, and the testimonial is linked to it.</span>
        </div>
        <div className="adm-field">
          <label htmlFor="fl-time">Time limit</label>
          <Duration id="fl-time" value={f.minutes} onChange={(m) => setF((x) => ({ ...x, minutes: m }))} />
          <span className="adm-help">The timer starts now. You can give it more time later.</span>
        </div>
        <label className="adm-toggle" style={{ opacity: smtpReady && f.clientEmail ? 1 : 0.5 }}>
          <input type="checkbox" checked={smtpReady && f.sendEmail && Boolean(f.clientEmail)} disabled={!smtpReady || !f.clientEmail} onChange={set("sendEmail")} /><i />
          {smtpReady ? "Email the link to the client" : "Email the link (set up Email first)"}
        </label>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <div><button className="adm-btn adm-btn--primary" disabled={pending}>{pending ? "Creating…" : "Create link"}</button></div>
      </form>
    </Modal>
  );
}

function TimeModal({ link, defaultMinutes, pending, onClose, onSave }) {
  const [m, setM] = useState(link?.minutes || defaultMinutes);
  if (!link) return null;
  return (
    <Modal title={<>Change the <em>timer</em></>} onClose={onClose}>
      <p className="adm-help" style={{ fontSize: "0.9rem" }}>The link for <b>{link.clientName || "this client"}</b> will stay open for this long, counted from now.</p>
      <div className="adm-field"><label htmlFor="tm-time">Open for</label><Duration id="tm-time" value={m} onChange={setM} /></div>
      <div><button type="button" className="adm-btn adm-btn--primary" disabled={pending} onClick={() => onSave(m)}>{pending ? "Saving…" : "Save"}</button></div>
    </Modal>
  );
}
