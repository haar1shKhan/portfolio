"use client";
import { useEffect, useRef, useState } from "react";
import Doodles from "./Doodles";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { BucketGnome, BUCKET_MOUTH, HoseStub } from "./Gnomes";
import { splitAccent } from "../lib/cms/accent";
import { img } from "../lib/img";
import "../styles/service2.css";



// Points along an SVG path (M, L and C commands), about `step` units apart, worked out from the curve maths.
// Chrome's getPointAtLength re-measures the path from the start on every call, so sampling a long path with it
// costs seconds of frozen main thread on load; this takes well under a millisecond. Returns null for any other
// command, and the caller falls back to the browser.
function samplePath(d, step) {
  const tok = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) || [];
  const pts = [];
  let i = 0, cmd = "", x = 0, y = 0;
  const num = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[a-z]/i.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (/m/i.test(cmd)) { x = ox + num(); y = oy + num(); pts.push({ x, y }); cmd = rel ? "l" : "L"; }
    else if (/l/i.test(cmd)) {
      const nx = ox + num(), ny = oy + num();
      const n = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / step));
      for (let k = 1; k <= n; k++) pts.push({ x: x + ((nx - x) * k) / n, y: y + ((ny - y) * k) / n });
      x = nx; y = ny;
    } else if (/c/i.test(cmd)) {
      const x1 = ox + num(), y1 = oy + num(), x2 = ox + num(), y2 = oy + num(), x3 = ox + num(), y3 = oy + num();
      const net = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
      const len = (net + Math.hypot(x3 - x, y3 - y)) / 2; // close estimate of the curve's length
      const n = Math.max(1, Math.ceil(len / step));
      for (let k = 1; k <= n; k++) {
        const t = k / n, u = 1 - t;
        pts.push({
          x: u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
          y: u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
        });
      }
      x = x3; y = y3;
    } else return null;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null; // malformed path
  }
  return pts.length > 1 ? pts : null;
}

