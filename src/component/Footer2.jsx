"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SocialIcons from "./SocialIcons";
import "../styles/footer2.css";
import Link from "next/link";
import { useSiteContent } from "./SiteContent";

gsap.registerPlugin(ScrollTrigger);


const Footer = () => {
  const { site, footer } = useSiteContent();
  const footerNav = site.nav.filter((n) => !n.requires);
  const footerRef = useRef(null);
  const bigNameRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Big name reveals on scroll
      gsap.from(bigNameRef.current, {
        y: 80,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 85%",
        },
      });
    }, footerRef);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={footerRef} className="footer-section" >

      {/* Top row — logo + nav */}
      <div className="footer-top">
        <nav className="footer-nav">
          {footerNav.map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
        </nav>
      </div>

      {/* Divider */}
      <div className="footer-divider" />

      {/* Middle — big name + availability */}
      <div className="footer-middle">
        <h2 ref={bigNameRef} className="footer-big-name">
          {footer.nameLine1}<br />
          <em>{footer.nameLine2}</em>
        </h2>

        <div className="footer-right-col">
          <div className="footer-badge">
            <span className="footer-badge-dot" />
            {footer.badge}
          </div>

          <p className="footer-tagline">
            {site.tagline}<br />
            {footer.tagline}
          </p>

          <SocialIcons tone="dark" className="footer-socials" />
        </div>
      </div>

      {/* Divider */}
      <div className="footer-divider" />

      {/* Bottom row — copyright + credit */}
      <div className="footer-bottom">
        <p className="footer-copy">
          &copy; {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
        <button type="button" className="footer-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top ↑</button>
        <p className="footer-credit">
          {footer.credit}
        </p>
      </div>

    </footer>
  );
};

export default Footer;