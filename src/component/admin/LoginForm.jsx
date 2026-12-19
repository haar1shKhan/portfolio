"use client";
import { useActionState } from "react";
import { login } from "../../app/admin/actions";

export default function LoginForm({ next }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="adm-form">
      <input type="hidden" name="next" value={next || ""} />
      <div className="adm-field">
        <label htmlFor="pw">Password</label>
        <input id="pw" name="password" type="password" className="adm-input" autoComplete="current-password" autoFocus required />
      </div>
      {state?.error && <p className="adm-error" role="alert">{state.error}</p>}
      <button className="adm-btn adm-btn--primary" disabled={pending}>{pending ? "Checking…" : "Sign in"}</button>
    </form>
  );
}
