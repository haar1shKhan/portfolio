import EditorPage from "../../editor";

export default async function Page({ params }) {
  return <EditorPage kind="page" id={(await params).id} back="/admin/pages" />;
}
