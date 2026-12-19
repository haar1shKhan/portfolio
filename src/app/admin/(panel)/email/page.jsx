import SmtpForm from "../../../../component/admin/SmtpForm";
import { hasDb } from "../../../../lib/cms/db";
import { readSmtp, smtpForForm, smtpReady, SMTP_DEFAULTS } from "../../../../lib/cms/mail";

export default async function EmailPage() {
  const smtp = hasDb() ? await readSmtp().catch(() => null) : null;
  const s = smtp || { ...SMTP_DEFAULTS, updatedAt: null };
  return <SmtpForm initial={smtpForForm(s)} ready={smtpReady(s)} readOnly={!smtp} />;
}
