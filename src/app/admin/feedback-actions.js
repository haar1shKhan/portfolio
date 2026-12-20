"use server";
import { requireAdmin } from "../../lib/cms/auth";
import { hasDb, writeDoc, deleteDoc } from "../../lib/cms/db";
import { getContent } from "../../lib/cms/content";
import { newToken, readLink, readFeedbackOptions, siteOrigin } from "../../lib/cms/feedback";
import { readSmtp, smtpReady, sendMail, encryptSecret, feedbackRequestEmail, testEmail, smtpForForm } from "../../lib/cms/mail";
import { clampMinutes, linkStatus } from "../../lib/cms/time";

// Admin actions for feedback request links and the SMTP settings.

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

const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const str = (v, max = 200) => String(v ?? "").trim().slice(0, max);
const addMinutes = (m) => new Date(Date.now() + m * 60_000).toISOString();

async function linkUrl(token) {
  const { settings } = await getContent();
  return `${await siteOrigin(settings.site.url)}/feedback/${token}`;
}

async function emailLink(link) {
  const smtp = await readSmtp();
  const { settings } = await getContent();
  const left = Math.max(1, Math.ceil((new Date(link.expiresAt).getTime() - Date.now()) / 60_000)); // time left, not the original limit
  const mail = feedbackRequestEmail({ clientName: link.clientName, url: await linkUrl(link.token), minutes: left, ownerName: settings.site.name });
  await sendMail(smtp, { ...mail, to: link.clientEmail, replyTo: smtp.notifyEmail || smtp.fromEmail });
}

// ---------- links ----------

export async function createFeedbackLink(input) {
  return guard(async () => {
    const minutes = clampMinutes(input?.minutes ?? (await readFeedbackOptions()).defaultMinutes);
    const clientEmail = str(input?.clientEmail, 200);
    if (clientEmail && !EMAIL_RE.test(clientEmail)) return { error: "That email address doesn't look right." };
    const link = {
      clientName: str(input?.clientName, 120),
      clientRole: str(input?.clientRole, 80),
      clientCompany: str(input?.clientCompany, 80),
      clientEmail,
      projectSlug: str(input?.projectSlug, 120),
      minutes,
      createdAt: new Date().toISOString(),
      expiresAt: addMinutes(minutes),
    };
    const token = newToken();
    await writeDoc("feedbackLink", token, link);
    let emailed = false, emailError = "";
    if (input?.sendEmail && clientEmail) {
      try {
        await emailLink({ ...link, token });
        emailed = true;
        await writeDoc("feedbackLink", token, { ...link, emailedAt: new Date().toISOString() });
      } catch (e) {
        emailError = `The link was created, but the email couldn't be sent: ${e.message}`;
      }
    }
    return { ok: true, link: { ...link, token, ...(emailed ? { emailedAt: new Date().toISOString() } : {}) }, url: await linkUrl(token), emailed, emailError };
  });
}

// Sets a new time limit, counted from now. Works on expired links too, to reopen them.
export async function extendFeedbackLink(token, minutes) {
  return guard(async () => {
    const link = await readLink(token);
    if (!link) return { error: "That link no longer exists." };
    if (link.usedAt) return { error: "This link has already been used." };
    const m = clampMinutes(minutes);
    const { token: _t, ...data } = link;
    const next = { ...data, minutes: m, expiresAt: addMinutes(m) };
    await writeDoc("feedbackLink", token, next);
    return { ok: true, link: { ...next, token } };
  });
}

export async function expireFeedbackLink(token) {
  return guard(async () => {
    const link = await readLink(token);
    if (!link) return { error: "That link no longer exists." };
    const { token: _t, ...data } = link;
    const next = { ...data, expiresAt: new Date().toISOString() };
    await writeDoc("feedbackLink", token, next);
    return { ok: true, link: { ...next, token } };
  });
}

export async function deleteFeedbackLink(token) {
  return guard(async () => {
    if (!(await readLink(token))) return { ok: true };
    await deleteDoc("feedbackLink", token);
    return { ok: true };
  });
}

export async function emailFeedbackLink(token) {
  return guard(async () => {
    const link = await readLink(token);
    if (!link) return { error: "That link no longer exists." };
    if (linkStatus(link) !== "active") return { error: "Only an active link can be emailed. Give it more time first." };
    if (!link.clientEmail) return { error: "This link has no client email." };
    await emailLink(link);
    const { token: _t, ...data } = link;
    const next = { ...data, emailedAt: new Date().toISOString() };
    await writeDoc("feedbackLink", token, next);
    return { ok: true, link: { ...next, token } };
  });
}

export async function setDefaultMinutes(minutes) {
  return guard(async () => {
    const m = clampMinutes(minutes);
    await writeDoc("private", "feedback", { defaultMinutes: m });
    return { ok: true, defaultMinutes: m };
  });
}

// ---------- SMTP ----------

const SECURITY = ["ssl", "starttls", "none"];

export async function saveSmtp(input) {
  return guard(async () => {
    const current = await readSmtp();
    const next = {
      host: str(input?.host, 200).replace(/^[a-z]+:\/\//i, ""),
      port: Math.min(65535, Math.max(1, Math.round(Number(input?.port) || 465))),
      security: SECURITY.includes(input?.security) ? input.security : "ssl",
      user: str(input?.user, 200),
      fromName: str(input?.fromName, 120),
      fromEmail: str(input?.fromEmail, 200),
      notifyEmail: str(input?.notifyEmail, 200),
      passBox: current.passBox || "",
    };
    if (next.fromEmail && !EMAIL_RE.test(next.fromEmail)) return { error: "The “from” address doesn't look like an email address." };
    if (next.notifyEmail && !EMAIL_RE.test(next.notifyEmail)) return { error: "The notification address doesn't look like an email address." };
    if (input?.clearPassword) next.passBox = "";
    else if (typeof input?.password === "string" && input.password) next.passBox = encryptSecret(input.password.slice(0, 500));
    await writeDoc("private", "smtp", next);
    const saved = await readSmtp();
    return { ok: true, smtp: smtpForForm(saved), ready: smtpReady(saved) };
  });
}

export async function sendTestEmail(to) {
  return guard(async () => {
    const smtp = await readSmtp();
    const target = str(to, 200) || smtp.notifyEmail || smtp.fromEmail;
    if (!EMAIL_RE.test(target)) return { error: "Enter an address to send the test to." };
    await sendMail(smtp, { ...testEmail(), to: target });
    return { ok: true, to: target };
  });
}
