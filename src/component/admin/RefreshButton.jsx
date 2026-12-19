"use client";
import { useTransition } from "react";
import { useToast } from "./DocEditor";
import { refreshLiveSite } from "../../app/admin/actions";

export default function RefreshButton() {
  const [pending, start] = useTransition();
  const [toast, setToast] = useToast();
  return (
    <>
      <button type="button" className="adm-btn" disabled={pending} title="Use after changing the database outside the admin"
        onClick={() => start(async () => { const r = await refreshLiveSite(); setToast(r?.error ? { error: true, text: r.error } : { text: "The live site will show the latest content on the next visit." }); })}>
        {pending ? "Refreshing…" : "Refresh live site"}
      </button>
      {toast}
    </>
  );
}
