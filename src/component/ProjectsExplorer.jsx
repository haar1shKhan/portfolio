"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Doodles from "./Doodles";
import { useRouter } from "next/navigation";
import { go } from "../lib/page-go";
import gsap from "gsap";
import "../styles/projects-page.css";

// Switched off for now; the code is kept so they can be brought back.
const SHOW_STRIP = false; // bottom thumbnail strip
const SHOW_CAPTION = false; // bottom title + prev/next bar

// Composition (px at a 760px-tall stage). Project 1 is the centre of the canvas; the rest ring around it.
// cx/cy = offset of the card's CENTRE from project 1's centre; w = width. Height always follows the image's own
// aspect ratio, so nothing is cropped. More than 7 projects continue outward in wider rings.
// Background doodles drift at a different speed than the cards, which gives the canvas some depth.
const BG_DOODLES = [
  { n: "sparkle", t: "8%", l: "6%", s: 54 }, { n: "cloud", t: "12%", l: "40%", s: 96 }, { n: "planet", t: "6%", l: "72%", s: 86, rot: -10 },
  { n: "squiggle", t: "34%", l: "22%", s: 110, rot: 6 }, { n: "heart", t: "30%", l: "60%", s: 48, rot: 10 }, { n: "smiley", t: "26%", l: "90%", s: 64, rot: 8 },
  { n: "flower", t: "58%", l: "8%", s: 72 }, { n: "cup", t: "62%", l: "46%", s: 84, rot: -6 }, { n: "bolt", t: "56%", l: "78%", s: 52, rot: 12 },
  { n: "cursor", t: "86%", l: "26%", s: 64, rot: -8 }, { n: "spiral", t: "84%", l: "58%", s: 70, rot: 20 }, { n: "sparkle", t: "88%", l: "88%", s: 44 },
];

const LAYOUT = [
  { cx: 0, cy: 0, w: 560 },
  { cx: 560, cy: 200, w: 380 },
  { cx: -580, cy: -150, w: 440 },
  { cx: 540, cy: -250, w: 420 },
  { cx: -520, cy: 230, w: 460 },
  { cx: 0, cy: 430, w: 440 },
  { cx: 0, cy: -440, w: 400 },
];
// Each card sits at its own "depth": far cards are small and soft, near ones large. Dragging a card toward the
// middle of the screen scales it up as if it were moving closer in 3D space.
const DEPTH = [0.9, 0.7, 0.84, 0.66, 0.78, 0.74, 0.68];
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