const Service2 = ({ data: servicesSection, services = [] }) => {
  const h = splitAccent(servicesSection.heading);

const cardsRef = useRef([]);
  const lineRef = useRef(null);
  const [svgContent, setSvgContent] = useState(null);


  // Animate service cards
  useEffect(() => {
    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card,index) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 80 },
          {
            opacity: 1,
            y: 0,
            rotate: `${index%2==0?5:-5}`,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top center", // start when top of card hits middle of viewport
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, cardsRef);

    return () => ctx.revert();
  }, []);

  // Load SVG from public folder
  useEffect(() => {
    fetch("/line5.svg")
      .then((res) => res.text())
      .then((data) => setSvgContent(data));
  }, []);

  // The bucket gnome replaces the full stop, and the paint he spills runs into a fire-hose stub at the left edge
  // (which carries it on to the hose gnome in Projects). Desktop draws line5.svg; smaller screens weave their own
  // line around the cards. null until the screen size is known.
  const [isDesktop, setIsDesktop] = useState(null);
  const ready = isDesktop !== null;
  const [fed, setFed] = useState(false); // the line has reached the hose: a blob of paint goes down it
  const stubRef = useRef(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1025px)");
    const on = () => setIsDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // The services line: line it up with the heading's full stop, on desktop reshape its end into the hose stub,
  // then draw it on scroll. Re-run on resize and font load, since all of it depends on layout.
  useEffect(() => {
    if (!svgContent || !lineRef.current || !ready) return;
    const box = lineRef.current;
    const svg = box.querySelector("svg");
    const line = box.querySelector("line") || box.querySelector("path:not(.svc-outline)");
    if (!svg || !line) return;
    if (!box.dataset.d) box.dataset.d = line.getAttribute("d") || "";
    const thick = isDesktop ? 10 : 7, ink = isDesktop ? 7 : 4.5;

    // brand look: a thicker orange stroke over an ink outline offset to one side, like the sticker buttons
    box.querySelectorAll(".svc-outline").forEach((n) => n.remove());
    const outline = line.cloneNode();
    outline.setAttribute("class", "svc-outline");
    outline.setAttribute("stroke", "#1A1A1A");
    outline.setAttribute("stroke-width", thick);
    outline.setAttribute("transform", `translate(${ink} ${ink})`);
    line.setAttribute("stroke", "#FF4D00");
    line.setAttribute("stroke-width", thick);
    line.parentNode.insertBefore(outline, line);

    let tween = null;
    // where the hose's mouth sits, measured from the top of #services. Kept relative to the section, not
    // as a page position: pinned sections above change height when the window does (zooming too), which moves
    // the section, and ScrollTrigger re-measures an element-relative end on every refresh.
    let hoseRel = null;
    // The original line's points are in the SVG's own units, so they don't change with layout: sample once.
    let samples = null;
    const sampled = () => {
      if (samples) return samples;
      samples = samplePath(box.dataset.d, 2.5);
      if (!samples) {
        samples = [];
        const L = line.getTotalLength();
        for (let l = 0; l <= L; l += 4) samples.push(line.getPointAtLength(l));
      }
      return samples;
    };

    const place = () => {
      const dot = document.querySelector(".services-heading .svc-dot");
      if (!dot) return;
      box.style.transform = "";
      const r = svg.getBoundingClientRect();
      const d = dot.getBoundingClientRect();
      const sx = r.left + (860.33 / 1442) * r.width;
      const sy = r.top + (1 / 2700) * r.height;
      const tx = d.left + d.width * 0.5;
      const ty = d.top + d.height * 0.82; // the base of the full stop
      box.style.transform = "translate(calc(-50% + " + (tx - sx) + "px), " + (ty - sy) + "px)";
    };

    // Keep the drawn line down to just below the second-to-last card, then swoop left into the hose's mouth,
    // which sits at the left edge halfway between that card and the bottom of the section.
    const reshape = () => {
      svg.setAttribute("width", "1442");
      svg.setAttribute("height", "2700");
      svg.setAttribute("viewBox", "0 0 1442 2700");
      line.setAttribute("d", box.dataset.d);
      hoseRel = null;
      const sec = document.getElementById("services");
      const cards = sec ? sec.querySelectorAll(".service-card") : [];
      if (cards.length < 2) return;
      const pen = cards[cards.length - 2];
      const secR = sec.getBoundingClientRect();
      const cutY = secR.top + pen.offsetTop + pen.offsetHeight + 40; // client y
      const mouthY = secR.top + (pen.offsetTop + pen.offsetHeight + sec.offsetHeight) / 2;
      const ctm = line.getScreenCTM();
      if (!ctm) return;
      const inv = ctm.inverse();
      const toSvg = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(inv); };
      const toClient = (p) => ({ x: ctm.a * p.x + ctm.c * p.y + ctm.e, y: ctm.b * p.x + ctm.d * p.y + ctm.f });
      const pts = [];
      for (const p of sampled()) {
        pts.push(p);
        if (toClient(p).y >= cutY) break;
      }
      if (pts.length < 3) return;
      const P = pts[pts.length - 1];
      let q = pts.length - 2;
      while (q > 0 && Math.hypot(P.x - pts[q].x, P.y - pts[q].y) < 0.5) q--; // a real direction, not a repeat point
      const Q = pts[q];
      const n = Math.hypot(P.x - Q.x, P.y - Q.y) || 1;
      const E = toSvg(68, mouthY); // the coupling's open end
      const reach = Math.min(220, Math.hypot(E.x - P.x, E.y - P.y) * 0.45);
      let d = "M" + pts.map((p) => p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" L");
      d += ` C${(P.x + ((P.x - Q.x) / n) * reach).toFixed(1)} ${(P.y + ((P.y - Q.y) / n) * reach).toFixed(1)} ${(E.x + 200).toFixed(1)} ${E.y.toFixed(1)} ${E.x.toFixed(1)} ${E.y.toFixed(1)}`;
      line.setAttribute("d", d);
      hoseRel = mouthY - secR.top;
      if (stubRef.current) stubRef.current.style.top = `${mouthY - secR.top - 20}px`;
    };

    // Smaller screens: from the full stop, swing down through the free gutter beside each card, crossing over in the
    // gaps between them, then loop under the last card into the hose's mouth. In px, measured from the section.
    const weave = () => {
      const sec = document.getElementById("services");
      const dot = document.querySelector(".services-heading .svc-dot");
      const stub = stubRef.current;
      const cards = sec ? [...sec.querySelectorAll(".service-card")] : [];
      hoseRel = null;
      if (!dot || !stub || !cards.length) return;
      box.style.transform = "";
      const W = sec.offsetWidth, H = sec.offsetHeight;
      svg.setAttribute("width", W);
      svg.setAttribute("height", H);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const s = sec.getBoundingClientRect(), b = dot.getBoundingClientRect();
      let x = b.left + b.width * 0.5 - s.left, y = b.top + b.height * 0.82 - s.top;
      let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
      const swing = (nx, ny) => {
        const my = (ny - y) * 0.55;
        d += ` C${x.toFixed(1)} ${(y + my).toFixed(1)} ${nx.toFixed(1)} ${(ny - my).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`;
        x = nx; y = ny;
      };
      cards.forEach((c) => {
        const left = c.offsetLeft, right = W - left - c.offsetWidth;
        swing(right > left ? W - right * 0.45 : left * 0.45, c.offsetTop + c.offsetHeight * 0.5);
      });
      const last = cards[cards.length - 1];
      const bottom = last.offsetTop + last.offsetHeight;
      const k = stub.offsetWidth / 90; // the stub is drawn 90 wide, its mouth centred at (62, 20)
      const mouthX = 66 * k, mouthY = bottom + (H - bottom) * 0.62;
      if (x < W / 2) swing(W * 0.62, bottom + (mouthY - bottom) * 0.4);
      d += ` C${x.toFixed(1)} ${mouthY.toFixed(1)} ${(mouthX + W * 0.25).toFixed(1)} ${mouthY.toFixed(1)} ${mouthX.toFixed(1)} ${mouthY.toFixed(1)}`;
      line.setAttribute("d", d);
      hoseRel = mouthY;
      stub.style.top = `${mouthY - 20 * k}px`;
    };

    const arm = () => {
      tween?.scrollTrigger?.kill();
      tween?.kill();
      outline.setAttribute("d", line.getAttribute("d"));
      const length = line.getTotalLength();
      [line, outline].forEach((p) => { p.style.strokeDasharray = length; p.style.strokeDashoffset = length; });
      tween = gsap.to([line, outline], {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".services-stage",
          start: "top center",
          // the line is finished as the hose's mouth reaches the middle of the screen
          ...(hoseRel != null ? { endTrigger: "#services", end: `top+=${Math.round(hoseRel)} center` } : { end: "bottom center" }),
          scrub: true,
          onUpdate: (st) => setFed(st.progress > 0.995),
        },
      });
    };

    const run = () => { if (isDesktop) { place(); reshape(); } else weave(); arm(); ScrollTrigger.refresh(); };
    run();
    document.fonts?.ready.then(run);
    let t = 0, lastW = window.innerWidth;
    const onResize = () => {
      // a phone's URL bar only changes the height, mid-scroll: nothing here depends on that
      if (!isDesktop && window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(t); t = setTimeout(run, 150);
    };
    window.addEventListener("resize", onResize);
    const late = setTimeout(run, 800);
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
      clearTimeout(late);
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, [svgContent, isDesktop, ready]);

  // The bucket gnome stands on the heading's baseline where the full stop was. He's happy, trips, and
  // the paint he spills is the services line (it starts at the dot, which is where his bucket's mouth lands).
  const gnomeRef = useRef(null);
  const bucketPose = useRef(0);
  useEffect(() => {
    if (!ready) return;
    const ink = isDesktop ? 7 : 4.5;
    const place = () => {
      const g = gnomeRef.current;
      const dot = document.querySelector(".services-heading .svc-dot");
      const sec = document.getElementById("services");
      if (!g || !dot || !sec) return;
      const d = dot.getBoundingClientRect();
      const s = sec.getBoundingClientRect();
      const scale = g.offsetWidth / BUCKET_MOUTH.w;
      // the line starts at the dot's base; its orange + ink shadow form one band, so centre the bucket's
      // mouth on that band (half the shadow's offset right and down of the start) rather than on the orange alone
      g.style.left = `${d.left + d.width * 0.5 + ink / 2 - s.left - BUCKET_MOUTH.x * scale}px`;
      g.style.top = `${d.top + d.height * 0.82 + ink / 2 - s.top - BUCKET_MOUTH.y * scale}px`;
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener("resize", place);
    const late = setTimeout(place, 800);
    // Happy as the section arrives, trips on the way, and the bucket is fully tipped (pose 0.7) exactly when the
    // line starts drawing (stage "top center"); then he's shocked as it pours.
    let a = 0, b = 0;
    const set = () => { bucketPose.current = 0.7 * a + 0.3 * b; };
    const spill = ScrollTrigger.create({
      trigger: "#services", start: "top 75%", endTrigger: ".services-stage", end: "top center",
      onUpdate: (s) => { a = s.progress; set(); }, onRefresh: (s) => { a = s.progress; set(); },
    });
    const shock = ScrollTrigger.create({
      trigger: ".services-stage", start: "top center", end: "+=160",
      onUpdate: (s) => { b = s.progress; set(); }, onRefresh: (s) => { b = s.progress; set(); },
    });
    return () => { window.removeEventListener("resize", place); clearTimeout(late); spill.kill(); shock.kill(); };
  }, [isDesktop, ready]);

  return (
       <section className={`services-section${ready ? " has-gnome" : ""}`} id="services">
      {ready && <div className="svc-gnome" ref={gnomeRef}><BucketGnome poseRef={bucketPose} /></div>}
      {ready && <div className="svc-hose" ref={stubRef}><HoseStub fed={fed} /></div>}
      <Doodles items={[{"n":"cloud","t":"2.5%","l":"5%","s":84},{"n":"cup","t":"26%","l":"64%","s":88,"rot":-6},{"n":"bolt","t":"16%","r":"3%","s":40,"rot":12},{"n":"sparkle","t":"31%","l":"4%","s":40},{"n":"spiral","t":"48%","r":"5%","s":60,"rot":20},{"n":"smiley","t":"66%","l":"3%","s":50,"rot":-8},{"n":"heart","t":"82%","r":"6%","s":42,"rot":10},{"n":"flower","b":"3%","l":"9%","s":58}]} />
      <div className="services-wrapper">
        <p className="services-subtitle">
          <span>{servicesSection.eyebrow}</span>
        </p>
        <h2 className="services-heading">{h.lead} <span>{h.accent}</span> {h.tail.endsWith(".") ? <>{h.tail.slice(0, -1)}<span className="svc-dot">.</span></> : h.tail}</h2>

        {/* SVG line injected inline */}
        {svgContent && (
          <div
            ref={lineRef}
            className="services-line"
            dangerouslySetInnerHTML={{ __html: svgContent }}
          />
        )}

        <div className="services-stage">
          {services.map((service, index) => (
            <div
              className={`service-card ${index % 2 === 0 ? "left" : "right"}`}
              key={service.slug}
              ref={(el) => (cardsRef.current[index] = el)}
            >
              <div className="service-content">
                <img src={service.image || img("/demo.png")} alt="" />
                <div className="card-text">
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <Link className="service-link" href={`/services/${service.slug}`}>{servicesSection.linkLabel} →</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Service2