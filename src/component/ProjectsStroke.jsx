"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { HoseGnome, HOSE_NOZZLE } from "./Gnomes";
import "../styles/projects-stroke.css";

gsap.registerPlugin(ScrollTrigger);


// Everything on the stage is laid out in design units (a 1440 × 860 screen) and the stage is scaled to the viewport.
// The wave crests over even cards and troughs under odd ones; with A 200 it stays clear of every card's corners.
// The heading lives in the top-right corner (to y ≈ 165), so labels above the line start below it.
const WIDE = {
  W: 1440, H: 860, mid: 470, A: 200, x0: 780, S: 800,
  cardW: 520, cardH: 330, reach: 700,
  evenCard: 388, oddCard: 222, evenLabel: 188, oddLabel: 708,
  stroke: 10, ink: 7, // screen px, the same as the services line
  gnome: { size: 1, top: 450 },
  swing: [103, 280], // how far the line's first curve reaches out of the nozzle, and into the first crest
};
// Upright screens (phones, tablets held upright): the same scene on a 420 × 800 screen, the gnome in the bottom corner.
const TALL = {
  W: 420, H: 800, mid: 425, A: 150, x0: 410, S: 400,
  cardW: 300, cardH: 190, reach: 350,
  evenCard: 387, oddCard: 273, evenLabel: 196, oddLabel: 600,
  stroke: 7, ink: 4.5,
  gnome: { size: 0.62, top: 585 },
  swing: [50, 180],
};
const HOSE = 0.12; // share of the pin spent with the gnome straining at the tap before the paint flows
const smooth = (u) => u * u * (3 - 2 * u);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Projects section: the fire hose gnome strains at his nozzle's tap until it bursts open, then the
// orange stroke weaves sideways over and under the cards while the section is pinned. Each card grows as the
// stroke's tip reaches it.
export default function ProjectsStroke({ data: projectsSection, projects = [], moreCount = 0 }) {
  const wrapRef = useRef(null);
  const pinRef = useRef(null);
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const lineRef = useRef(null);
  const inkRef = useRef(null);
  const cardsRef = useRef([]);
  const labelsRef = useRef([]);
  const headRef = useRef(null);
  const barRef = useRef(null);
  const gnomeRef = useRef(null);
  const hosePose = useRef(0);

  useEffect(() => {
    let st = null;
    const count = projects.length + 1; // + the "All projects" card
    const tick = { current: () => {} };

    const setup = () => {
      st?.kill();
      const VW = window.innerWidth;
      const VH = window.innerHeight;
      const small = VW <= 1024;
      const tall = small && VH > VW;
      const D = tall ? TALL : WIDE;
      const u = D.S / WIDE.S; // the design's lengths along the line, relative to the wide one
      wrapRef.current.classList.toggle("is-tall", tall);
      // never drawn bigger than the 1440px design, so browser zoom-out makes it smaller like the rest of the site
      const k = Math.min(VW / D.W, VH / D.H, tall ? 1.6 : 1);
      const g = D.gnome.size;
      const gx = -HOSE_NOZZLE.edge * g; // the hose's end sits flush with the screen's left edge
      const N = { x: gx + HOSE_NOZZLE.x * g, y: D.gnome.top + HOSE_NOZZLE.y * g }; // the nozzle's tip on the stage
      Object.assign(gnomeRef.current.style, { left: `${gx}px`, top: `${D.gnome.top}px`, width: `${HOSE_NOZZLE.w * g}px`, height: `${HOSE_NOZZLE.h * g}px` });
      const offY = (VH - D.H * k) / 2;
      const vw = VW / k; // the viewport's width in design units
      const L = D.x0 + (count - 1) * D.S;
      const W = L + (tall ? vw / 2 : Math.max(620, vw * 0.43));

      // From the nozzle, swing up onto the first crest, then weave. The orange stroke plus its ink shadow form one
      // band; centre that band (not the orange alone) in the nozzle's mouth so neither pokes out of it.
      const half = D.ink / k / 2;
      const s = { x: N.x - half, y: N.y - half };
      let d = `M${s.x.toFixed(1)} ${s.y.toFixed(1)} C${s.x + D.swing[0]} ${s.y - 14 * u} ${D.x0 - D.swing[1]} ${D.mid - D.A} ${D.x0} ${D.mid - D.A}`;
      // Weave until just before the last ("All projects") card, then turn and run into the edge it faces, ending
      // tucked under the card so the paint reads as flowing into it.
      const wave = (x) => D.mid - D.A * Math.cos((Math.PI * (x - D.x0)) / D.S);
      const xa = L - 340 * u;
      for (let x = D.x0 + 8; x <= xa; x += 8) d += ` L${x} ${wave(x).toFixed(1)}`;
      const lastBelow = (count - 1) % 2 === 0; // even cards sit below the line, so it enters from the top
      const edge = lastBelow ? D.evenCard : D.oddCard + D.cardH;
      const dir = lastBelow ? -1 : 1; // which side of the edge the line comes from
      const ya = wave(xa);
      const slope = ((D.A * Math.PI) / D.S) * Math.sin((Math.PI * (xa - D.x0)) / D.S);
      d += ` C${xa + 110 * u} ${(ya + 110 * u * slope).toFixed(1)} ${L} ${edge + dir * 150 * u} ${L} ${edge - dir * 24}`;

      const stage = stageRef.current;
      const svg = svgRef.current;
      stage.style.width = `${W}px`;
      svg.setAttribute("width", W);
      svg.setAttribute("height", D.H);
      svg.setAttribute("viewBox", `0 0 ${W} ${D.H}`);
      const line = lineRef.current;
      const ink = inkRef.current;
      // the stage is scaled by k, so divide to keep the stroke the same on-screen thickness as the services line
      [line, ink].forEach((p) => { p.setAttribute("d", d); p.setAttribute("stroke-width", (D.stroke / k).toFixed(2)); });
      ink.setAttribute("transform", `translate(${(D.ink / k).toFixed(2)} ${(D.ink / k).toFixed(2)})`);
      // never under the fixed navbar (~80px tall, not scaled); still ends above the labels that pass beneath it
      gsap.set(headRef.current, { top: Math.max(offY + 92 * k, small ? 88 : 96), right: tall ? 20 : 96 * k + Math.max(0, (VW - 1440) / 2), scale: k, transformOrigin: "100% 0" });
      const total = line.getTotalLength();
      [line, ink].forEach((p) => { p.style.strokeDasharray = `${total} ${total}`; });

      const cards = cardsRef.current.filter(Boolean).map((el, i) => {
        const cx = D.x0 + i * D.S;
        const below = i % 2 === 0; // the line runs high over even cards (label above) and low under odd ones (label below)
        el.style.left = `${cx - D.cardW / 2}px`;
        el.style.top = `${below ? D.evenCard : D.oddCard}px`;
        el.style.transformOrigin = below ? "50% 0%" : "50% 100%";
        const label = labelsRef.current[i];
        label.style.left = `${cx - D.cardW / 2}px`;
        label.style.top = `${below ? D.evenLabel : D.oddLabel}px`;
        return { el, label, cx, project: i < projects.length };
      });

      const update = () => {
        const p = st ? st.progress : 0;
        hosePose.current = clamp01(p / HOSE);
        const r = clamp01((p - HOSE * 0.83) / (1 - HOSE * 0.83)); // the tap gives just before he's fully lost control
        const len = r * total;
        line.style.strokeDashoffset = total - len;
        ink.style.strokeDashoffset = total - len;
        line.style.visibility = ink.style.visibility = r > 0 ? "visible" : "hidden";
        const tip = r > 0 ? line.getPointAtLength(len).x : N.x;
        const tx = Math.min(Math.max(tip - vw / 2, 0), Math.max(W - vw, 0));
        gsap.set(stage, { x: -tx * k, y: offY, scale: k, transformOrigin: "0 0" });
        cards.forEach((c) => {
          const dist = Math.abs(c.cx - tip);
          const t = smooth(clamp01(1 - dist / D.reach));
          gsap.set(c.el, { scale: 0.6 + 0.4 * t, opacity: 0.35 + 0.65 * t });
          gsap.set(c.label, { opacity: 0.35 + 0.65 * t });
          c.el.classList.toggle("is-active", t > 0.85);
        });
        gsap.set(barRef.current, { scaleX: p });
      };

      st = ScrollTrigger.create({
        trigger: pinRef.current,
        start: "top top",
        end: `+=${Math.round((total * k) / (1 - HOSE) * 1.05)}`,
        pin: true,
        refreshPriority: 3, // pins refresh in page order (hero > about > projects > process) so spacers stack correctly
        onUpdate: update,
      });
      tick.current = update;
      ScrollTrigger.refresh();
    };

    setup();
    const onRefresh = () => tick.current();
    ScrollTrigger.addEventListener("refresh", onRefresh);
    let raf = 0, t = 0, lastW = window.innerWidth, lastH = window.innerHeight;
    const onResize = () => {
      // a phone's URL bar only changes the height, mid-scroll: rebuilding the pin then would make the page jump
      if (lastW <= 1024 && window.innerWidth === lastW) return;
      clearTimeout(t);
      t = setTimeout(() => {
        if (window.innerWidth === lastW && window.innerHeight === lastH) return;
        lastW = window.innerWidth; lastH = window.innerHeight;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(setup);
      }, 150);
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
      cancelAnimationFrame(raf);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      st?.kill();
    };
  }, []);

  const num = (i) => String(i + 1).padStart(2, "0");

  return (
    <div id="portfolio" className="ps-wrap" ref={wrapRef}>
      <div className="ps-pin" ref={pinRef}>
        <div className="ps-stage" ref={stageRef}>
          <svg className="ps-svg" ref={svgRef} aria-hidden="true">
            <path ref={inkRef} className="ps-ink" />
            <path ref={lineRef} className="ps-line" />
          </svg>

          <div className="ps-gnome" ref={gnomeRef}><HoseGnome poseRef={hosePose} style={{ display: "block", width: "100%", height: "100%" }} /></div>

          {projects.map((p, i) => (
            <div key={`l-${p.slug}`} className="ps-label" ref={(el) => (labelsRef.current[i] = el)}>
              <div className="ps-label-row"><span className="ps-num">{num(i)}</span><h3 className="ps-title">{p.title}</h3></div>
              <span className="ps-meta">{p.category} · {p.year}</span>
            </div>
          ))}
          <div className="ps-label" ref={(el) => (labelsRef.current[projects.length] = el)}>
            <div className="ps-label-row"><span className="ps-num">→</span><h3 className="ps-title">See everything</h3></div>
            <span className="ps-meta">{moreCount > 0 ? `+${moreCount} more on the projects page` : "Every project, in one place"}</span>
          </div>

          {projects.map((p, i) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="ps-card" aria-label={`${p.title}, ${p.category}`} ref={(el) => (cardsRef.current[i] = el)}>
              <img src={p.image} alt="" loading="lazy" />
            </Link>
          ))}
          <Link href="/projects" className="ps-card ps-end" ref={(el) => (cardsRef.current[projects.length] = el)}>
            {projectsSection.linkLabel} →
          </Link>
        </div>

        <div className="ps-head" ref={headRef}>
          <span className="ps-eyebrow">{projectsSection.eyebrow}</span>
          <h2 className="ps-heading">{projectsSection.heading}<span>.</span></h2>
        </div>
        <div className="ps-progress"><div ref={barRef} /></div>
      </div>
    </div>
  );
}
