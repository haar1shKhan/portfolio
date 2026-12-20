import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import nodemailer from "nodemailer";
import { readDoc } from "./db";
import { formatMinutes } from "./time";

// SMTP settings live in the database as the "private/smtp" document. The password is stored encrypted
// with a key derived from AUTH_SECRET, and is never sent back to the browser.

const key = () => createHash("sha256").update(`hk-smtp:${process.env.AUTH_SECRET || ""}`).digest();

export function encryptSecret(plain) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(String(plain), "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64url")).join(".");
}

function decryptSecret(box) {
  try {
    const [iv, tag, enc] = String(box).split(".").map((s) => Buffer.from(s, "base64url"));
    const d = createDecipheriv("aes-256-gcm", key(), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
  } catch {
    return null; // AUTH_SECRET changed since it was saved
  }
}

export const SMTP_DEFAULTS = { host: "", port: 465, security: "ssl", user: "", passBox: "", fromName: "Haarish Khan", fromEmail: "", notifyEmail: "" };

export async function readSmtp() {
  const doc = await readDoc("private", "smtp").catch(() => null);
  return { ...SMTP_DEFAULTS, ...doc?.data, updatedAt: doc?.updatedAt || null };
}

// What the admin form may see.
export function smtpForForm(s) {
  const { passBox, ...rest } = s;
  return { ...rest, hasPassword: Boolean(passBox), passwordUnreadable: Boolean(passBox) && decryptSecret(passBox) === null };
}

export const smtpReady = (s) => Boolean(s.host && s.fromEmail && (!s.user || (s.passBox && decryptSecret(s.passBox) !== null)));

export async function sendMail(s, { to, subject, html, text, replyTo }) {
  if (!smtpReady(s)) throw new Error("Email isn't set up yet. Add your SMTP details under Email.");
  const transport = nodemailer.createTransport({
    host: s.host,
    port: Number(s.port) || 465,
    secure: s.security === "ssl",
    requireTLS: s.security === "starttls",
    auth: s.user ? { user: s.user, pass: decryptSecret(s.passBox) } : undefined,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  const from = s.fromName ? { name: s.fromName, address: s.fromEmail } : s.fromEmail;
  await transport.sendMail({ from, to, subject, html, text, replyTo });
}

// ---------- templates (the site's colours, plain tables so every mail app shows them) ----------

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function layout(title, body) {
  return `<!doctype html><html><body style="margin:0;background:#F5F0E8;font-family:Arial,Helvetica,sans-serif;color:#1A1A1A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F0E8;padding:32px 16px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fffaf3;border:2px solid #1A1A1A;border-radius:16px">
<tr><td style="padding:28px 28px 8px"><div style="display:inline-block;background:#FF4D00;border:2px solid #1A1A1A;border-radius:8px;padding:4px 10px;font-weight:800;font-size:14px">HK</div></td></tr>
<tr><td style="padding:8px 28px 28px"><h1 style="font-size:26px;line-height:1.15;margin:8px 0 14px">${title}</h1>${body}</td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href, label) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#FF4D00;color:#1A1A1A;border:2px solid #1A1A1A;border-radius:12px;padding:12px 20px;font-weight:700;text-decoration:none">${esc(label)}</a>`;

export function feedbackRequestEmail({ clientName, url, minutes, ownerName }) {
  const hi = clientName ? `Hi ${esc(clientName)},` : "Hi,";
  const limit = formatMinutes(minutes);
  return {
    subject: `${ownerName || "Haarish"} would love your feedback`,
    html: layout("How was working <span style=\"color:#FF4D00\">together</span>?", `
<p style="font-size:15px;line-height:1.6;margin:0 0 14px">${hi}</p>
<p style="font-size:15px;line-height:1.6;margin:0 0 20px">Thanks for working with me. I'd be grateful for a few words about how it went. It only takes a minute.</p>
<p style="margin:0 0 20px">${button(url, "Leave feedback")}</p>
<p style="font-size:13px;line-height:1.6;color:#6b655d;margin:0">This link works for ${esc(limit)} and can be used once.<br>${esc(url)}</p>`),
    text: `${hi.replace(/<[^>]+>/g, "")}\n\nThanks for working with me. I'd be grateful for a few words about how it went:\n${url}\n\nThis link works for ${limit} and can be used once.`,
  };
}

export function feedbackNoticeEmail({ name, role, company, quote, adminUrl }) {
  const who = [name, [role, company].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  return {
    subject: `New feedback from ${name || "a client"}`,
    html: layout("New <span style=\"color:#FF4D00\">feedback</span> arrived", `
<p style="font-size:15px;line-height:1.6;margin:0 0 6px;font-weight:700">${esc(who)}</p>
<blockquote style="margin:0 0 20px;padding:12px 16px;border-left:4px solid #FF4D00;background:#F5F0E8;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(quote)}</blockquote>
<p style="font-size:14px;line-height:1.6;margin:0 0 18px">It's saved as a draft testimonial. Publish it when you're happy with it.</p>
<p style="margin:0">${button(adminUrl, "Review in the admin")}</p>`),
    text: `New feedback from ${who}\n\n"${quote}"\n\nIt's saved as a draft testimonial: ${adminUrl}`,
  };
}

export function enquiryNoticeEmail({ name, email, message, adminUrl }) {
  return {
    subject: `New enquiry from ${name}`,
    html: layout("New <span style=\"color:#FF4D00\">enquiry</span>", `
<p style="font-size:15px;line-height:1.6;margin:0 0 6px;font-weight:700">${esc(name)} · ${esc(email)}</p>
<blockquote style="margin:0 0 20px;padding:12px 16px;border-left:4px solid #FF4D00;background:#F5F0E8;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(message)}</blockquote>
<p style="margin:0">${button(adminUrl, "Open in the admin")}</p>`),
    text: `New enquiry from ${name} <${email}>\n\n${message}\n\n${adminUrl}`,
  };
}

// The automatic thank-you. It never repeats the visitor's message, so the form can't be used to mail text to strangers.
export function enquiryReplyEmail({ name, ownerName }) {
  const owner = ownerName || "Haarish";
  return {
    subject: `Thanks for reaching out to ${owner}`,
    html: layout("Thanks for <span style=\"color:#FF4D00\">choosing us</span>.", `
<p style="font-size:15px;line-height:1.6;margin:0 0 14px">Hi ${esc(name)},</p>
<p style="font-size:15px;line-height:1.6;margin:0 0 14px">Your message has arrived. I'll get back to you shortly.</p>
<p style="font-size:15px;line-height:1.6;margin:0">${esc(owner)}</p>`),
    text: `Hi ${name},\n\nThanks for choosing us. Your message has arrived and I'll get back to you shortly.\n\n${owner}`,
  };
}

export function testEmail() {
  return {
    subject: "Test email from your portfolio admin",
    html: layout("Email <span style=\"color:#FF4D00\">works</span>.", `<p style="font-size:15px;line-height:1.6;margin:0">Your SMTP settings are correct. Feedback links and notifications will be sent from this address.</p>`),
    text: "Your SMTP settings are correct. Feedback links and notifications will be sent from this address.",
  };
}
