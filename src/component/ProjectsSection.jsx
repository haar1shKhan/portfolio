"use client";
import { useEffect, useState } from "react";
import "../styles/project.css";
import ProjectsStroke from "./ProjectsStroke";

export default function ProjectsSection(props) {
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  // The stage is laid out from the screen's size: until that's known, hold the space so the sections below don't jump.
  if (!mounted) return <div id="portfolio" style={{ height: "100vh", background: "#F5F0E8" }} />;
  return <div style={{ position: "relative" }}><ProjectsStroke {...props} /></div>;
}
