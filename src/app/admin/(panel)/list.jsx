import CollectionList from "../../../component/admin/CollectionList";
import CreateForm from "../../../component/admin/CreateForm";
import { loadAdmin, ofKind } from "../../../lib/cms/admin-data";

// Shared by the list screens.
export default async function ListPage({ kind, title, eyebrow, intro, label, prefix, base, sortable = true, columns, row, withSlug = true }) {
  const { readOnly, docs } = await loadAdmin();
  const SYSTEM_ORDER = ["home", "about", "projects", "services", "case-studies"];
  const rank = (d) => (d.data.system ? SYSTEM_ORDER.indexOf(d.id) : 100);
  const sorted = kind === "page" ? [...ofKind(docs, kind)].sort((a, b) => rank(a) - rank(b) || a.data.title.localeCompare(b.data.title)) : ofKind(docs, kind);
  const rows = sorted.map((d) => ({ id: d.id, status: d.data.status, ...row(d.data) }));
  return (
    <>
      <header className="adm-head">
        <div><span className="adm-eyebrow">{eyebrow}</span><h1>{title}</h1>{intro && <p>{intro}</p>}</div>
        <div className="adm-head-actions"><CreateForm kind={kind} label={label} prefix={prefix} withSlug={withSlug} disabled={readOnly} /></div>
      </header>
      <CollectionList kind={kind} rows={rows} base={base} sortable={sortable} readOnly={readOnly} columns={columns} />
    </>
  );
}
