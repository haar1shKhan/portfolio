import ListPage from "../list";
import FeedbackLinks from "../../../../component/admin/FeedbackLinks";
import { loadAdmin, ofKind, settingsOf } from "../../../../lib/cms/admin-data";
import { listLinks, readFeedbackOptions, siteOrigin, serverTime } from "../../../../lib/cms/feedback";
import { readSmtp, smtpReady } from "../../../../lib/cms/mail";
import { DEFAULT_MINUTES } from "../../../../lib/cms/time";

export default async function Testimonials() {
  const { readOnly, docs } = await loadAdmin();
  const [links, options, smtp] = readOnly
    ? [[], { defaultMinutes: DEFAULT_MINUTES }, null]
    : await Promise.all([listLinks(), readFeedbackOptions(), readSmtp()]);
  const projects = ofKind(docs, "project").map((d) => ({ slug: d.data.slug, title: d.data.title }));
  return (
    <>
      <ListPage kind="testimonial" title={<>Kind <em>words</em></>} eyebrow="Content" label="testimonial" base="/admin/testimonials" withSlug={false}
        intro="The testimonials section on the home page appears once at least one is published."
        columns={[{ key: "quote", label: "Quote" }, { key: "from", label: "From" }]}
        row={(d) => ({
          title: [d.name, d.company].filter(Boolean).join(", ") || "Untitled",
          quote: (d.quote || "").slice(0, 70) + ((d.quote || "").length > 70 ? "…" : ""),
          from: d.devSample ? "Dev sample (local only)" : d.source === "feedback link" ? "Feedback link" : "Added here",
        })} />
      <div style={{ marginTop: "2rem" }}>
        <FeedbackLinks initialLinks={links} defaultMinutes={options.defaultMinutes} smtpReady={Boolean(smtp && smtpReady(smtp))} projects={projects}
          linkBase={await siteOrigin(settingsOf(docs).data.site.url)} serverNow={serverTime()} readOnly={readOnly} />
      </div>
    </>
  );
}
