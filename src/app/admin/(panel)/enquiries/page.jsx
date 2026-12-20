import Link from "next/link";
import Enquiries from "../../../../component/admin/Enquiries";
import { hasDb, readAllDocs } from "../../../../lib/cms/db";
import { readSmtp, smtpReady } from "../../../../lib/cms/mail";

export default async function EnquiriesPage() {
  const [docs, smtp] = hasDb() ? await Promise.all([readAllDocs(["enquiry"]), readSmtp()]) : [[], null];
  const items = docs.map((d) => ({ ...d.data, id: d.id })).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return (
    <>
      <header className="adm-head"><div><span className="adm-eyebrow">CRM</span><h1>Your <em>enquiries</em></h1>
        <p className="adm-help">Everyone who wrote to you through the website. Move them along as you talk.</p></div></header>
      {!(smtp && smtpReady(smtp)) && <div className="adm-notice">Email isn&apos;t set up, so you won&apos;t be notified and visitors get no thank-you. <Link href="/admin/email">Set up Email</Link>.</div>}
      <Enquiries initial={items} />
    </>
  );
}
