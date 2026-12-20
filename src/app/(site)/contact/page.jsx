import PageShell from "../../../component/PageShell";
import ContactStage from "../../../component/ContactStage";
import { getContent } from "../../../lib/cms/content";
import "../../../styles/pages.css";

export const metadata = {
  title: "Contact",
  description: "Tell me what you want to build. Three short fields, and I'll get back to you shortly.",
};

export default async function ContactPage() {
  const { settings } = await getContent();
  return (
    <PageShell>
      <ContactStage site={settings.site} />
    </PageShell>
  );
}
