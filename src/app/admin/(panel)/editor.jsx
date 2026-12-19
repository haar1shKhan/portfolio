import { notFound } from "next/navigation";
import DocEditor from "../../../component/admin/DocEditor";
import { loadAdmin, formContext } from "../../../lib/cms/admin-data";

// Shared by every /admin/<list>/<id> screen.
export default async function EditorPage({ kind, id, back }) {
  const { readOnly, docs } = await loadAdmin();
  const doc = docs.find((d) => d.kind === kind && d.id === decodeURIComponent(id));
  if (!doc) notFound();
  return (
    <>
      <DocEditor key={doc.kind + doc.id} kind={kind} id={doc.id} initial={doc.data} updatedAt={doc.updatedAt} readOnly={readOnly} ctx={formContext(docs)} backHref={back} />
    </>
  );
}
