"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";

gsap.registerPlugin(ScrollTrigger);

// Back/forward navigations should keep the browser's restored position; every other navigation starts at the top.
let navigatedByHistory = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => { navigatedByHistory = true; });
}

// Single app-wide Lenis instance, driven by the GSAP ticker so ScrollTrigger stays in sync.
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ duration: 1.7, wheelMultiplier: 0.75, touchMultiplier: 1.2 });

    // A new page is mounting. Without this, the previous page's scroll position (and Lenis's glide) carries over
    // and a short page opens scrolled to its footer.
    if (!navigatedByHistory && !window.location.hash) {
      lenis?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    }
    navigatedByHistory = false;

    let tick;
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    return () => {
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);
  return null;
}
