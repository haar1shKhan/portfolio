"use client";
import { useEffect, useState } from "react";
import Project from "./Project";
import ProjectsStroke from "./ProjectsStroke";

// Desktop gets the horizontal stroke section; tablets and phones keep the vertical spotlight (Project.jsx).
const DESKTOP = "(min-width: 1025px)";

export default function ProjectsSection(props) {
  const [desktop, setDesktop] = useState(null);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Until the screen size is known, hold the space so the sections below don't jump.
  if (desktop === null) return <div id="portfolio" style={{ height: "100vh", background: "#F5F0E8" }} />;
  return <div style={{ position: "relative" }}>{desktop ? <ProjectsStroke {...props} /> : <Project projects={props.projects} />}</div>;
}
