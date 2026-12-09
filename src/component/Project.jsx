"use client";
import { useEffect, useRef } from "react";
import Doodles from "./Doodles";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import "../styles/project.css";
import { getFeaturedProjects } from "../data";

const projects = getFeaturedProjects();

gsap.registerPlugin(ScrollTrigger);


const Spotlight = () => {
  const spotlightRef = useRef(null);
  const projectIndexRef = useRef(null);
  const projectImagesRef = useRef([]);
  const projectNamesRef = useRef([]);
  const scrollTriggerRef = useRef(null);

  useEffect(() => {
    const setupScrollTrigger = () => {
      if (scrollTriggerRef.current) {
        scrollTriggerRef.current.kill();
      }

      const spotlightSection = spotlightRef.current;
      const projectIndex = projectIndexRef.current;
      const projectImagesContainer =
        projectImagesRef.current[0]?.parentNode;
      const projectNamesContainer =
        projectNamesRef.current[0]?.parentNode;

      if (!spotlightSection) return;

      const totalProjectCount = projects.length;

      const spotlightHeight = spotlightSection.offsetHeight;
      const paddingTop = parseFloat(
        getComputedStyle(spotlightSection).paddingTop
      );

      const indexHeight = projectIndex.offsetHeight;
      const namesHeight = projectNamesContainer.offsetHeight;
      const imagesHeight = projectImagesContainer.offsetHeight;

      const moveDistanceIndex =
        spotlightHeight - paddingTop * 2 - indexHeight;
      const moveDistanceName =
        spotlightHeight - paddingTop * 2 - namesHeight;
      const phone = window.innerWidth <= 800;
      // phones: stop the stack a little lower so the last project is not followed by an empty screen
      const moveDistanceImages = window.innerHeight - imagesHeight + (phone ? window.innerHeight * 0.3 : 0);

      const imgActivationThreshold = window.innerHeight / 2;

      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: spotlightSection,
        start: "top top",
        end: `+=${window.innerHeight * (window.innerWidth <= 800 ? 3.6 : 5)}`,
        pin: true,
        refreshPriority: 3, // pins refresh in page order (hero > about > projects > process) so spacers stack correctly
        scrub: 1,
        invalidateOnRefresh: true,

        onUpdate: (self) => {
          const progress = self.progress;

          const currentIndex = Math.min(
            Math.floor(progress * totalProjectCount) + 1,
            totalProjectCount
          );

          projectIndex.textContent = `${String(currentIndex).padStart(
            2,
            "0"
          )}/${String(totalProjectCount).padStart(2, "0")}`;

          gsap.set(projectIndex, {
            y: progress * moveDistanceIndex,
          });

          gsap.set(projectImagesContainer, {
            y: progress * moveDistanceImages,
          });

          projectImagesRef.current.forEach((img) => {
            const rect = img.getBoundingClientRect();
            gsap.set(img, {
              opacity:
                rect.top <= imgActivationThreshold &&
                rect.bottom >= imgActivationThreshold
                  ? 1
                  : 0.4,
            });
          });

          projectNamesRef.current.forEach((p, i) => {
            const start = i / totalProjectCount;
            const end = (i + 1) / totalProjectCount;
            const localProgress = gsap.utils.clamp(
              0,
              1,
              (progress - start) / (end - start)
            );

            gsap.set(p, {
              y: -localProgress * moveDistanceName,
            });
          });
        },
      });

      ScrollTrigger.refresh();
    };

    setupScrollTrigger();

    // Rebuild only when the width changes: on phones the URL bar resizes the height mid-scroll, and
    // re-creating the pin then re-orders it after the Process pin (Process overlaps Projects, then a blank gap).
    let lastW = window.innerWidth;
    const onResize = () => { if (window.innerWidth === lastW) return; lastW = window.innerWidth; setupScrollTrigger(); };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      scrollTriggerRef.current?.kill();
    };
  }, []);

  return (
    <div id="portfolio" className="spotlight-wrapper">
      <section className="spotlight" ref={spotlightRef}>
      <Doodles items={[{"n":"cursor","b":"10%","r":"5%","s":54,"rot":-8},{"n":"sparkle","t":"12%","l":"46%","s":36},{"n":"flower","t":"60%","l":"2%","s":58}]} />
        <div className="project-index">
          <h1 ref={projectIndexRef}>{`01/${String(projects.length).padStart(2, "0")}`}</h1>
        </div>

        <div className="project-images">
          {projects.map((project, i) => (
            <div
              className="project-img"
              key={i}
              ref={(el) => (projectImagesRef.current[i] = el)}
            >
              <Link href={`/projects/${project.slug}`}>
                <img src={project.image} alt={project.title} />
              </Link>
            </div>
          ))}
        </div>

        <div className="project-names">
          {projects.map((project, i) => (
            <div
              className="project-name-item"
              key={i}
              ref={(el) => (projectNamesRef.current[i] = el)}
            >
              <p>{project.title}</p>
              {/* <span className="project-text">{project.text}</span> */}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Spotlight;