"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Depth layers for the homepage. Only elements that no other animation owns are moved, and pinned
// sections (about, projects, process) are left alone so their pins stay exact.
export default function Parallax() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const scrub = (target, vars, trigger, start = "top bottom", end = "bottom top") =>
        gsap.fromTo(target, { y: 0, x: 0, ...vars.from }, {
          ...vars.to, ease: "none",
          scrollTrigger: { trigger, start, end, scrub: 0.6, invalidateOnRefresh: true },
        });

      // Hero: no parallax here. The hero spins away as one rigid card, so its layout must stay intact while it rotates.

      // Services: header drifts slower than the cards.
      const sv = ".services-section";
      if (document.querySelector(sv)) {
        scrub(".services-subtitle", { from: { y: 60 }, to: { y: -40 } }, sv);
        scrub(".services-heading", { from: { y: 90 }, to: { y: -60 } }, sv);
      }

      // Contact backdrop glow + eyebrow float.
      if (document.querySelector(".contact-glow")) scrub(".contact-glow", { from: { y: -80 }, to: { y: 80 } }, ".contact-section");

      // Anything tagged data-parallax="0.2" (positive = slower than scroll) in pages that want it.
      gsap.utils.toArray("[data-parallax]").forEach((el) => {
        const k = parseFloat(el.dataset.parallax) || 0.15;
        scrub(el, { from: { y: -k * 200 }, to: { y: k * 200 } }, el);
      });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => { clearTimeout(t); ctx.revert(); };
  }, []);
  return null;
}
