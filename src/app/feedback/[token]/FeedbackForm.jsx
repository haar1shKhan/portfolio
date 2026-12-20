"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitFeedback } from "../actions";
import { formatLeft } from "../../../lib/cms/time";
import { QUOTE_MAX } from "../../../lib/cms/limits";

const LIMITS = { name: 80, role: 80, company: 80, companyUrl: 200, quote: QUOTE_MAX };

export default function FeedbackForm({ token, expiresAt, serverNow, defaults, intro }) {
  const end = new Date(expiresAt).getTime();
  const [left, setLeft] = useState(end - serverNow);
  const skew = useRef(0);
  const [v, setV] = useState({ name: defaults.name, role: defaults.role, company: defaults.company, companyUrl: "", quote: "" });
  const [state, action, pending] = useActionState(submitFeedback.bind(null, token), null);

  // Count down with the server's clock, so a wrong clock on the visitor's device doesn't change the time left.
  useEffect(() => {
    skew.current = serverNow - Date.now();
    const tick = () => setLeft(end - (Date.now() + skew.current));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [end, serverNow]);

  if (state?.done) {
    return (
      <div className="fb-state" role="status">
        <span className="fb-eyebrow">Feedback</span>
        <h1>{state.already ? <>Already <em>received</em>.</> : <>Thank you{state.name ? `, ${state.name.split(" ")[0]}` : ""}<em>!</em></>}</h1>
        <p className="fb-lead">{state.already ? "Your feedback came through earlier. This link can only be used once." : "Your feedback is on its way to me. It really helps."}</p>
      </div>
    );
  }

  const over = left <= 0 || state?.expired;
  const soon = !over && left < 5 * 60_000;
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value.slice(0, LIMITS[k]) });
  const err = state?.errors || {};

  return (
    <>
      <div className={`fb-timer${soon ? " is-soon" : ""}${over ? " is-over" : ""}`} role="timer" aria-live={soon ? "polite" : "off"}>
        <span className="fb-timer-dot" aria-hidden="true" />
        {over ? "Time's up" : <>Link open for <b>{formatLeft(left)}</b></>}
      </div>
      {intro}
      {over ? (
        <div className="fb-note fb-note--warn">This link has expired, so the form can&apos;t be sent. Copy anything you&apos;ve written, then ask me for a new link.</div>
      ) : null}
      <form action={action} className="fb-form" noValidate>
        <div className="fb-field">
          <label htmlFor="fb-quote">Your feedback <span className="fb-count">{v.quote.length}/{LIMITS.quote}</span></label>
          <textarea id="fb-quote" name="quote" rows={6} value={v.quote} onChange={set("quote")} required aria-invalid={Boolean(err.quote)} aria-describedby={err.quote ? "fb-quote-err" : undefined}
            maxLength={LIMITS.quote} placeholder="A sentence or two: what was it like working together?" />
          {err.quote && <span className="fb-error" id="fb-quote-err">{err.quote}</span>}
        </div>
        <div className="fb-field">
          <label htmlFor="fb-name">Your name</label>
          <input id="fb-name" name="name" value={v.name} onChange={set("name")} autoComplete="name" required aria-invalid={Boolean(err.name)} aria-describedby={err.name ? "fb-name-err" : undefined} />
          {err.name && <span className="fb-error" id="fb-name-err">{err.name}</span>}
        </div>
        <div className="fb-row">
          <div className="fb-field">
            <label htmlFor="fb-role">Role <span className="fb-opt">optional</span></label>
            <input id="fb-role" name="role" value={v.role} onChange={set("role")} autoComplete="organization-title" placeholder="Founder" />
          </div>
          <div className="fb-field">
            <label htmlFor="fb-company">Company <span className="fb-opt">optional</span></label>
            <input id="fb-company" name="company" value={v.company} onChange={set("company")} autoComplete="organization" />
          </div>
        </div>
        <div className="fb-field">
          <label htmlFor="fb-url">Company website <span className="fb-opt">optional</span></label>
          <input id="fb-url" name="companyUrl" type="url" inputMode="url" value={v.companyUrl} onChange={set("companyUrl")} autoComplete="url" placeholder="yourcompany.com" />
        </div>
        <div className="fb-hp" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        {state?.error && <p className="fb-error" role="alert">{state.error}</p>}
        <button className="fb-btn" disabled={pending || over}>{pending ? "Sending…" : "Send feedback"}</button>
      </form>
    </>
  );
}
