"use client";
import { useEffect, useRef, useState } from "react";
import Doodles from "./Doodles";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { BucketGnome, BUCKET_MOUTH, HoseStub } from "./Gnomes";
import { getServices, servicesSection } from "../data";
import "../styles/service2.css";



const Service2 = () => {
  const services = getServices();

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

  // Desktop: the bucket gnome replaces the full stop, and the paint he spills runs into a fire-hose stub at the
  // left edge (which carries it on to the hose gnome in Projects). Phones keep the plain line.
  const [isDesktop, setIsDesktop] = useState(false);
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
    if (!svgContent || !lineRef.current) return;
    const box = lineRef.current;
    const svg = box.querySelector("svg");
    const line = box.querySelector("line") || box.querySelector("path:not(.svc-outline)");
    if (!svg || !line) return;
    if (!box.dataset.d) box.dataset.d = line.getAttribute("d") || "";

    // brand look: a thicker orange stroke over an ink outline offset to one side, like the sticker buttons
    box.querySelectorAll(".svc-outline").forEach((n) => n.remove());
    const outline = line.cloneNode();
    outline.setAttribute("class", "svc-outline");
    outline.setAttribute("stroke", "#1A1A1A");
    outline.setAttribute("stroke-width", "10");
    outline.setAttribute("transform", "translate(7 7)");
    line.setAttribute("stroke", "#FF4D00");
    line.setAttribute("stroke-width", "10");
    line.parentNode.insertBefore(outline, line);

    let tween = null;
    let hoseY = null; // page y of the hose's mouth (desktop)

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
      line.setAttribute("d", box.dataset.d);
      hoseY = null;
      const sec = document.getElementById("services");
      const cards = sec ? sec.querySelectorAll(".service-card") : [];
      if (!isDesktop || cards.length < 2) return;
      const pen = cards[cards.length - 2];
      const secR = sec.getBoundingClientRect();
      const cutY = secR.top + pen.offsetTop + pen.offsetHeight + 40; // client y
      const mouthY = secR.top + (pen.offsetTop + pen.offsetHeight + sec.offsetHeight) / 2;
      const ctm = line.getScreenCTM();
      if (!ctm) return;
      const inv = ctm.inverse();
      const toSvg = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(inv); };
      const toClient = (p) => ({ x: ctm.a * p.x + ctm.c * p.y + ctm.e, y: ctm.b * p.x + ctm.d * p.y + ctm.f });
      const L = line.getTotalLength();
      const pts = [];
      for (let l = 0; l <= L; l += 4) {
        const p = line.getPointAtLength(l);
        pts.push(p);
        if (toClient(p).y >= cutY) break;
      }
      if (pts.length < 3) return;
      const P = pts[pts.length - 1], Q = pts[pts.length - 2];
      const n = Math.hypot(P.x - Q.x, P.y - Q.y) || 1;
      const E = toSvg(68, mouthY); // the coupling's open end
      const reach = Math.min(220, Math.hypot(E.x - P.x, E.y - P.y) * 0.45);
      let d = "M" + pts.map((p) => p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" L");
      d += ` C${(P.x + ((P.x - Q.x) / n) * reach).toFixed(1)} ${(P.y + ((P.y - Q.y) / n) * reach).toFixed(1)} ${(E.x + 200).toFixed(1)} ${E.y.toFixed(1)} ${E.x.toFixed(1)} ${E.y.toFixed(1)}`;
      line.setAttribute("d", d);
      hoseY = mouthY + window.scrollY;
      if (stubRef.current) stubRef.current.style.top = `${mouthY - secR.top - 20}px`;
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
          // on desktop the line is finished as the hose's mouth reaches the middle of the screen
          end: hoseY != null ? () => Math.max(hoseY - window.innerHeight / 2, 1) : "bottom center",
          scrub: true,
          onUpdate: (st) => setFed(st.progress > 0.995),
        },
      });
    };

    const run = () => { place(); reshape(); arm(); ScrollTrigger.refresh(); };
    run();
    document.fonts?.ready.then(run);
    let t = 0;
    const onResize = () => { clearTimeout(t); t = setTimeout(run, 150); };
    window.addEventListener("resize", onResize);
    const late = setTimeout(run, 800);
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
      clearTimeout(late);
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, [svgContent, isDesktop]);

  // Desktop: the bucket gnome stands on the heading's baseline where the full stop was. He's happy, trips, and
  // the paint he spills is the services line (it starts at the dot, which is where his bucket's mouth lands).
  const gnomeRef = useRef(null);
  const bucketPose = useRef(0);
  useEffect(() => {
    if (!isDesktop) return;
    const place = () => {
      const g = gnomeRef.current;
      const dot = document.querySelector(".services-heading .svc-dot");
      const sec = document.getElementById("services");
      if (!g || !dot || !sec) return;
      const d = dot.getBoundingClientRect();
      const s = sec.getBoundingClientRect();
      const scale = g.offsetWidth / BUCKET_MOUTH.w;
      // the line starts at the dot's base; its orange + 7px ink shadow form one band, so centre the bucket's
      // mouth on that band (3.5px right and down of the start) rather than on the orange alone
      g.style.left = `${d.left + d.width * 0.5 + 3.5 - s.left - BUCKET_MOUTH.x * scale}px`;
      g.style.top = `${d.top + d.height * 0.82 + 3.5 - s.top - BUCKET_MOUTH.y * scale}px`;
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
  }, [isDesktop]);

  return (
       <section className={`services-section${isDesktop ? " has-gnome" : ""}`} id="services">
      {isDesktop && <div className="svc-gnome" ref={gnomeRef}><BucketGnome poseRef={bucketPose} /></div>}
      {isDesktop && <div className="svc-hose" ref={stubRef}><HoseStub fed={fed} /></div>}
      <Doodles items={[{"n":"cloud","t":"2.5%","l":"5%","s":84},{"n":"cup","t":"26%","l":"64%","s":88,"rot":-6},{"n":"bolt","t":"16%","r":"3%","s":40,"rot":12},{"n":"sparkle","t":"31%","l":"4%","s":40},{"n":"spiral","t":"48%","r":"5%","s":60,"rot":20},{"n":"smiley","t":"66%","l":"3%","s":50,"rot":-8},{"n":"heart","t":"82%","r":"6%","s":42,"rot":10},{"n":"flower","b":"3%","l":"9%","s":58}]} />
      <div className="services-wrapper">
        <p className="services-subtitle">
          <span>{servicesSection.eyebrow}</span>
        </p>
        <h2 className="services-heading">{servicesSection.headingLead} <span>{servicesSection.headingAccent}</span> {servicesSection.headingTail.endsWith(".") ? <>{servicesSection.headingTail.slice(0, -1)}<span className="svc-dot">.</span></> : servicesSection.headingTail}</h2>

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
                <img src={service.image || "/demo.png"} alt="" />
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