import ListPage from "../list";
import { plainText } from "../../../../lib/cms/accent";

export default function Pages() {
  return (
    <ListPage kind="page" title={<>Your <em>pages</em></>} eyebrow="Content" label="page" prefix="/" base="/admin/pages" sortable={false}
      intro="Every page is a stack of sections. Built-in pages can't be deleted; new pages can be added, duplicated and removed."
      columns={[{ key: "path", label: "URL", mono: true }, { key: "kind", label: "Editing" }]}
      row={(d) => ({ title: plainText(d.title), path: d.slug ? `/${d.slug}` : "/", locked: d.system, kind: d.mode === "fixed" ? "Edit, reorder, hide" : "Fully customisable" })} />
  );
}
