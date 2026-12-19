import EditorPage from "../../editor";

export default async function Page({ params }) {
  return <EditorPage kind="testimonial" id={(await params).id} back="/admin/testimonials" />;
}
