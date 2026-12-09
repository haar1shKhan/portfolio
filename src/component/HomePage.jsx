"use client";
import { Fragment } from "react";
import Bridge from "./Bridge";
import Parallax from "./Parallax";
import Navbar from "./Navbar2";
import Hero from "./Hero2";
import About from "./About2";
import Service from "./Service2";
import Project from "./Project";
import ProcessSection from "./ProcessSection";
import CaseStudiesSection from "./CaseStudiesSection";
import TestimonialsSection from "./TestimonialsSection";
import Contact from "./Contact2";
import Footer from "./Footer2";
import SmoothScroll from "./SmoothScroll";
import { getHomeSections } from "../data";

const registry = {
  hero: () => (
    <div id="home" style={{ backgroundColor: "#E8E0D0" }}>
      <Hero />
    </div>
  ),
  about: About,
  services: Service,
  projects: () => (
    <div style={{ position: "relative" }}>
      <Project />
    </div>
  ),
  process: ProcessSection,
  caseStudies: CaseStudiesSection,
  testimonials: TestimonialsSection,
  contact: Contact,
};

// Soft colour bridge between two stacked sections (replaces the hard edge).
const TONE = { hero: "#E8E0D0", about: "#F5F0E8", services: "#E8E0D0", projects: "#F5F0E8", process: "#1A1A1A", caseStudies: "#F5F0E8", testimonials: "#FF4D00", contact: "#F5F0E8" };
export default function HomePage() {
  return (
    <div>
      <SmoothScroll />
      <Navbar />
      {getHomeSections().map(({ id }, i, all) => {
        const Section = registry[id];
        const prev = all[i - 1];
        return Section ? (
          <Fragment key={id}>
            {prev && <Bridge from={(prev.id === "process" ? "#FF4D00" : TONE[prev.id])} to={TONE[id]} />}
            <Section />
          </Fragment>
        ) : null;
      })}
      <Bridge from={TONE[getHomeSections().at(-1)?.id]} to="#1F1409" />
      <Footer />
      <Parallax />
    </div>
  );
}
