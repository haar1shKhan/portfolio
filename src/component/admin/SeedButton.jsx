"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { seedDatabase } from "../../app/admin/actions";

export default function SeedButton() {
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  const router = useRouter();
  return (
    <div>
      <button type="button" className="adm-btn adm-btn--primary" disabled={pending}
        onClick={() => start(async () => { const r = await seedDatabase(); if (r?.error) setErr(r.error); else router.refresh(); })}>
        {pending ? "Copying…" : "Copy the website's content into the database"}
      </button>
      {err && <p className="adm-error" style={{ marginTop: 8 }}>{err}</p>}
    </div>
  );
}
