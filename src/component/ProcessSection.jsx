"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import ProcessArt from "./ProcessArt";
import Doodles from "./Doodles";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../styles/process.css";

gsap.registerPlugin(ScrollTrigger);

const THEMES = {
  ink: { bg: "#1A1A1A", fg: "#F5F0E8", accent: "#FF4D00" },
  cream: { bg: "#F5F0E8", fg: "#1A1A1A", accent: "#FF4D00" },
  sand: { bg: "#E8E0D0", fg: "#1A1A1A", accent: "#FF4D00" },
  orange: { bg: "#FF4D00", fg: "#1A1A1A", accent: "#F5F0E8" },
};

const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const smooth = (t) => t * t * (3 - 2 * t);

// Smooth closed path whose TOP edge is a soft, blobby wave. Quadratic curves through midpoints keep it round (never jagged).
const AMP = 17; // wave size in viewBox units (0-100)
function blobPath(t, phase, seed) {
  if (t <= 0.001) return "";
  if (t >= 0.999) return "M0 -30 H100 V130 H0 Z";
  const base = (100 + AMP) + (-AMP - (100 + AMP)) * t; // rises from below the screen to above it
  const pts = [];
  const steps = 14;
  for (let k = 0; k <= steps; k++) {
    const x = (k / steps) * 100;
    const u = x / 100;
    const wave =
      0.58 * Math.sin(Math.PI * 2 * (u * 0.85) + phase + seed) +
      0.30 * Math.sin(Math.PI * 2 * (u * 1.7) + phase * 1.35 + seed * 2) +
      0.12 * Math.sin(Math.PI * 2 * (u * 3.1) + phase * 0.7 + seed * 3);
    pts.push([x, base + wave * AMP * 0.78]);
  }
  let d = `M0 ${pts[0][1].toFixed(2)}`;
  for (let k = 1; k < pts.length - 1; k++) {
    const [x, y] = pts[k], [nx, ny] = pts[k + 1];
    d += ` Q${x.toFixed(2)} ${y.toFixed(2)} ${((x + nx) / 2).toFixed(2)} ${((y + ny) / 2).toFixed(2)}`;
  }
  const last = pts[pts.length - 1];
  d += ` T${last[0]} ${last[1].toFixed(2)} V130 H0 Z`;
  return d;
}

