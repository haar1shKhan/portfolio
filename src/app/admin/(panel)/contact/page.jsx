import SettingsForm from "../../../../component/admin/SettingsForm";
import { loadAdmin, settingsOf, formContext, ofKind } from "../../../../lib/cms/admin-data";

export default async function ContactPage() {
  const { readOnly, docs } = await loadAdmin();
  const { data, updatedAt } = settingsOf(docs);
  const using = [...ofKind(docs, "page"), ...ofKind(docs, "service")]
    .filter((d) => d.data.sections?.some((s) => s.type === "contact" && !s.hidden)).length;
  return (
    <SettingsForm parts={["contact"]} title="Contact CTA" initial={data} updatedAt={updatedAt} readOnly={readOnly} ctx={formContext(docs)}>
      <div className="adm-card">
        <h2>Shared <em>section</em></h2>
        <p className="adm-help">“Got a project in mind?” is used on {using} pages. Edit it here once and every one of them updates. The WhatsApp button uses the number in Header &amp; footer.</p>
      </div>
    </SettingsForm>
  );
}
