import SettingsForm from "../../../../component/admin/SettingsForm";
import { loadAdmin, settingsOf, formContext } from "../../../../lib/cms/admin-data";

export default async function SettingsPage() {
  const { readOnly, docs } = await loadAdmin();
  const { data, updatedAt } = settingsOf(docs);
  return (
    <SettingsForm parts={["site", "footer"]} title="Header & footer" initial={data} updatedAt={updatedAt} readOnly={readOnly} ctx={formContext(docs)}>
      <div className="adm-card">
        <h2>Used <em>everywhere</em></h2>
        <p className="adm-help">The menu, “Hire Me” button, social icons, WhatsApp links and footer appear on every page. The preloader and HK sticker aren&apos;t editable here.</p>
      </div>
    </SettingsForm>
  );
}
