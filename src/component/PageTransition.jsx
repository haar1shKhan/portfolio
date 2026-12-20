"use client";
// Barba-style page transition for the App Router: a gnome jumps onto a curtain and pushes it down over the page,
// Next swaps the route underneath, then both carry on out of the bottom. (Barba swaps the DOM, which React owns.)
// Only transforms are animated, so it stays on the compositor.
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { GO } from "../lib/page-go";
import { PushGnome } from "./Gnomes";
import "../styles/page-transition.css";


export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const sheet = useRef(null);
  const busy = useRef(false);
  const fallback = useRef(0);
  const reveal = useRef(() => {});

  useEffect(() => {
    const el = sheet.current;
    const [top, bottom, gnome] = el.children;
    const hem = () => window.innerHeight * 0.09; // how far a hem bulges past the curtain

    reveal.current = () => {
      if (!busy.current) return;
      clearTimeout(fallback.current);
      // a short beat so the new page has painted under the sheet
      gsap.timeline({ delay: 0.1, onComplete: () => { busy.current = false; gsap.set(el, { autoAlpha: 0 }); } })
        // one more shove: he drops out of the bottom and the curtain follows him
        .to(gnome, { scaleY: 0.82, scaleX: 1.1, duration: 0.16, ease: "power2.out" })
        .to(gnome, { y: () => gnome.getBoundingClientRect().height * 1.2, scaleY: 1.12, scaleX: 0.94, duration: 0.3, ease: "power2.in" })
        .to(el, { yPercent: 112, duration: 0.65, ease: "power3.inOut" }, "-=0.18")
        .to(top, { scaleY: 1, duration: 0.35, ease: "power2.out" }, "<");
    };

    // Returns true when it takes over the navigation.
    const leave = (href) => {
      const url = new URL(href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || /^\/(admin|api)(\/|$)/.test(url.pathname)) return false;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
      if (busy.current) return true; // ignore extra clicks while the sheet is moving
      busy.current = true;
      gsap.timeline({
        onComplete: () => {
          router.push(url.pathname + url.search + url.hash);
          fallback.current = setTimeout(() => reveal.current(), 6000); // never leave the sheet stuck
        },
      })
        .set(el, { autoAlpha: 1, yPercent: -112 })
        .set(top, { scaleY: 0 })
        .set(bottom, { scaleY: 1 })
        // the jump happens above the screen; we first see him as the curtain comes down
        .set(gnome, { y: () => hem() - window.innerHeight * 0.45, scaleX: 0.92, scaleY: 1.14 })
        .to(gnome, { y: hem, duration: 0.24, ease: "power2.in" })
        .to(gnome, { scaleX: 1.16, scaleY: 0.76, duration: 0.1, ease: "power1.out" })
        .to(el, { yPercent: 0, duration: 0.7, ease: "power2.inOut" }, "<")
        .to(gnome, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1, 0.45)" }, "<0.1")
        .to(bottom, { scaleY: 0, duration: 0.28, ease: "power1.in" }, "-=0.28")
        .to(gnome, { y: 0, duration: 0.28, ease: "power1.in" }, "<");
      return true;
    };

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      // the full-screen menu has its own wipe
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.closest(".fullscreen-menu")) return;
      if (leave(a.href)) e.preventDefault(); // next/link then stays out of the way
    };
    const onGo = (e) => { if (leave(e.detail)) e.preventDefault(); };

    window.addEventListener("click", onClick, true);
    window.addEventListener(GO, onGo);
    return () => { window.removeEventListener("click", onClick, true); window.removeEventListener(GO, onGo); };
  }, [router]);

  useEffect(() => { reveal.current(); }, [pathname]);

  return (
    <div ref={sheet} className="pt-sheet" aria-hidden="true">
      <span className="pt-hem pt-hem--top" />
      <span className="pt-hem pt-hem--bottom" />
      <PushGnome className="pt-gnome" />
    </div>
  );
}
