"use client";
import { Fragment } from "react";
import Bridge from "./Bridge";
import Parallax from "./Parallax";
import Navbar from "./Navbar2";
import Footer from "./Footer2";
import SmoothScroll from "./SmoothScroll";

// Background of each home section type, for the soft colour bridge between two stacked sections.
const TONE = { hero: "#E8E0D0", aboutIntro: "#F5F0E8", servicesShowcase: "#E8E0D0", projectsShowcase: "#F5F0E8", process: "#1A1A1A", caseStudiesShowcase: "#F5F0E8", testimonials: "#FF4D00", contact: "#F5F0E8" };
const tone = (type) => TONE[type] || "#F5F0E8";

// `items` are the page's rendered sections ([{ key, type, node }]), drawn on the server from the CMS.
export default function HomePage({ items }) {
  return (
    <div>
      <SmoothScroll />
      <Navbar />
      {items.map(({ key, type, node }, i) => {
        const prev = items[i - 1];
        return (
          <Fragment key={key}>
            {prev && <Bridge from={prev.type === "process" ? "#FF4D00" : tone(prev.type)} to={tone(type)} />}
            {node}
          </Fragment>
        );
      })}
      <Bridge from={tone(items.at(-1)?.type)} to="#1F1409" />
      <Footer />
      <Parallax />
    </div>
  );
}
