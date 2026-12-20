"use client";
import { useActionState, useState } from "react";
import { sendEnquiry } from "../app/enquiry/actions";
import "../styles/enquiry.css";

// Three fields only. Used in the contact section on every page and on /contact.
const FIELDS = [
  ["name", "Your name", { autoComplete: "name", maxLength: 60 }],
  ["email", "Email", { type: "email", autoComplete: "email", maxLength: 200 }],
  ["message", "What do you need?", { rows: 3, maxLength: 1500, placeholder: "A website, an app, a rough idea…" }],
];

export default function EnquiryForm({ id = "enq", onStep }) {
  const [v, setV] = useState({ name: "", email: "", message: "" });
  const [state, action, pending] = useActionState(async (prev, fd) => {
    const r = await sendEnquiry(prev, fd);
    if (r?.done) onStep?.("done");
    return r;
  }, null);

  if (state?.done) {
    return (
      <div className="enq enq-done" role="status">
        <strong>Thank you{state.name ? `, ${state.name.split(" ")[0]}` : ""}!</strong>
        <p>Your message is with me. Check your inbox for a note, and I&apos;ll get back to you shortly.</p>
      </div>
    );
  }
  const err = state?.errors || {};
  return (
    <form action={action} className="enq" noValidate>
      {FIELDS.map(([key, label, props]) => {
        const Tag = key === "message" ? "textarea" : "input";
        return (
          <label key={key} htmlFor={`${id}-${key}`}>
            <span>{label}</span>
            <Tag id={`${id}-${key}`} name={key} required value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })}
              onFocus={() => onStep?.(key)} aria-invalid={Boolean(err[key])} {...props} />
            {err[key] && <em>{err[key]}</em>}
          </label>
        );
      })}
      <div className="enq-hp" aria-hidden="true"><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {state?.error && <p className="enq-error" role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
