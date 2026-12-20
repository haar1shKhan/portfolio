'use client';
// Next.js / React 18 version of the HK sticker loader.
// 1) put hk-loader.css next to this file   2) render <HKLoader ready={isReady} /> once, high in your layout
// ready: flip to true when your page/data is ready. The loader always shows for at least minDuration ms.
import { useEffect, useRef, useState } from 'react';
import '../styles/hk-loader.css';

const BITS = [
  '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 1C13 8 16 11 23 12C16 13 13 16 12 23C11 16 8 13 1 12C8 11 11 8 12 1Z" fill="#1a1a1a"/></svg>',
  '<svg viewBox="0 0 28 26" width="28" height="26"><path d="M14 24C-2 12 4 0 10 3C12 4 13.5 6 14 7.5C14.5 6 16 4 18 3C24 0 30 12 14 24Z" fill="none" stroke="#ff4f00" stroke-width="2.4" stroke-linejoin="round"/></svg>',
  '<svg viewBox="0 0 10 10" width="12" height="12"><circle cx="5" cy="5" r="5" fill="#ff4f00"/></svg>',
  '<svg viewBox="0 0 40 14" width="40" height="14"><path d="M2 7C7 0 12 0 17 7S27 14 32 7S38 3 38 5" fill="none" stroke="#ff4f00" stroke-width="3" stroke-linecap="round"/></svg>',
];

