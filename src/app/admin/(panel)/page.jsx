import Link from "next/link";
import SeedButton from "../../../component/admin/SeedButton";
import RefreshButton from "../../../component/admin/RefreshButton";
import AIcon from "../../../component/admin/icons";
import { loadAdmin, ofKind } from "../../../lib/cms/admin-data";
import { plainText } from "../../../lib/cms/accent";

const LIST = { page: "pages", project: "projects", service: "services", caseStudy: "case-studies", testimonial: "testimonials" };
const LABEL = { page: "Page", project: "Project", service: "Service", caseStudy: "Case study", testimonial: "Testimonial", settings: "Settings" };

export default async function Dashboard() {
  const { state, error, docs } = await loadAdmin();
  const count = (kind) => ofKind(docs, kind);
  const pub = (kind) => count(kind).filter((d) => d.data.status === "published").length;
  const recent = docs.filter((d) => d.updatedAt).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);
  const seoGaps = [...count("page"), ...count("project"), ...count("service")]
    .filter((d) => d.data.status === "published" && !d.data.seo?.description).length;

  return (
    <>
      <header className="adm-head">
        <div>
          <span className="adm-eyebrow">Dashboard</span>
          <h1>Hey Haarish, let&apos;s make it <em>stay</em>.</h1>
          <p>Edit pages, projects and services. Saving updates the live site within a few seconds.</p>
        </div>
        <div className="adm-head-actions">
          {state === "ok" && <RefreshButton />}
          <a className="adm-btn" href="/" target="_blank" rel="noreferrer"><AIcon name="external" size={14} /> View website</a>
          <Link className="adm-btn adm-btn--primary" href="/admin/pages">Edit pages</Link>
        </div>
      </header>

      {state === "nodb" && (
        <div className="adm-notice adm-notice--warn"><div>
          <b>No database connected.</b> You&apos;re seeing the content from <code>src/data</code>, read-only.
          Add <code>DATABASE_URL</code> with your TiDB connection string to <code>.env.local</code> (and Vercel), then restart. See ADMIN.md.
        </div></div>
      )}
      {state === "error" && (
        <div className="adm-notice adm-notice--warn"><div><b>The database couldn&apos;t be reached.</b> {error}</div></div>
      )}
      {state === "empty" && (
        <div className="adm-notice"><div style={{ display: "grid", gap: 10 }}>
          <span><b>Your database is connected and empty.</b> Copy the website&apos;s current content into it to start editing. The site looks exactly the same afterwards.</span>
          <SeedButton />
        </div></div>
      )}

      <div className="adm-grid">
        {[["page", "Pages"], ["project", "Projects"], ["service", "Services"], ["caseStudy", "Case studies"], ["testimonial", "Testimonials"]].map(([k, label], i) => (
          <Link key={k} href={`/admin/${LIST[k]}`} className={`adm-card adm-stat${i === 1 ? " adm-stat--accent" : ""}`}>
            <span>{label}</span>
            <b>{count(k).length}</b>
            <small>{pub(k)} published</small>
          </Link>
        ))}
        <Link href="/admin/seo" className="adm-card adm-stat">
          <span>SEO</span>
          <b>{seoGaps}</b>
          <small>{seoGaps === 1 ? "page is" : "pages are"} missing a description</small>
        </Link>
      </div>

      <div className="adm-card" style={{ marginTop: "2rem" }}>
        <h2>Recently edited</h2>
        {recent.length ? (
          <table className="adm-table"><tbody>
            {recent.map((d) => (
              <tr key={d.kind + d.id}>
                <td><Link className="adm-row-title" href={d.kind === "settings" ? "/admin/settings" : `/admin/${LIST[d.kind]}/${encodeURIComponent(d.id)}`}>{plainText(d.data.title || d.data.name || LABEL[d.kind])}</Link></td>
                <td className="adm-mono">{LABEL[d.kind]}</td>
                <td className="adm-mono hide-sm">{new Date(d.updatedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody></table>
        ) : <p className="adm-help">Nothing edited yet.</p>}
      </div>
    </>
  );
}
