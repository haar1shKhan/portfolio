import PageShell from "../../component/PageShell";
import ProjectsExplorer from "../../component/ProjectsExplorer";
import { getProjects } from "../../data";
import "../../styles/pages.css";

export const metadata = {
  title: "Projects",
  description: "Selected websites and digital products designed and built by Haarish Khan.",
};

export default function ProjectsPage() {
  const projects = getProjects();
  return (
    <PageShell solidNav={false}>
      {projects.length ? <ProjectsExplorer projects={projects} /> : <p className="pg pg-empty">Projects are coming soon.</p>}
    </PageShell>
  );
}
