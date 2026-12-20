"use client";
// Barba-style page transition for the App Router: an orange sheet covers the page, Next swaps the route
// underneath, then the sheet goes up while a gnome comes down a rope. (Barba itself swaps the DOM, which React owns.)
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { GO } from "../lib/page-go";
import { RopeGnome } from "./Gnomes";
import { img } from "../lib/img";
import "../styles/page-transition.css";


const PULL = 0.95; // seconds for the gnome's pull: the sheet goes up exactly as he goes down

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
    const box = climber.current;
    const [rope, gnome] = box.children;
    let outro; // the sheet-up, gnome-down timeline
    let waiting = 0;
    // A new page can block the browser for a moment while it sets itself up, which would swallow the start of the
    // animation. Play once frames are arriving smoothly again (or after 1.5s regardless).
    const whenSettled = (play) => {
      const start = performance.now();
      let last = start, calm = 0;
      const check = (now) => {
        calm = now - last < 40 ? calm + 1 : 0;
        last = now;
        if (calm >= 8 || now - start > 1500) play();
        else waiting = requestAnimationFrame(check);
      };
      waiting = requestAnimationFrame(check);
    };

    reveal.current = () => {
      if (!busy.current) return;
      clearTimeout(fallback.current);
      // Once the new page is there: the rope drops, the gnome slides down to the middle, then hauls on it,
      // and as he goes down the sheet goes up.
      const vh = () => window.innerHeight;
      outro = gsap.timeline({ paused: true, onComplete: () => { busy.current = false; gsap.set([el, box], { autoAlpha: 0 }); } })
        .set(box, { autoAlpha: 1 })
        .set(rope, { y: 0 })
        .set(gnome, { y: () => -gnome.getBoundingClientRect().height * 1.25 })
        .to(mark, { y: -30, opacity: 0, duration: 0.25, ease: "power2.in" })
        // 1. the rope comes down
        .to(rope, { y: () => vh() + 60, duration: 0.4, ease: "back.out(1.1)" }, 0)
        // 2. he follows it to the middle of the screen and catches himself
        .to(gnome, { y: () => vh() * 0.3, duration: 0.45, ease: "power2.out" }, 0.25)
        // 3. a little hitch up, then he pulls: down he goes, up goes the sheet
        .to(gnome, { y: () => vh() * 0.3 - 22, duration: 0.14, ease: "power1.out" })
        .addLabel("pull")
        .to(gnome, { y: () => vh() + 40, duration: PULL, ease: "power2.inOut" }, "pull")
        .to(rope, { y: () => vh() + 320, duration: PULL, ease: "power2.inOut" }, "pull")
        .to(el, { yPercent: -100, borderRadius: "0 0 50% 50% / 0 0 18% 18%", duration: PULL, ease: "power2.inOut" }, "pull")
        .to(box, { autoAlpha: 0, duration: 0.15 });
      whenSettled(() => outro.play());
    };

    // Returns true when it takes over the navigation.
    const leave = (href) => {
      const url = new URL(href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || /^\/(admin|api)(\/|$)/.test(url.pathname)) return false;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
      if (busy.current) return true; // ignore extra clicks while the sheet is moving
      busy.current = true;
      outro?.kill();
      cancelAnimationFrame(waiting);
      gsap.set(box, { autoAlpha: 0 });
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
        <img src={img("/logo/hk-sticker-orange.png")} alt="" width="760" height="620" />
      </div>
      <div ref={climber} className="pt-climber" aria-hidden="true">
        <RopeGnome className="pt-gnome" />
      </div>
    </>
  );
}
