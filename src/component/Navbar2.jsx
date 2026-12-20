"use client";
import { useState, useRef, useLayoutEffect, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../styles/navbar2.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSiteContent } from "./SiteContent";
import { whatsappLink } from "../lib/cms/links";
import { PeekGnome } from "./Gnomes";
import { img } from "../lib/img";

gsap.registerPlugin(ScrollTrigger);

const SplitLink = ({ href, children, onClick, addRef }) => {
  const linkRef = useRef(null);

  const handleMove = (e) => {
    const chars = linkRef.current.querySelectorAll(".char-wrap");
    
    chars.forEach((wrap) => {
      const rect = wrap.getBoundingClientRect();
      const charCenterX = rect.left + rect.width / 2;
      const charCenterY = rect.top + rect.height / 2;

      const dist = Math.sqrt(
        (e.clientX - charCenterX) ** 2 + 
        (e.clientY - charCenterY) ** 2
      );

      const radius = 120;
      const maxSplit = 55;

      const strength = Math.max(0, 1 - dist / radius);
      const splitY = strength * maxSplit;
      const fade = 1 - strength * 0.75;

      const top = wrap.querySelector(".char-top");
      const bot = wrap.querySelector(".char-bot");

      gsap.to(top, { y: `-${splitY}%`, opacity: fade, duration: 0.25, ease: "power2.out", overwrite: true });
      gsap.to(bot, { y: `${splitY}%`, opacity: fade, duration: 0.25, ease: "power2.out", overwrite: true });
    });
  };

  const handleLeave = () => {
    const tops = linkRef.current.querySelectorAll(".char-top");
    const bots = linkRef.current.querySelectorAll(".char-bot");
    gsap.to([...tops, ...bots], {
      y: "0%",
      opacity: 1,
      stagger: 0.02,
      duration: 0.5,
      ease: "power3.out",
      overwrite: true,
    });
  };

  return (
    <Link ref={(el) => {
        linkRef.current = el;
        if (addRef) addRef(el);
      }}
      href={href}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {[...children].map((char, i) => (
        <span key={i} className="char-wrap">
          <span className="char-ghost">{char}</span>
          <span className="char-top">{char}</span>
          <span className="char-bot">{char}</span>
        </span>
      ))}
    </Link>
  );
};


// Remembered across page changes: each page mounts its own navbar, so a new one starts in the old bar state
// and then eases to its real state, instead of the bar snapping off.
let lastScrolled = false;
// Set when a menu link is clicked: the menu stays open while the page changes, and the next page's navbar
// starts with it open and plays the closing wipe, so the orange fill is never cut off mid-way.
let reopenMenu = false;

