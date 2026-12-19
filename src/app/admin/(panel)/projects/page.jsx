import ListPage from "../list";

export default function Projects() {
  return (
    <ListPage kind="project" title={<>Your <em>projects</em></>} eyebrow="Content" label="project" prefix="/projects/" base="/admin/projects"
      intro="Drag to change the order. Featured projects appear in the home page reel; every published project is on /projects."
      columns={[{ key: "category", label: "Category" }, { key: "year", label: "Year", mono: true }]}
      row={(d) => ({ title: d.title, image: d.image || "", featured: d.featured, category: d.category, year: d.year })} />
  );
}
