import EditorPage from "../../editor";

export default async function Page({ params }) {
  return <EditorPage kind="caseStudy" id={(await params).id} back="/admin/case-studies" />;
}
