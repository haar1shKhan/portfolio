import EditorPage from "../../editor";

export default async function Page({ params }) {
  return <EditorPage kind="project" id={(await params).id} back="/admin/projects" />;
}
