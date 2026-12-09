"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";

gsap.registerPlugin(ScrollTrigger);
// Phones: the URL bar hiding/showing resizes the viewport; don't re-measure every pin when only the height changed.
ScrollTrigger.config({ ignoreMobileResize: true });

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


    // Anchor links (/#contact etc.): pinned sections add scroll length after layout, so resolve the target only after
    // ScrollTrigger has refreshed, then glide there. Native hash jumps land short (on the Certifications pin).
    const goTo = (hash, immediate) => {
      let el = null;
      try { el = document.querySelector(hash); } catch { return; }
      if (!el) return;
      ScrollTrigger.refresh();
      const y = el.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(y, { immediate, duration: 1.8, force: true });
      else window.scrollTo(0, y);
    };
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest("a[href*=\"#\"]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const u = new URL(a.href, window.location.href);
      if (u.origin !== window.location.origin || u.pathname !== window.location.pathname || !u.hash) return;
      e.preventDefault();
      window.history.pushState(null, "", u.pathname + u.hash);
      goTo(u.hash, false);
    };
    document.addEventListener("click", onClick, true);
    const arrive = window.location.hash ? setTimeout(() => goTo(window.location.hash, true), 900) : null;
    let tick;
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    return () => {
      document.removeEventListener("click", onClick, true);
      if (arrive) clearTimeout(arrive);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);
  return null;
}
