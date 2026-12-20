import { notFound } from "next/navigation";
import { connection } from "next/server";
import FeedbackForm from "./FeedbackForm";
import { readLink, serverTime } from "../../../lib/cms/feedback";
import { getContent } from "../../../lib/cms/content";
import { hasDb } from "../../../lib/cms/db";
import { whatsappLink } from "../../../lib/cms/links";
import { linkStatus } from "../../../lib/cms/time";
import "../../../styles/feedback.css";

export const metadata = {
  title: "Share your feedback",
  robots: { index: false, follow: false },
  referrer: "no-referrer", // the link's token never leaves in a Referer header
};

export default async function FeedbackPage({ params }) {
  await connection(); // always read the link fresh, never from a cached render
  const { token } = await params;
  if (!hasDb()) notFound();
  const link = await readLink(token);
  if (!link) notFound();
  const { settings, projects } = await getContent();
  const status = linkStatus(link);
  const project = link.projectSlug ? projects.find((p) => p.slug === link.projectSlug) : null;
  const firstName = (link.clientName || "").split(" ")[0];
  const prefilled = Boolean(link.clientName || link.clientRole || link.clientCompany);

  return (
    <main className="fb">
      <div className="fb-card">
        <img className="fb-logo" src="/logo/hk-sticker-light.png" alt={settings.site.name} width="760" height="620" />
        {status === "active" && (
          <FeedbackForm token={token} expiresAt={link.expiresAt} serverNow={serverTime()} defaults={{ name: link.clientName || "", role: link.clientRole || "", company: link.clientCompany || "" }}
            intro={<>
              <span className="fb-eyebrow">Feedback</span>
              <h1>{firstName ? <>Hey {firstName}, how did it <em>go</em>?</> : <>How did it <em>go</em>?</>}</h1>
              <p className="fb-lead">
                A few honest words about working together{project ? <> on <b>{project.title}</b></> : null}. I may share them on my website, {prefilled ? <>so I&apos;ve filled in your details below. Please fix anything that&apos;s wrong.</> : <>so add your role and company if you&apos;re happy to.</>}
              </p>
            </>} />
        )}
        {status === "used" && (
          <div className="fb-state">
            <span className="fb-eyebrow">Feedback</span>
            <h1>Already <em>received</em>.</h1>
            <p className="fb-lead">Thank you, your feedback came through. This link can only be used once.</p>
          </div>
        )}
        {status === "expired" && (
          <div className="fb-state">
            <span className="fb-eyebrow">Feedback</span>
            <h1>This link has <em>expired</em>.</h1>
            <p className="fb-lead">Feedback links only stay open for a short time. Send me a message and I&apos;ll share a new one.</p>
            <a className="fb-btn" href={whatsappLink(settings.site, `Hi ${settings.site.name.split(" ")[0]}, my feedback link expired. Could you send a new one?`)} target="_blank" rel="noreferrer">Message me on WhatsApp</a>
          </div>
        )}
      </div>
    </main>
  );
}
