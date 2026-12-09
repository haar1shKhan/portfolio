"use client";
import { useEffect, useRef, useState } from "react";
import Doodles from "./Doodles";
import gsap from "gsap";
import Link from "next/link";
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

  // Animate SVG line on scroll
  useEffect(() => {
    if (!svgContent || !lineRef.current) return;

    lineRef.current.querySelectorAll(".svc-outline").forEach((n) => n.remove());
    const line =
      lineRef.current.querySelector("line") ||
      lineRef.current.querySelector("path:not(.svc-outline)");
    if (!line) return;

    const length = line.getTotalLength();
    line.style.strokeDasharray = length;
    line.style.strokeDashoffset = length;

    // brand look: a thicker orange stroke over an ink outline
    const outline = line.cloneNode();
    outline.setAttribute("class", "svc-outline");
    outline.setAttribute("stroke", "#1A1A1A");
    outline.setAttribute("stroke-width", "10");
    outline.setAttribute("transform", "translate(7 7)"); // ink only on one side, like the sticker buttons
    line.setAttribute("stroke", "#FF4D00");
    line.setAttribute("stroke-width", "10");
    line.parentNode.insertBefore(outline, line);

    gsap.to([line, outline], {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        trigger: ".services-stage",
        start: "top center",
        end: "bottom center",
        scrub: true,
      },
    });
  }, [svgContent]);

  // The line grows out of the full stop of the heading: line it up with the dot (and keep it lined up on resize / font load)
  useEffect(() => {
    if (!svgContent) return;
    const place = () => {
      const box = lineRef.current;
      const dot = document.querySelector(".services-heading .svc-dot");
      const svg = box?.querySelector("svg");
      if (!box || !dot || !svg) return;
      box.style.transform = "";
      const r = svg.getBoundingClientRect();
      const d = dot.getBoundingClientRect();
      const sx = r.left + (860.33 / 1442) * r.width;
      const sy = r.top + (1 / 2700) * r.height;
      const tx = d.left + d.width * 0.5;
      const ty = d.top + d.height * 0.82; // the base of the full stop
      box.style.transform = "translate(calc(-50% + " + (tx - sx) + "px), " + (ty - sy) + "px)";
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener("resize", place);
    const t = setTimeout(place, 800);
    return () => { window.removeEventListener("resize", place); clearTimeout(t); };
  }, [svgContent]);

  return (
       <section className="services-section" id="services">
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