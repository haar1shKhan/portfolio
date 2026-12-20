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

  // ready = fonts loaded AND the images on the first screen are decoded, so nothing pops in when the loader lifts.
  // Images further down keep loading afterwards (waiting for all of them kept phones on the loader for 20 s).
  // 6 s safety net.
  useEffect(() => {
    if (!active) return;
    let dead = false;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const firstScreen = [...document.images].filter((im) => {
      if (im.closest(".hk-loader") || im.loading === "lazy") return false;
      const r = im.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
    });
    const shown = firstScreen.map((im) => im.decode().catch(() => {})); // decode() waits for the download too
    Promise.all([fonts, ...shown]).then(() => { if (!dead) setReady(true); });
    const t = setTimeout(() => { if (!dead) setReady(true); }, 6000);
    return () => { dead = true; clearTimeout(t); };
  }, [active]);

  if (!active) return null;
  return <HKLoader ready={ready} minDuration={1800} onDone={() => setDone(true)} />;
}