// Reduced-motion preference, safe for SSR (server and first client render assume "no preference").
const reduceQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb) => {
  const mq = window.matchMedia(reduceQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReduce = () => window.matchMedia(reduceQuery).matches;
const getReduceServer = () => false;

export default function ProcessSection({ data: processSection }) {
  const processSteps = processSection.steps || [];
  const N = processSteps.length;
  const themeOf = (i) => THEMES[processSteps[i]?.theme] || THEMES.ink;
  const rootRef = useRef(null);
  const stripRef = useRef(null);
  const pathRefs = useRef([]);
  const gridRef = useRef(null);
  const [active, setActive] = useState(0);
  const reduce = useSyncExternalStore(subscribeReduce, getReduce, getReduceServer);
  const mode = reduce ? "static" : "pinned";

  useEffect(() => {
    if (mode !== "pinned") return;
    const navbar = document.querySelector(".navbar");
    const setNav = (idx) => {
      if (!navbar) return;
      const th = idx == null ? null : processSteps[idx].theme;
      navbar.classList.toggle("navbar-on-dark", th === "ink");
      navbar.classList.toggle("navbar-on-orange", th === "orange");
    };
    let current = -1, last = 0, clock = 0, running = false;

    const render = (progress) => {
      const s = progress * N; // 0..N, stage k lives around [k, k+1)
      let roll = 0;
      let veil = 1;
      let idx = 0; // a stage becomes "active" (text/theme swap) only once its wave has covered the text area
      for (let i = 1; i < N; i++) {
        const t = smooth(clamp((s - (i - 0.28)) / 0.56)); // transition i straddles the boundary at s = i
        roll += t;
        if (t >= 0.45) idx = i;
        if (t > 0.001 && t < 0.999) { // content hides while a wave sweeps over it, then returns on the new colour
          veil = Math.min(veil, window.innerWidth <= 860
            ? (t < 0.15 ? 1 : t < 0.3 ? 1 - (t - 0.15) / 0.15 : t < 0.4 ? 0 : t < 0.55 ? (t - 0.4) / 0.15 : 1) // phones: shorter blank beat
            : (t < 0.1 ? 1 : t < 0.28 ? 1 - (t - 0.1) / 0.18 : t < 0.5 ? 0 : t < 0.72 ? (t - 0.5) / 0.22 : 1));
        }
        const el = pathRefs.current[i - 1];
        if (el) el.setAttribute("d", blobPath(t, s * 2.4 + i * 1.3 + clock * 0.9, i * 0.9));
      }
      if (gridRef.current) gridRef.current.style.opacity = veil;
      if (stripRef.current) gsap.set(stripRef.current, { yPercent: -(roll / N) * 100 });
      if (idx !== current) {
        current = idx;
        setActive(idx);
        setNav(idx);
      }
    };

    const tick = (time) => { clock = time; if (running) render(last); }; // keeps the blob edge gently moving even when scrolling stops
    gsap.ticker.add(tick);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top top",
        end: () => "+=" + Math.round(window.innerHeight * N * 1.35),
        pin: true,
        refreshPriority: 2,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => { last = self.progress; render(last); },
        onToggle: (self) => { running = self.isActive; if (!self.isActive) setNav(null); else setNav(current < 0 ? 0 : current); },
      });
      render(0);
    }, rootRef);

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
      setNav(null);
    };
  }, [mode]);

  const th = themeOf(active);
  const digits = processSteps.map((s) => s.n.slice(1));

  if (mode === "static") {
    return (
      <section className="process process--static" id="process">
        <header className="pw-head pw-head--static">
          <p className="pw-eyebrow">{processSection.eyebrow}</p>
          <h2>{processSection.heading}</h2>
        </header>
        {processSteps.map((st) => {
          const t = THEMES[st.theme] || THEMES.ink;
          return (
            <article key={st.n} className="pw-block" style={{ background: t.bg, color: t.fg, "--accent": t.accent }}>
              <span className="pw-block-n">{st.n}</span>
              <h3>{st.title}</h3>
              {st.art ? <div className="pw-frame pw-frame--art"><ProcessArt name={st.art} /></div> : st.image && <img src={st.image} alt="" loading="lazy" />}
              <p>{st.text}</p>
            </article>
          );
        })}
      </section>
    );
  }

  return (
    <section className="process" id="process" ref={rootRef}>
      <div className="pw-stage" style={{ background: themeOf(0).bg, "--fg": th.fg, "--accent": th.accent }}>
        {/* Each later stage's colour rises over the previous one through a smooth, wavy blob edge. */}
        <svg className="pw-waves" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {processSteps.slice(1).map((st, i) => (
            <path key={st.n} ref={(el) => (pathRefs.current[i] = el)} fill={themeOf(i + 1).bg} d="" />
          ))}
        </svg>
        <Doodles stage items={[{"n":"cup","b":"9%","r":"6%","s":70,"rot":-6},{"n":"smiley","t":"12%","r":"8%","s":52,"rot":8},{"n":"sparkle","b":"22%","l":"46%","s":36}]} />

        <header className="pw-head">
          <p className="pw-eyebrow">{processSection.eyebrow}</p>
          <h2>{processSection.heading}</h2>
        </header>

        <div className="pw-grid" ref={gridRef}>
          <div className="pw-left" aria-hidden="true">
            <div className="pw-num">
              <span>0</span>
              <span className="pw-roll">
                <span className="pw-strip" ref={stripRef}>
                  {digits.map((d) => <span key={d}>{d}</span>)}
                </span>
              </span>
            </div>
            <p className="pw-title pw-accent" key={processSteps[active].title}>
              <em>{processSteps[active].title}</em>
            </p>
            <p className="pw-count">{processSteps[active].n} / {String(N).padStart(2, "0")}</p>
          </div>

          <div className="pw-right">
            <div className="pw-slides">
              {processSteps.map((st, i) => (
                <article key={st.n} className={`pw-slide ${i === active ? "is-active" : ""}`} aria-hidden={i !== active}>
                  <h3 className="pw-sr">{st.n} {st.title}</h3>
                  {st.art ? <div className="pw-frame pw-frame--art"><ProcessArt name={st.art} /></div> : st.image && <div className="pw-frame"><img src={st.image} alt="" loading="lazy" /></div>}
                  <p>{st.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
