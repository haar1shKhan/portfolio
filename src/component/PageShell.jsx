"use client";
import Navbar from "./Navbar2";
import Bridge from "./Bridge";
import Footer from "./Footer2";
import SmoothScroll from "./SmoothScroll";

// Shared frame for inner pages (everything except the homepage).
export default function PageShell({ children, solidNav = true }) {
  return (
    <div>
      <SmoothScroll />
      <Navbar solid={solidNav} />
      <main className="page">{children}</main>
      <Bridge from="#F5F0E8" to="#1F1409" />
      <Footer />
    </div>
  );
}
