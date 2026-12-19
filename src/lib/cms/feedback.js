import "server-only";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { readAllDocs, readDoc } from "./db";
import { DEFAULT_MINUTES, clampMinutes } from "./time";

// Feedback request links: one "feedbackLink" document per link, keyed by its random token.
// { token, clientName, clientEmail, projectSlug, minutes, createdAt, expiresAt, usedAt?, testimonialId?, emailedAt? }

export const TOKEN_RE = /^[A-Za-z0-9_-]{20,64}$/;
export const newToken = () => randomBytes(18).toString("base64url"); // 24 characters, 144 random bits

export async function readFeedbackOptions() {
  const doc = await readDoc("private", "feedback").catch(() => null);
  return { defaultMinutes: clampMinutes(doc?.data?.defaultMinutes ?? DEFAULT_MINUTES) };
}

export async function listLinks() {
  const docs = await readAllDocs(["feedbackLink"]);
  return docs.map((d) => ({ ...d.data, token: d.id })).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export async function readLink(token) {
  if (!TOKEN_RE.test(String(token || ""))) return null;
  const doc = await readDoc("feedbackLink", token);
  return doc ? { ...doc.data, token: doc.id } : null;
}

// The address links point to: the live site from Settings, or this server while developing locally.
export async function siteOrigin(siteUrl) {
  if (process.env.NODE_ENV === "development") {
    const h = await headers();
    const host = h.get("x-forwarded-host") || h.get("host");
    if (host) return `${h.get("x-forwarded-proto") || "http"}://${host}`;
  }
  return String(siteUrl || "").replace(/\/$/, "");
}

// The server's clock for this request; the form counts down from it so the visitor's clock doesn't matter.
export const serverTime = () => Date.now();