// doodle burst at (x, y) inside the stage element. Decorative only.
function burst(stage, x, y) {
  for (let i = 0; i < 9; i++) {
    const b = document.createElement('span');
    b.className = 'hk-bit';
    b.innerHTML = BITS[Math.floor(Math.random() * BITS.length)];
    b.style.left = x + 'px'; b.style.top = y + 'px';
    stage.appendChild(b);
    const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 110, r = (Math.random() - 0.5) * 360;
    const anim = b.animate([
      { transform: 'translate(-50%,-50%) scale(.3) rotate(0deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d - 30}px)) scale(1) rotate(${r}deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.2}px),calc(-50% + ${Math.sin(a) * d * 1.2 + 24}px)) scale(.8) rotate(${r * 1.3}deg)`, opacity: 0 },
    ], { duration: 700 + Math.random() * 350, easing: 'cubic-bezier(.2,.8,.3,1)' });
    anim.onfinish = () => b.remove();
  }
}

export default function HKLoader({ ready = true, minDuration = 1800, onDone }) {
  const root = useRef(null), bar = useRef(null), label = useRef(null);
  const stage = useRef(null), slap = useRef(null), hint = useRef(null), pokes = useRef(0);
  const readyRef = useRef(ready);
  const doneRef = useRef(onDone);
  useEffect(() => { doneRef.current = onDone; });
  const [gone, setGone] = useState(false);

  useEffect(() => { readyRef.current = ready; }, [ready]);

  useEffect(() => {
    const el = root.current, path = bar.current, txt = label.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    let raf, finishing = false, fStart = 0, pStart = 0, fDur = 300, hideTimer, lift;
    // The counter runs on its own clock, `vt`, which moves at most one short frame per frame drawn. If the page
    // keeps the main thread busy (hydration, effects), the counter pauses and carries on from the same spot
    // instead of leaping ahead to catch up with wall-clock time.
    let vt = 0, shown = 0, last = performance.now();
    // The loader is in the server HTML, so its intro has been playing since the page first appeared. On a slow
    // phone the scripts can take seconds to arrive; that time counts toward minDuration (the counter itself
    // still starts from 0 and climbs smoothly).
    const shownFor = Math.min(performance.now(), minDuration);

    const render = (v) => {
      path.style.strokeDashoffset = len * (1 - v);
      txt.textContent = 'LOADING · ' + String(Math.round(v * 100)).padStart(3, '0') + '%';
    };
    const hide = () => { setGone(true); doneRef.current && doneRef.current(); };
    const exit = () => {
      el.classList.add('is-exit');
      hideTimer = setTimeout(hide, reduce ? 220 : 2000);   // fallback if animationend never fires
      if (!reduce) lift = setTimeout(() => document.documentElement.classList.add('hk-loaded'), 1100);
      else document.documentElement.classList.add('hk-loaded');
    };
    const tick = (now) => {
      vt += Math.min(Math.max(now - last, 0), 34); // a frame's timestamp can predate the effect: never go back
      last = now;
      if (!finishing) {
        shown = 0.92 * (1 - Math.exp(-vt / 900));
        if (readyRef.current && vt + shownFor >= minDuration) {
          finishing = true; fStart = vt; pStart = shown;
          fDur = 300 + 600 * (1 - shown); // further to go: take a little longer, so it never snaps
        }
      } else {
        const k = Math.min((vt - fStart) / fDur, 1);
        shown = pStart + (1 - pStart) * (1 - Math.pow(1 - k, 3));
        if (k === 1) { render(1); exit(); return; }
      }
      render(shown);
      raf = requestAnimationFrame(tick);
    };
    render(0);
    // show the poke hint only if loading is slow
    const hintTimer = setTimeout(() => { if (!finishing && !reduce) el.classList.add('show-hint'); }, 2400);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(hideTimer); clearTimeout(lift); clearTimeout(hintTimer); };
  }, [minDuration]);

  const onPoke = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rc = stage.current.getBoundingClientRect();
    const fromKeyboard = !e.clientX && !e.clientY;
    const x = fromKeyboard ? rc.width / 2 : e.clientX - rc.left;
    const y = fromKeyboard ? 76 : e.clientY - rc.top;
    burst(stage.current, x, y);
    const k = (Math.random() - 0.5) * 16;
    slap.current.animate([
      { transform: 'scale(1,1) rotate(0deg)' },
      { transform: `scale(1.14,.8) rotate(${k}deg)`, offset: 0.3 },
      { transform: `scale(.94,1.1) rotate(${-k / 2}deg)`, offset: 0.62 },
      { transform: 'scale(1,1) rotate(0deg)' },
    ], { duration: 420, easing: 'ease-out' });
    pokes.current += 1;
    const n = pokes.current;
    hint.current.textContent = n === 1 ? 'nice.' : '\u00d7' + n + (n >= 10 ? ' okay, you can stop' : '');
    root.current.classList.add('show-hint');
  };

  if (gone) return null;
  return (
    <div
      ref={root}
      className="hk-loader"
      role="status"
      aria-live="polite"
      aria-label="Loading"
      onAnimationEnd={(e) => { if (e.target === root.current && e.animationName === 'hk-lift') { setGone(true); onDone && onDone(); } }}
    >
      <div ref={stage} className="hk-stage">
        <div ref={slap} className="hk-slap">
          <div className="hk-wob" aria-hidden="true">
            <div className="hk-shadow" />
            <div className="hk-sticker"><span className="hk-h">H</span><span className="hk-k">K</span></div>
            <svg className="hk-spark" viewBox="0 0 24 24"><path d="M12 1C13 8 16 11 23 12C16 13 13 16 12 23C11 16 8 13 1 12C8 11 11 8 12 1Z" /></svg>
          </div>
        </div>
        <button className="hk-poke" type="button" aria-label="Poke the sticker (just for fun)" onPointerDown={onPoke} onClick={(e) => { if (e.detail === 0) onPoke(e); }} />
        <div className="hk-prog" aria-hidden="true">
          <svg className="hk-wave" viewBox="0 0 220 34">
            <path className="hk-track" d="M4 17C16 1 28 1 40 17S64 33 76 17S100 1 112 17S136 33 148 17S172 1 184 17S208 33 216 23" />
            <path ref={bar} className="hk-bar" d="M4 17C16 1 28 1 40 17S64 33 76 17S100 1 112 17S136 33 148 17S172 1 184 17S208 33 216 23" />
          </svg>
          <div ref={label} className="hk-count">LOADING · 000%</div>
          <div ref={hint} className="hk-hint">psst, poke the sticker</div>
        </div>
        <div className="hk-wipe" aria-hidden="true" />
      </div>
    </div>
  );
}