export default function ProjectsExplorer({ projects }) {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const [desktop, setDesktop] = useState(null); // null until measured (avoids a layout flash)
  const stageRef = useRef(null);
  const worldRef = useRef(null);
  const bgRef = useRef(null);
  const stripRef = useRef(null);
  const cardRefs = useRef([]);
  const pos = useRef({ x: 0, y: 0 });
  const geo = useRef({ cards: [], worldW: 0, worldH: 0, stageW: 0, stageH: 0 });
  const drag = useRef(null);
  const reduce = useRef(false);
  const n = projects.length;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 0px)") // every device gets the draggable canvas (touch drags it with a finger);
    const set = () => setDesktop(mq.matches);
    set();
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // Scale/opacity/stacking for every card from its distance to the centre of the visible stage.
  const applyDepth = useCallback(() => {
    const g = geo.current;
    if (!g.cards.length) return;
    const cx = g.stageW / 2, cy = g.stageH / 2;
    const reach = Math.max(g.stageW, g.stageH) * 0.6;
    g.cards.forEach((c, i) => {
      const el = cardRefs.current[i];
      if (!el) return;
      const dx = c.x + c.w / 2 + pos.current.x - cx;
      const dy = c.y + c.h / 2 + pos.current.y - cy;
      const t0 = clamp(1 - Math.hypot(dx, dy) / reach, 0, 1);
      const t = t0 * t0 * (3 - 2 * t0); // smoothstep
      const base = DEPTH[i % DEPTH.length];
      const scale = base * (0.8 + 0.55 * t);
      gsap.set(el, { scale, opacity: 0.5 + 0.5 * Math.max(t, base - 0.2), zIndex: Math.round(scale * 100) });
    });
  }, []);

  // Build geometry for the desktop canvas. Card height = width / image aspect ratio (never cropped).
  const measure = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const stageW = stage.clientWidth, stageH = stage.clientHeight;
    const s = clamp(Math.min(stageH / 760, stageW / 1500), 0.55, 1.2);
    const padX = stageW / 2, padY = stageH / 2;
    const raw = projects.map((p, i) => {
      const b = LAYOUT[i % LAYOUT.length];
      const ring = 1 + 0.9 * Math.floor(i / LAYOUT.length); // outer rings sit further from the centre
      const ratio = p.imageWidth && p.imageHeight ? p.imageWidth / p.imageHeight : 16 / 9;
      const w = b.w * s, h = w / ratio;
      return { cx: b.cx * ring * s, cy: b.cy * ring * s, w, h };
    });
    const minX = Math.min(...raw.map((c) => c.cx - c.w / 2));
    const minY = Math.min(...raw.map((c) => c.cy - c.h / 2));
    const cards = raw.map((c) => ({ x: c.cx - c.w / 2 - minX + padX, y: c.cy - c.h / 2 - minY + padY, w: c.w, h: c.h }));
    const maxX = Math.max(...cards.map((c) => c.x + c.w));
    const maxY = Math.max(...cards.map((c) => c.y + c.h));
    geo.current = { cards, worldW: maxX + padX, worldH: Math.max(maxY + padY, stageH), stageW, stageH };
    cards.forEach((c, i) => {
      const el = cardRefs.current[i];
      if (el) gsap.set(el, { left: c.x, top: c.y, width: c.w, height: c.h });
    });
    gsap.set(worldRef.current, { width: geo.current.worldW, height: geo.current.worldH });
    if (bgRef.current) gsap.set(bgRef.current, { width: geo.current.worldW, height: geo.current.worldH });
    applyDepth();
  }, [projects, applyDepth]);

  const clampPos = (x, y) => {
    const g = geo.current;
    return { x: clamp(x, Math.min(0, g.stageW - g.worldW), 0), y: clamp(y, Math.min(0, g.stageH - g.worldH), 0) };
  };

  const focusCard = useCallback((i, instant) => {
    const g = geo.current, c = g.cards[i];
    if (!c || !worldRef.current) return;
    const target = clampPos(g.stageW / 2 - (c.x + c.w / 2), g.stageH / 2 - (c.y + c.h / 2));
    gsap.to(pos.current, {
      x: target.x, y: target.y,
      duration: instant || reduce.current ? 0 : 0.9, ease: "power3.inOut", overwrite: true,
      onUpdate: () => { gsap.set(worldRef.current, { x: pos.current.x, y: pos.current.y }); applyDepth(); },
    });
    if (instant || reduce.current) applyDepth();
  }, [applyDepth]);

  const select = useCallback((i) => {
    const next = ((i % n) + n) % n;
    setActive(next);
    if (desktop) focusCard(next);
  }, [n, desktop, focusCard]);

  useEffect(() => {
    if (!desktop) return;
    measure();
    focusCard(active, true);
    const onResize = () => { measure(); focusCard(active, true); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desktop, measure]);

  // Keyboard: arrows move selection.
  useEffect(() => {
    const onKey = (e) => {
      if (/input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") { e.preventDefault(); select(active + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); select(active - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, select]);

  // Keep the active thumbnail in view inside the strip (horizontal only; never scrolls the page).
  useEffect(() => {
    const strip = stripRef.current, el = strip?.children[active];
    if (!el) return;
    strip.scrollTo({ left: el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2, behavior: reduce.current ? "auto" : "smooth" });
  }, [active, desktop]);

  // ---- Desktop: the whole canvas is the draggable surface. Cards never move on their own. ----
  const onDown = (e) => {
    if (e.button !== 0) return;
    const cardEl = e.target.closest("[data-card]");
    gsap.killTweensOf(pos.current);
    drag.current = {
      x: e.clientX, y: e.clientY, px: pos.current.x, py: pos.current.y,
      idx: cardEl ? Number(cardEl.dataset.card) : -1, moved: false,
    };
    stageRef.current.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    if (!d.moved) { d.moved = true; stageRef.current.classList.add("is-dragging"); }
    const p = clampPos(d.px + dx, d.py + dy);
    pos.current.x = p.x; pos.current.y = p.y;
    gsap.set(worldRef.current, { x: p.x, y: p.y });
    applyDepth();
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    stageRef.current.classList.remove("is-dragging");
    if (!d || d.moved || d.idx < 0) return; // a drag never selects or opens anything
    if (d.idx === active) go(router, `/projects/${projects[d.idx].slug}`);
    else select(d.idx);
  };

  // ---- Mobile / touch: native scroll-snap carousel, active tracked from scroll position ----
  const trackRef = useRef(null);
  const onTrackScroll = () => {
    const t = trackRef.current;
    if (!t) return;
    const i = Math.round(t.scrollLeft / t.clientWidth);
    if (i !== active) setActive(clamp(i, 0, n - 1));
  };
  useEffect(() => {
    if (desktop !== false || !trackRef.current) return;
    const t = trackRef.current;
    t.scrollTo({ left: active * t.clientWidth, behavior: reduce.current ? "auto" : "smooth" });
  }, [active, desktop]);

  // Mouse-drag on the bottom strip (touch uses native scroll).
  const stripDrag = useRef(null);
  const onStripDown = (e) => {
    if (e.pointerType !== "mouse") return;
    stripDrag.current = { x: e.clientX, left: stripRef.current.scrollLeft, moved: false };
  };
  const onStripMove = (e) => {
    const d = stripDrag.current;
    if (!d) return;
    if (Math.abs(e.clientX - d.x) > 4) d.moved = true;
    if (d.moved) stripRef.current.scrollLeft = d.left - (e.clientX - d.x);
  };
  const onStripUp = () => setTimeout(() => (stripDrag.current = null), 0);

  // Parallax background: dot grid at 0.5x and the doodle layer at 0.6x of the canvas position.
  useEffect(() => {
    if (!desktop) return;
    const tick = () => {
      const w = worldRef.current, bg = bgRef.current, st = stageRef.current;
      if (!w || !bg || !st) return;
      const x = gsap.getProperty(w, "x"), y = gsap.getProperty(w, "y");
      gsap.set(bg, { x: x * 0.6, y: y * 0.6 });
      st.style.setProperty("--bgx", x * 0.5 + "px");
      st.style.setProperty("--bgy", y * 0.5 + "px");
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [desktop]);

  const current = projects[active];

  return (
    <section className="px" aria-label="Projects">
      {desktop ? (
        <div className="px-stage" data-cursor="drag" ref={stageRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <div className="px-bg" ref={bgRef} aria-hidden="true">
            <Doodles items={BG_DOODLES} />
          </div>
          <div className="px-world" ref={worldRef}>
            {projects.map((p, i) => (
              <div
                key={p.slug}
                data-card={i}
                data-cursor={i === active ? "view" : "focus"}
                ref={(el) => (cardRefs.current[i] = el)}
                className={`px-card ${i === active ? "is-active" : ""}`}
                role="button"
                tabIndex={0}
                aria-label={`${p.title}${i === active ? " (selected) — press Enter to open" : ""}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter") i === active ? go(router, `/projects/${p.slug}`) : select(i);
                }}
              >
                <img src={p.image} alt="" draggable={false} />
                <span className="px-label">
                  <span>{String(i + 1).padStart(2, "0")}</span> {p.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : desktop === false ? (
        <div className="px-track" ref={trackRef} onScroll={onTrackScroll}>
          {projects.map((p, i) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="px-slide" aria-label={p.title}>
              <img src={p.image} alt="" loading={i < 2 ? "eager" : "lazy"} />
              <span className="px-label"><span>{String(i + 1).padStart(2, "0")}</span> {p.title}</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="px-stage" />
      )}

      {SHOW_CAPTION && (
        <>
          <div className="px-caption">
            <div>
              <p className="px-meta">
                {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {current.category}
              </p>
              <h1 className="px-title" key={current.slug}>{current.title}</h1>
            </div>
            <Link href={`/projects/${current.slug}`} className="px-open">View project →</Link>
          </div>
          <div className="px-controls px-bar">
            <button onClick={() => select(active - 1)} aria-label="Previous project">←</button>
            <button onClick={() => select(active + 1)} aria-label="Next project">→</button>
            <span className="px-hint">{desktop ? "Drag the canvas · click a card to focus · ← → keys" : "Swipe to browse"}</span>
          </div>
        </>
      )}

      {SHOW_STRIP && (
        <div className="px-bar">
          <div
            className="px-strip" ref={stripRef} role="tablist" aria-label="Project navigation"
            onPointerDown={onStripDown} onPointerMove={onStripMove} onPointerUp={onStripUp} onPointerLeave={onStripUp}
          >
            {projects.map((p, i) => (
              <button
                key={p.slug} role="tab" aria-selected={i === active}
                className={`px-thumb ${i === active ? "is-active" : ""}`}
                onClick={() => { if (!stripDrag.current?.moved) select(i); }}
              >
                <img src={p.image} alt="" draggable={false} />
                <span className="px-thumb-idx">{String(i + 1).padStart(2, "0")}</span>
                <span className="px-thumb-name">{p.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
