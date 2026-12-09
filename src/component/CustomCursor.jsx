"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import "../styles/cursor.css";

// Sticker-style cursor: an orange tile with a hard shadow that follows the pointer, grows over links and buttons,
// shows a label where an element asks for one (data-cursor="drag"), and presses in on click.
// Only on devices with a real hover pointer; touch devices and reduced-motion users keep the normal cursor.
const INTERACTIVE = "a, button, [role='button'], summary, label, .hamburger, input, textarea, select, [data-cursor]";

export default function CustomCursor() {
  const ref = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    const label = labelRef.current;
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");
    gsap.set(el, { xPercent: -50, yPercent: -50, rotation: -8, x: -100, y: -100 });
    const qx = gsap.quickTo(el, "x", { duration: 0.16, ease: "power3.out" });
    const qy = gsap.quickTo(el, "y", { duration: 0.16, ease: "power3.out" });
    let shown = false, kind = "";

    const setKind = (next, text) => {
      if (next !== kind) {
        el.classList.toggle("is-link", next === "link");
        el.classList.toggle("has-label", next === "label");
        kind = next;
        gsap.to(el, { rotation: next === "" ? -8 : next === "label" ? -4 : -2, duration: 0.3, ease: "back.out(2)", overwrite: "auto" });
      }
      label.textContent = next === "label" ? text : "";
    };
    const onMove = (e) => {
      if (!shown) { shown = true; el.classList.add("is-on"); gsap.set(el, { x: e.clientX, y: e.clientY }); }
      qx(e.clientX); qy(e.clientY);
      const t = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      if (!t) return setKind("");
      const text = t.getAttribute("data-cursor");
      setKind(text ? "label" : "link", text);
    };
    const down = () => { el.classList.add("is-down"); gsap.to(el, { scale: 0.86, duration: 0.12 }); };
    const up = () => { el.classList.remove("is-down"); gsap.to(el, { scale: 1, duration: 0.3, ease: "back.out(3)" }); };
    const leave = () => { shown = false; el.classList.remove("is-on"); };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className="hk-cursor" aria-hidden="true">
      <span ref={labelRef} className="hk-cursor-label" />
    </div>
  );
}
