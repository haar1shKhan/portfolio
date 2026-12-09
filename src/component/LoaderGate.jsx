"use client";
import { useEffect, useState } from "react";
import HKLoader from "./HKLoader";

// Rendered once in the root layout. The layout stays mounted while you move between pages, so the loader
// plays on every full page load (first visit, Ctrl+R / refresh) and never on in-site navigation.
export default function LoaderGate() {
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false);
  const active = !done;

  // Lock scrolling while the loader is up.
  useEffect(() => {
    if (!active) return;
    const el = document.documentElement;
    const prev = el.style.overflow;
    el.style.overflow = "hidden";
    return () => { el.style.overflow = prev; };
  }, [active]);

  // ready = fonts loaded AND the window load event fired (images included); 8 s safety net.
  useEffect(() => {
    if (!active) return;
    let dead = false;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true }));
    Promise.all([fonts, loaded]).then(() => { if (!dead) setReady(true); });
    const t = setTimeout(() => { if (!dead) setReady(true); }, 8000);
    return () => { dead = true; clearTimeout(t); };
  }, [active]);

  if (!active) return null;
  return <HKLoader ready={ready} minDuration={1800} onDone={() => setDone(true)} />;
}
