"use server";
import { after } from "next/server";
import { hasDb, readAllDocs, writeDoc } from "../../lib/cms/db";
import { siteOrigin } from "../../lib/cms/feedback";
import { readSmtp, smtpReady, sendMail, enquiryNoticeEmail, enquiryReplyEmail } from "../../lib/cms/mail";
import { getContent } from "../../lib/cms/content";
import { newSectionId } from "../../lib/cms/sections";

// Public: a visitor sends an enquiry. It is saved for the admin, the owner is emailed and the visitor gets a thank-you.

const MINUTE = 60_000;
const HOURLY_LIMIT = 20; // across everyone: stops a script filling the database or sending mail in bulk
const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
const field = (fd, k, max) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function sendEnquiry(_prev, formData) {
  try {
    if (formData.get("website")) return { done: true }; // filled by bots only
    const values = {
      name: field(formData, "name", 60),
      email: field(formData, "email", 200).toLowerCase(),
      message: field(formData, "message", 1500),
    };
    const errors = {};
    // the name is repeated in the thank-you email, so it must not carry a link
    if (!values.name || /https?:|www\./i.test(values.name)) errors.name = "Add your name.";
    if (!EMAIL_RE.test(values.email)) errors.email = "Check your email address.";
    if (values.message.length < 5) errors.message = "Tell me a little about it.";
    if (Object.keys(errors).length) return { errors };
    if (!hasDb()) return { error: "The form isn't available right now. Please message me on WhatsApp." };

    const all = (await readAllDocs(["enquiry"])).map((d) => d.data);
    const within = (e, minutes) => Date.now() - new Date(e.createdAt).getTime() < minutes * MINUTE;
    const mine = all.filter((e) => e.email === values.email);
    if (mine.some((e) => e.message === values.message && within(e, 10))) return { done: true, name: values.name }; // sent twice
    if (all.filter((e) => within(e, 60)).length >= HOURLY_LIMIT) return { error: "Lots of messages just now. Please try again a little later, or use WhatsApp." };
    const thank = !mine.some((e) => within(e, 24 * 60)); // one thank-you a day per address

    const id = `e-${Date.now().toString(36)}-${newSectionId()}`;
    const enquiry = { ...values, status: "new", notes: "", createdAt: new Date().toISOString() };
    await writeDoc("enquiry", id, enquiry);

    const { settings } = await getContent();
    const adminUrl = `${await siteOrigin(settings.site.url)}/admin/enquiries`;
    after(async () => {
      const smtp = await readSmtp();
      if (!smtpReady(smtp)) return console.error("Enquiry saved, but email isn't set up.");
      const owner = smtp.notifyEmail || smtp.fromEmail;
      const [, reply] = await Promise.allSettled([
        sendMail(smtp, { ...enquiryNoticeEmail({ ...values, adminUrl }), to: owner, replyTo: values.email }),
        thank ? sendMail(smtp, { ...enquiryReplyEmail({ name: values.name, ownerName: settings.site.name }), to: values.email, replyTo: owner }) : Promise.reject(new Error("already thanked")),
      ]);
      if (reply.status === "fulfilled") await writeDoc("enquiry", id, { ...enquiry, repliedAt: new Date().toISOString() });
      else if (thank) console.error("Thank-you email failed:", reply.reason?.message);
    });
    return { done: true, name: values.name };
  } catch (e) {
    console.error(e);
    return { error: "Something went wrong while sending. Please try again, or message me on WhatsApp." };
  }
}
