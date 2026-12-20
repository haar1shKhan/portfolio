"use client";
// Barba-style page transition for the App Router: an orange sheet covers the page, Next swaps the route
// underneath, then the sheet goes up while a gnome comes down a rope. (Barba itself swaps the DOM, which React owns.)
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { GO } from "../lib/page-go";
import { RopeGnome } from "./Gnomes";
import "../styles/page-transition.css";


const REVEAL = 1; // seconds for the sheet to leave and the gnome to climb down: they move together

export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const sheet = useRef(null);
  const climber = useRef(null);
  const busy = useRef(false);
  const fallback = useRef(0);
  const reveal = useRef(() => {});

  useEffect(() => {
    const el = sheet.current;
    const mark = el.firstChild;
    const rope = climber.current;
    let outro; // the sheet-up, gnome-down timeline

    reveal.current = () => {
      if (!busy.current) return;
      clearTimeout(fallback.current);
      // a short beat so the new page has painted under the sheet; then the sheet goes up as he comes down
      outro = gsap.timeline({ delay: 0.05, onComplete: () => { busy.current = false; gsap.set([el, rope], { autoAlpha: 0 }); } })
        .to(mark, { y: -30, opacity: 0, duration: 0.25, ease: "power2.in" })
        .set(rope, { autoAlpha: 1, y: () => -rope.getBoundingClientRect().height }, 0.1)
        .to(el, { yPercent: -100, borderRadius: "0 0 50% 50% / 0 0 18% 18%", duration: REVEAL, ease: "power1.inOut" }, 0.1)
        .to(rope, { y: () => window.innerHeight + 20, duration: REVEAL, ease: "power1.inOut" }, 0.1) // same timing as the sheet
        .to(rope, { autoAlpha: 0, duration: 0.15 });
    };

    // Returns true when it takes over the navigation.
    const leave = (href) => {
      const url = new URL(href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || /^\/(admin|api)(\/|$)/.test(url.pathname)) return false;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
      if (busy.current) return true; // ignore extra clicks while the sheet is moving
      busy.current = true;
      outro?.kill();
      gsap.set(rope, { autoAlpha: 0 });
      gsap.timeline({
        onComplete: () => {
          router.push(url.pathname + url.search + url.hash);
          fallback.current = setTimeout(() => reveal.current(), 6000); // never leave the sheet stuck
        },
      })
        .set(el, { autoAlpha: 1, yPercent: 100, borderRadius: "50% 50% 0 0 / 18% 18% 0 0" })
        .set(mark, { y: 30, opacity: 0 })
        .to(el, { yPercent: 0, borderRadius: "0% 0% 0 0 / 0% 0% 0 0", duration: 0.6, ease: "power4.inOut" })
        .to(mark, { y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)" }, "-=0.2");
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
    <>
      <div ref={sheet} className="pt-sheet" aria-hidden="true">
        <img src="/logo/hk-sticker-orange.png" alt="" width="760" height="620" />
      </div>
      <div ref={climber} className="pt-climber" aria-hidden="true">
        <RopeGnome className="pt-gnome" />
      </div>
    </>
  );
}