const Navbar = () => {
  const { site, hasCaseStudies } = useSiteContent();
  const menuItems = site.nav.filter((n) => n.requires !== "caseStudies" || hasCaseStudies);
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(() => reopenMenu);
  const [startedOpen] = useState(isOpen);
  const [scrolled, setScrolled] = useState(() => lastScrolled);

  // Once scrolled a little, the bar gets its floating background so content doesn't run under the logo.
  useEffect(() => {
    const onScroll = () => { lastScrolled = window.scrollY > 24; setScrolled(lastScrolled); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const menuWrapperRef = useRef(null);
  const circleRef = useRef(null);
  const linksRef = useRef([]);
  const menuRef = useRef(null);
  const hamburgerRef = useRef(null);
  const tl = useRef(null);

  const toggleMenu = () => setIsOpen((prev) => !prev);

  // A menu link was clicked. Same page (or just an anchor): close as usual. Another page: keep the menu open
  // across the route change; it closes shortly after the new page has mounted (effect below).
  const onNavClick = (href) => {
    const target = href.split("#")[0] || "/";
    if (target === pathname) { setIsOpen(false); return; }
    reopenMenu = true;
  };

  // After arriving on a new page, let it render under the orange fill, then wipe the menu away.
  useEffect(() => {
    reopenMenu = false;
    if (!isOpen) return;
    const t = setTimeout(() => setIsOpen(false), 380);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const addToRefs = (el) => {
    if (el && !linksRef.current.includes(el)) {
      linksRef.current.push(el);
    }
  };

  // Adaptive contrast: sample the first opaque background under the logo and switch the sticker
  // (light/dark/orange variant) so it doesn't blend into the section.
  useEffect(() => {
    const navbar = document.querySelector(".navbar");
    const logo = navbar?.querySelector(".logo");
    if (!navbar || !logo) return;
    let last = 0, logoTone = "";
    const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    // returns "light" | "dark" | "orange" for the background under the centre of an element
    const kindUnder = (target) => {
      const r = target.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      for (const el of document.elementsFromPoint(cx, cy)) {
        if (navbar.contains(el)) continue;
        let css = getComputedStyle(el).backgroundColor;
        // Process stage: the colour wipes are SVG paths painted over the stage, so ask which one is under the point.
        const waves = el.classList.contains("pw-stage") && el.querySelector(".pw-waves");
        if (waves) {
          const sr = waves.getBoundingClientRect(), pt = new DOMPoint(((cx - sr.left) / sr.width) * 100, ((cy - sr.top) / sr.height) * 100);
          const paths = waves.querySelectorAll("path");
          for (let i = paths.length - 1; i >= 0; i--) {
            if (paths[i].getAttribute("d") && paths[i].isPointInFill(pt)) { css = getComputedStyle(paths[i]).fill; break; }
          }
        }
        const m = css.match(/[0-9.]+/g);
        if (!m) continue;
        const a = m.length > 3 ? parseFloat(m[3]) : 1;
        if (a < 0.6) continue;
        const [R, G, B] = m.slice(0, 3).map(Number);
        if (R > 200 && G < 130 && B < 80) return "orange";
        return lum([R, G, B]) > 0.18 ? "light" : "dark";
      }
      return "light";
    };
    // Looking under the logo makes the browser lay the page out, so only look when something can have moved:
    // while scrolling (at most ~8 times a second), just after it stops (scrubbed animations ease on for about a
    // second), on resize, while the menu opens or closes, and a few times after the page appears.
    let raf = 0;
    const timers = new Set();
    const check = () => {
      raf = 0;
      last = performance.now();
      const lk = kindUnder(logo);
      if (lk !== logoTone) { logoTone = lk; navbar.dataset.logo = lk; }
    };
    const soon = () => { if (!raf) raf = requestAnimationFrame(check); };
    const later = (...delays) => delays.forEach((ms) => { const t = setTimeout(() => { timers.delete(t); soon(); }, ms); timers.add(t); });
    let settle = [];
    const onScroll = () => {
      if (performance.now() - last > 120) soon();
      settle.forEach(clearTimeout);
      settle = [150, 500, 1100].map((ms) => setTimeout(soon, ms));
    };
    const onBurst = () => later(0, 250, 500, 750, 1000, 1300);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("navbar:recheck", onBurst);
    later(0, 600, 1500, 3000);
    return () => {
      cancelAnimationFrame(raf);
      settle.forEach(clearTimeout); timers.forEach(clearTimeout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("navbar:recheck", onBurst);
    };
  }, []);

  // Watches actual page sections tagged data-navbar-theme="dark" and
  // toggles a class ON the navbar when one is scrolled under it.
  // Runs once here, not per-link.
  useEffect(() => {
    const darkSections = gsap.utils.toArray("[data-navbar-theme='dark']");
    const navbar = document.querySelector(".navbar");

    const triggers = darkSections.map((section) =>
      ScrollTrigger.create({
        trigger: section,
        start: "top 80px",   // navbar height
        end: "bottom 80px",
        onEnter: () => navbar.classList.add("navbar-on-dark"),
        onLeave: () => navbar.classList.remove("navbar-on-dark"),
        onEnterBack: () => navbar.classList.add("navbar-on-dark"),
        onLeaveBack: () => navbar.classList.remove("navbar-on-dark"),
      })
    );

    return () => triggers.forEach((t) => t.kill());
  }, []);

  useLayoutEffect(() => {
    const circle = circleRef.current;
    const menu = menuRef.current;
    const hamburger = hamburgerRef.current;

    const hRect = hamburger.getBoundingClientRect();
    const hCenterX = hRect.left + hRect.width / 2;
    const hCenterY = hRect.top + hRect.height / 2;

    const farthestX = Math.max(hCenterX, window.innerWidth - hCenterX);
    const farthestY = Math.max(hCenterY, window.innerHeight - hCenterY);
    const size = Math.sqrt(farthestX ** 2 + farthestY ** 2) * 2;

    gsap.set(circle, {
      width: size,
      height: size,
      x: hCenterX - size / 2,
      y: hCenterY - size / 2,
      scale: 0,
      transformOrigin: "center center",
    });

    gsap.set(menu, { autoAlpha: 0 });
    gsap.set(linksRef.current, { y: 40, opacity: 0 });

    tl.current = gsap.timeline({ paused: true });

    tl.current
      .to(circle, {
        scale: 1,
        duration: 0.9,
        ease: "power4.inOut",
      })
      .to(menu, { autoAlpha: 1, duration: 0.2 }, "-=0.4")
      .fromTo(
        linksRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          duration: 0.55,
          ease: "power3.out",
        },
        "-=0.2"
      );
  }, []);

  useLayoutEffect(() => {
    if (!tl.current) return;
    const wrapper = menuWrapperRef.current;
    window.dispatchEvent(new Event("navbar:recheck"));

    if (isOpen && startedOpen && !tl.current.jumped) {
      // arrived with the menu already open (page change): jump to the fully open state, no re-animation
      tl.current.jumped = true; // flag lives on the timeline, so a rebuilt timeline (dev StrictMode) jumps again
      wrapper.style.pointerEvents = "all";
      tl.current.progress(1);
      document.body.classList.add("menu-open");
      return;
    }
    if (isOpen) {
      wrapper.style.pointerEvents = "all";
      tl.current.play();
    } else {
      tl.current.reverse();
      tl.current.eventCallback("onReverseComplete", () => {
        wrapper.style.pointerEvents = "none";
      });
    }

    if (isOpen) {
      document.body.classList.add("menu-open");
    } else {
      document.body.classList.remove("menu-open");
    }
  }, [isOpen, startedOpen]);

  return (
    <>
      <header className={`navbar navbar-solid${scrolled && !isOpen ? " is-scrolled" : ""}`}>
        <h2 className="logo">
          <Link href="/" aria-label={`${site.name}, home`}>
            {/* three sticker variants stacked; the one matching the background underneath fades in */}
            <img className="logo-img logo-img--light" src={img("/logo/hk-sticker-light.png")} alt="" width="760" height="620" />
            <img className="logo-img logo-img--dark" src={img("/logo/hk-sticker-dark.png")} alt="" width="760" height="620" />
            <img className="logo-img logo-img--orange" src={img("/logo/hk-sticker-orange.png")} alt="" width="760" height="620" />
          </Link>
        </h2>
        <PeekGnome />
        <div className="nav-actions">
          <a  href={whatsappLink(site, "")}
            className={`btn primary ${isOpen ? "menu-open" : ""}`}
          >
            {site.hireLabel || "Hire Me"}
          </a>
          <button
            type="button"
            ref={hamburgerRef}
            className={`hamburger ${isOpen ? "active" : ""}`}
            onClick={toggleMenu}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      <div ref={menuWrapperRef} className="menu-wrapper">
        <div ref={circleRef} className="circle-bg"></div>
        <div ref={menuRef} className="fullscreen-menu">
          <nav>
            {menuItems.map((n) => (
              <SplitLink key={n.href} href={n.href} onClick={() => onNavClick(n.href)} addRef={addToRefs}>{n.label}</SplitLink>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
};

export default Navbar;