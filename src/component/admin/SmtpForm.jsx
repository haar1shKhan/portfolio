"use client";
import { useState, useTransition } from "react";
import { useToast, When } from "./DocEditor";
import { saveSmtp, sendTestEmail } from "../../app/admin/feedback-actions";

// SMTP settings. The password is write-only: the form only knows whether one is saved.

const SECURITY = [
  ["ssl", "SSL/TLS (usually port 465)", 465],
  ["starttls", "STARTTLS (usually port 587)", 587],
  ["none", "None (not recommended)", 25],
];

export default function SmtpForm({ initial, ready: initialReady, readOnly }) {
  const pick = ({ host, port, security, user, fromName, fromEmail, notifyEmail }) => ({ host, port, security, user, fromName, fromEmail, notifyEmail });
  const [f, setF] = useState(pick(initial));
  const [saved, setSaved] = useState(JSON.stringify(pick(initial)));
  const [meta, setMeta] = useState({ hasPassword: initial.hasPassword, unreadable: initial.passwordUnreadable, updatedAt: initial.updatedAt, ready: initialReady });
  const [password, setPassword] = useState("");
  const [clearPassword, setClearPassword] = useState(false);
  const [testTo, setTestTo] = useState("");
  const [pending, start] = useTransition();
  const [toast, setToast] = useToast();
  const dirty = JSON.stringify(f) !== saved || Boolean(password) || clearPassword;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = (e) => {
    e?.preventDefault();
    start(async () => {
      const r = await saveSmtp({ ...f, password, clearPassword });
      if (r?.error) return setToast({ error: true, text: r.error });
      const next = pick(r.smtp);
      setF(next);
      setSaved(JSON.stringify(next));
      setPassword("");
      setClearPassword(false);
      setMeta({ hasPassword: r.smtp.hasPassword, unreadable: r.smtp.passwordUnreadable, updatedAt: r.smtp.updatedAt, ready: r.ready });
      setToast({ text: r.ready ? "Saved. Send a test to check it works." : "Saved. Fill in the server and “from” address to start sending." });
    });
  };
  const test = () => start(async () => {
    const r = await sendTestEmail(testTo);
    setToast(r?.error ? { error: true, text: `Couldn't send: ${r.error}` } : { text: `Test email sent to ${r.to}. Check the inbox (and spam).` });
  });

  return (
    <form onSubmit={save}>
      <div className="adm-savebar">
        <div className="adm-savebar-title">
          <h1>Email</h1>
          {dirty ? <span className="adm-dirty">Unsaved changes</span> : meta.updatedAt && <span className="adm-saved">Saved <When iso={meta.updatedAt} /></span>}
        </div>
        <span className={`adm-badge ${meta.ready ? "adm-badge--published" : "adm-badge--draft"}`}>{meta.ready ? "Ready to send" : "Not set up"}</span>
        <button className="adm-btn adm-btn--primary" disabled={readOnly || pending || !dirty}>{pending ? "Saving…" : "Save"}</button>
      </div>
      {readOnly && <div className="adm-notice adm-notice--warn"><div><b>Read-only.</b> Connect the database to save email settings.</div></div>}
      {meta.unreadable && <div className="adm-notice adm-notice--warn"><div><b>Enter the password again.</b> The saved one can&apos;t be read because AUTH_SECRET changed since it was saved.</div></div>}

      <div className="adm-editor">
        <div>
          <div className="adm-card adm-form">
            <h2>SMTP <em>server</em></h2>
            <div className="adm-row2">
              <div className="adm-field"><label htmlFor="s-host">Server</label><input id="s-host" className="adm-input" value={f.host} onChange={set("host")} placeholder="smtp.gmail.com" autoComplete="off" /></div>
              <div className="adm-field"><label htmlFor="s-port">Port</label><input id="s-port" type="number" min="1" max="65535" className="adm-input" value={f.port} onChange={set("port")} /></div>
            </div>
            <div className="adm-field">
              <label htmlFor="s-sec">Security</label>
              <select id="s-sec" className="adm-select" value={f.security}
                onChange={(e) => { const s = SECURITY.find(([v]) => v === e.target.value); setF({ ...f, security: s[0], port: SECURITY.some(([, , p]) => p === Number(f.port)) ? s[2] : f.port }); }}>
                {SECURITY.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
              </select>
            </div>
            <div className="adm-row2" style={{ alignItems: "start" }}>
              <div className="adm-field"><label htmlFor="s-user">Username</label><input id="s-user" className="adm-input" value={f.user} onChange={set("user")} autoComplete="off" placeholder="you@example.com" /></div>
              <div className="adm-field">
                <label htmlFor="s-pass">Password {meta.hasPassword && !clearPassword && <span className="adm-count">saved</span>}</label>
                <input id="s-pass" type="password" className="adm-input" value={password} onChange={(e) => { setPassword(e.target.value); setClearPassword(false); }} autoComplete="new-password"
                  placeholder={meta.hasPassword && !clearPassword ? "Leave empty to keep the saved one" : ""} />
                {meta.hasPassword && !password && (
                  <label className="adm-check" style={{ justifySelf: "start" }}><input type="checkbox" checked={clearPassword} onChange={(e) => setClearPassword(e.target.checked)} /> Remove saved password</label>
                )}
              </div>
            </div>
            <p className="adm-help">For Gmail or Google Workspace, turn on 2-step verification and use an <b>app password</b> here, not your normal password. The password is stored encrypted and never shown again.</p>
          </div>

          <div className="adm-card adm-form">
            <h2>Sender &amp; <em>notifications</em></h2>
            <div className="adm-row2">
              <div className="adm-field"><label htmlFor="s-fname">From name</label><input id="s-fname" className="adm-input" value={f.fromName} onChange={set("fromName")} /></div>
              <div className="adm-field"><label htmlFor="s-from">From address</label><input id="s-from" type="email" className="adm-input" value={f.fromEmail} onChange={set("fromEmail")} placeholder="hello@yourdomain.com" /></div>
            </div>
            <div className="adm-field">
              <label htmlFor="s-notify">Send new feedback to</label>
              <input id="s-notify" type="email" className="adm-input" value={f.notifyEmail} onChange={set("notifyEmail")} placeholder={f.fromEmail || "you@example.com"} />
              <span className="adm-help">You get an email here whenever a client sends feedback. Leave empty to use the from address.</span>
            </div>
          </div>
        </div>

        <div className="adm-editor-side">
          <div className="adm-card adm-form">
            <h2>Send a <em>test</em></h2>
            <p className="adm-help">Save first, then send a test to check the settings.</p>
            <div className="adm-field"><label htmlFor="s-test">Send to</label><input id="s-test" type="email" className="adm-input" value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder={f.notifyEmail || f.fromEmail || "you@example.com"} /></div>
            <div><button type="button" className="adm-btn" disabled={readOnly || pending || dirty || !meta.ready} onClick={test}>{pending ? "Working…" : "Send test email"}</button></div>
            {dirty && <span className="adm-help">Save your changes before testing.</span>}
          </div>
          <div className="adm-card">
            <h2>Used <em>for</em></h2>
            <p className="adm-help">Emailing feedback links to clients, and telling you when feedback arrives. Feedback links work without email too: copy the link and send it yourself.</p>
          </div>
        </div>
      </div>
      {toast}
    </form>
  );
}
