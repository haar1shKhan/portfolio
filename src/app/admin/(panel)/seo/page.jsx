import Link from "next/link";
import SettingsForm from "../../../../component/admin/SettingsForm";
import { loadAdmin, settingsOf, formContext, ofKind } from "../../../../lib/cms/admin-data";
import { plainText } from "../../../../lib/cms/accent";

const LIST = { page: "pages", project: "projects", service: "services", caseStudy: "case-studies" };
const PATH = { page: (d) => (d.slug ? `/${d.slug}` : "/"), project: (d) => `/projects/${d.slug}`, service: (d) => `/services/${d.slug}`, caseStudy: (d) => `/case-studies/${d.slug}` };

function issues(d) {
  const out = [];
  const t = d.seo?.title || plainText(d.title || "");
  if (!d.seo?.description) out.push("No description");
  else if (d.seo.description.length > 160) out.push("Description too long");
  if (t.length > 60) out.push("Title too long");
  if (d.seo?.noindex) out.push("Hidden from search");
  return out;
}

export default async function SeoPage() {
  const { readOnly, docs } = await loadAdmin();
  const { data, updatedAt } = settingsOf(docs);
  const rows = ["page", "service", "project", "caseStudy"].flatMap((k) => ofKind(docs, k).map((d) => ({ kind: k, id: d.id, d: d.data })));
  return (
    <>
      <SettingsForm parts={["seo"]} title="SEO" initial={data} updatedAt={updatedAt} readOnly={readOnly} ctx={formContext(docs)}>
        <div className="adm-card">
          <h2>Built <em>in</em></h2>
          <p className="adm-help">Your sitemap is at <a href="/sitemap.xml" target="_blank" rel="noreferrer">/sitemap.xml</a> and <a href="/robots.txt" target="_blank" rel="noreferrer">/robots.txt</a> keeps search engines out of the admin. Both update on their own. Each page&apos;s own title, description and share image are set in its editor.</p>
        </div>
      </SettingsForm>
      <div className="adm-card" style={{ marginTop: "1.5rem" }}>
        <h2>Every <em>page</em></h2>
        <table className="adm-table">
          <thead><tr><th>Page</th><th className="hide-sm">Title in Google</th><th>Check</th></tr></thead>
          <tbody>
            {rows.map(({ kind, id, d }) => {
              const list = issues(d);
              return (
                <tr key={kind + id}>
                  <td><Link className="adm-row-title" href={`/admin/${LIST[kind]}/${encodeURIComponent(id)}`}>{plainText(d.title)}</Link><span className="adm-mono">{PATH[kind](d)}</span></td>
                  <td className="hide-sm">{d.seo?.title || plainText(d.title)}</td>
                  <td>{d.status === "draft" ? <span className="adm-badge adm-badge--draft">Draft</span>
                    : list.length ? list.map((x) => <span key={x} className="adm-badge adm-badge--warn" style={{ marginRight: 6 }}>{x}</span>)
                      : <span className="adm-badge adm-badge--published">Good</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
