import EditorPage from "../../editor";

export default async function Page({ params }) {
  return <EditorPage kind="service" id={(await params).id} back="/admin/services" />;
}
