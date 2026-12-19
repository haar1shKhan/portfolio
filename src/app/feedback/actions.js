"use server";
import { after } from "next/server";
import { claimFeedbackLink, writeDoc, readDoc } from "../../lib/cms/db";
import { readLink, siteOrigin } from "../../lib/cms/feedback";
import { readSmtp, smtpReady, sendMail, feedbackNoticeEmail } from "../../lib/cms/mail";
import { getContent } from "../../lib/cms/content";
import { cleanDoc } from "../../lib/cms/validate";
import { newSectionId } from "../../lib/cms/sections";
import { linkStatus } from "../../lib/cms/time";
import { QUOTE_MAX } from "../../lib/cms/limits";

// Public: a client sends feedback through their link. It becomes a draft testimonial and the link is used up.

const GRACE_MS = 60_000; // a form sent in the last seconds still counts, even if it arrives just after the timer ends
const field = (fd, k, max) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function submitFeedback(token, _prev, formData) {
  try {
    const link = await readLink(token);
    if (!link) return { error: "This link isn't valid." };
    if (link.usedAt) return { done: true, already: true };
    if (linkStatus(link, Date.now() - GRACE_MS) === "expired") return { expired: true };

    const values = {
      name: field(formData, "name", 80),
      role: field(formData, "role", 80),
      company: field(formData, "company", 80),
      companyUrl: field(formData, "companyUrl", 200), // checked by cleanDoc (only http(s) and plain addresses get through)
      quote: field(formData, "quote", 5000),
    };
    if (formData.get("website")) return { done: true }; // filled by bots only
    const errors = {};
    if (!values.name) errors.name = "Add your name.";
    if (values.quote.length < 10) errors.quote = "Write a sentence or two.";
    else if (values.quote.length > QUOTE_MAX) errors.quote = `Keep it to ${QUOTE_MAX} characters, please (it's ${values.quote.length} now).`;
    if (Object.keys(errors).length) return { errors, values };

    const now = new Date().toISOString();
    if (!(await claimFeedbackLink(token, now))) return { done: true, already: true };

    const id = `t-${newSectionId()}`;
    try {
      await writeDoc("testimonial", id, cleanDoc({
        ...values, projectSlug: link.projectSlug || "", status: "draft", order: 99,
        source: "feedback link", feedbackToken: token, submittedAt: now,
      }));
    } catch (e) {
      const { token: _t, usedAt: _u, ...rest } = link; // give the link back so they can try again
      await writeDoc("feedbackLink", token, rest);
      throw e;
    }
    const current = await readDoc("feedbackLink", token);
    await writeDoc("feedbackLink", token, { ...current.data, usedAt: now, testimonialId: id });

    // Tell the owner, after the client already sees "thank you".
    const { settings } = await getContent();
    const adminUrl = `${await siteOrigin(settings.site.url)}/admin/testimonials/${id}`;
    after(async () => {
      try {
        const smtp = await readSmtp();
        const to = smtp.notifyEmail || smtp.fromEmail;
        if (smtpReady(smtp) && to) await sendMail(smtp, { ...feedbackNoticeEmail({ ...values, adminUrl }), to, replyTo: link.clientEmail || undefined });
      } catch (e) {
        console.error("Feedback notification email failed:", e.message);
      }
    });
    return { done: true, name: values.name };
  } catch (e) {
    console.error(e);
    return { error: "Something went wrong while sending. Please try again in a moment." };
  }
}
