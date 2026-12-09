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

      // Hero: ring, portrait and copy travel at different speeds while the hero shrinks away.
      const hero = ".hero";
      if (document.querySelector(hero)) {
        const hs = (t, y) => scrub(t, { from: {}, to: { y } }, hero, "top top", "60% top");
        hs(".hero .semi-circle-stroke", -90);
        hs(".hero .hero-art", -40);
        hs(".hero .hero-left h1", -50);
        hs(".hero .hero-left h2, .hero .hero-left p", -25);
      }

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
