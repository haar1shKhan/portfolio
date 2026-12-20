"use server";
import { requireAdmin } from "../../lib/cms/auth";
import { hasDb, readDoc, writeDoc, deleteDoc } from "../../lib/cms/db";

// Admin actions for enquiries from the contact forms.
const STAGES = ["new", "contacted", "won", "lost"];

async function guard(fn) {
  try {
    await requireAdmin();
    if (!hasDb()) throw new Error("No database is connected, so this can't be saved.");
    return await fn();
  } catch (e) {
    console.error(e);
    return { error: e.message || "Something went wrong." };
  }
}

export async function updateEnquiry(id, change) {
  return guard(async () => {
    const doc = await readDoc("enquiry", String(id));
    if (!doc) return { error: "That enquiry no longer exists." };
    const next = { ...doc.data };
    if (STAGES.includes(change?.status)) next.status = change.status;
    if (typeof change?.notes === "string") next.notes = change.notes.slice(0, 3000);
    await writeDoc("enquiry", doc.id, next);
    return { ok: true };
  });
}

export async function deleteEnquiry(id) {
  return guard(async () => {
    await deleteDoc("enquiry", String(id));
    return { ok: true };
  });
}
