"use client";
import { useEffect, useRef, useState } from "react";

// The two scroll mascots: the bucket gnome (Services) and the fire hose gnome (Projects).
// The parent owns the scroll maths and writes a 0–1 pose into `poseRef`; each gnome re-renders on its
// own little clock (~20fps) only while it is on screen, so scrolling never re-renders the whole section.

const INK = "#1A1A1A";
const ORANGE = "#FF4D00";
const CREAM = "#F5F0E8";
const SAND = "#E8E0D0";
const SKIN = "#F7D5BF";
const NOSE = "#F2B094";
const line = (w = 3.5) => ({ stroke: INK, strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round" });

function useGnomeClock(poseRef) {
  const rootRef = useRef(null);
  const [frame, setFrame] = useState({ t: 0, pose: 0 });
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, visible = false;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 50) return;
      last = now;
      setFrame({ t: still ? 0 : now / 1000, pose: Math.max(0, Math.min(1, poseRef.current || 0)) });
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    if (rootRef.current) io.observe(rootRef.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [poseRef]);
  return [rootRef, frame];
}

// ---- shared head pieces (gnome-local coordinates: head centre 100,104; feet on y 182) ----
const HeadBase = () => (
  <>
    <ellipse cx="64" cy="104" rx="8" ry="11" fill={SKIN} {...line()} />
    <ellipse cx="136" cy="104" rx="8" ry="11" fill={SKIN} {...line()} />
    <ellipse cx="100" cy="104" rx="35" ry="31" fill={SKIN} {...line()} />
    <ellipse cx="78" cy="117" rx="7" ry="4.5" fill={ORANGE} opacity="0.35" />
    <ellipse cx="122" cy="117" rx="7" ry="4.5" fill={ORANGE} opacity="0.35" />
  </>
);
const HappyEyes = () => (
  <>
    <path d="M78 89 Q86 84 94 88 M106 88 Q114 84 122 89" fill="none" {...line(3)} />
    <ellipse cx="86" cy="100" rx="8.5" ry="10" fill="#FFFFFF" {...line(3)} />
    <ellipse cx="114" cy="100" rx="8.5" ry="10" fill="#FFFFFF" {...line(3)} />
    <circle cx="87" cy="102" r="5.5" fill={INK} />
    <circle cx="113" cy="102" r="5.5" fill={INK} />
    <circle cx="89" cy="99" r="2" fill="#FFFFFF" />
    <circle cx="115" cy="99" r="2" fill="#FFFFFF" />
  </>
);
const ShockEyes = () => (
  <>
    <path d="M76 82 Q86 76 94 80 M106 80 Q114 76 124 82" fill="none" {...line(3)} />
    <ellipse cx="86" cy="99" rx="10.5" ry="12" fill="#FFFFFF" {...line(3)} />
    <ellipse cx="114" cy="99" rx="10.5" ry="12" fill="#FFFFFF" {...line(3)} />
    <circle cx="86" cy="100" r="3" fill={INK} />
    <circle cx="114" cy="100" r="3" fill={INK} />
  </>
);
const StrainEyes = () => (
  <>
    <path d="M76 86 L94 92 M124 86 L106 92 M80 98 L91 102 L80 106 M120 98 L109 102 L120 106" fill="none" {...line(3.2)} />
    <ellipse cx="78" cy="117" rx="8" ry="5" fill={ORANGE} opacity="0.55" />
    <ellipse cx="122" cy="117" rx="8" ry="5" fill={ORANGE} opacity="0.55" />
  </>
);
const Beard = () => (
  <>
    <path d="M66 110 Q58 126 67 138 Q60 152 75 158 Q77 172 91 168 Q100 178 109 168 Q123 172 125 158 Q140 152 133 138 Q142 126 134 110 Q126 124 113 122 Q100 130 87 122 Q74 124 66 110 Z" fill="#FFFFFF" {...line()} />
    <path d="M80 146 Q84 154 82 160 M120 146 Q116 154 118 160 M100 152 L100 164" fill="none" {...line(2.2)} opacity="0.35" />
  </>
);
const SmileMouth = () => (
  <>
    <path d="M89 130 Q100 146 111 130 Z" fill={INK} {...line(2.5)} />
    <ellipse cx="100" cy="138" rx="5" ry="3" fill={ORANGE} />
  </>
);
const OMouth = () => <ellipse cx="100" cy="137" rx="6.5" ry="9" fill={INK} />;
const GritMouth = () => (
  <>
    <rect x="89" y="130" width="22" height="10" rx="2" fill="#FFFFFF" {...line(2.5)} />
    <path d="M96 130 L96 140 M104 130 L104 140" fill="none" {...line(1.8)} />
  </>
);
const MoustacheNose = () => (
  <>
    <path d="M82 124 Q91 116 100 122 Q109 116 118 124 Q109 131 100 126 Q91 131 82 124 Z" fill="#FFFFFF" {...line()} />
    <ellipse cx="100" cy="114" rx="10.5" ry="8.5" fill={NOSE} {...line()} />
    <ellipse cx="97" cy="111" rx="3" ry="2" fill="#FFFFFF" opacity="0.7" />
  </>
);
const Boots = ({ l = 82, r = 118 }) => (
  <>
    <ellipse cx={l} cy="182" rx="15" ry="8" fill={INK} {...line(3)} />
    <ellipse cx={r} cy="182" rx="15" ry="8" fill={INK} {...line(3)} />
  </>
);
const BODY = "M70 152 Q68 184 86 180 L114 180 Q132 184 130 152 Q130 128 100 128 Q70 128 70 152 Z";
const Arms = ({ d }) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={CREAM} strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={ORANGE} strokeWidth="9.5" strokeLinecap="butt" strokeLinejoin="round" strokeDasharray="4 6" />
  </>
);
const Hand = ({ x, y }) => <circle cx={x} cy={y} r="8" fill={SKIN} {...line(3)} />;
const drop = (x, y) => `M${x} ${y} Q${x + 7} ${y + 14} ${x} ${y + 19} Q${x - 7} ${y + 14} ${x} ${y}Z`;

const ease = (u) => u * u * (3 - 2 * u);
const f1 = (n) => n.toFixed(1);

/* ------------------------------------------------------------------------------------------------
   Bucket gnome, 240 × 200. Pose 0–0.4 happy, 0.4–0.7 trips and the bucket tips, 0.7+ shocked.
   He is drawn mirrored so the bucket is on his left; once tipped (pose 0.7), its mouth is at (26, 180) and the
   page's own line pours from there.
------------------------------------------------------------------------------------------------ */
export const BUCKET_MOUTH = { x: 26, y: 180, w: 240, h: 200 };
// paint over the rim of the tipped bucket's mouth, falling into a 10-wide stream centred near x 9, where the line passes
const POUR = "M28 163 C13 162 5 172 5 187 L4 214 L14 214 C15 204 20 197 29 195 Z";

export function BucketGnome({ poseRef, className, style }) {
  const [rootRef, { t, pose }] = useGnomeClock(poseRef);
  const u = Math.max(0, Math.min(1, (pose - 0.4) / 0.3));
  const happy = pose < 0.45;
  const tipping = pose >= 0.4 && pose < 0.7;
  const shocked = pose >= 0.7;
  // He waves hello with his free hand and, distracted, lets the bucket tip further and further until it goes over.
  const w = Math.max(0, Math.min(1, (pose - 0.12) / 0.28));
  const theta = pose < 0.4 ? Math.sin(t * 4) * 4 * (1 - w) + 25 * w : 25 + 80 * ease(u);
  const wa = -2.05 + Math.sin(t * 9) * 0.42;
  const WH = [72 + 46 * Math.cos(wa), 140 + 46 * Math.sin(wa)];
  const WC = [(72 + WH[0]) / 2 - 14, (140 + WH[1]) / 2 + 6];
  const bodyRot = shocked ? -8 : 14 * u;
  const bob = happy ? Math.sin(t * 4) * 3 : shocked ? -5 + Math.sin(t * 14) * 1.2 : 0;
  const hatT = shocked
    ? `translate(0 ${f1(-16 + Math.sin(t * 14) * 2)}) rotate(-6 100 100)`
    : happy ? `rotate(${(Math.sin(t * 4) * 2).toFixed(2)} 100 104)` : undefined;
  const dy = Math.sin(t * 5) * 2;
  const arms = pose < 0.4
    ? { d: `M72 140 Q${f1(WC[0])} ${f1(WC[1])} ${f1(WH[0])} ${f1(WH[1])} M128 140 Q146 136 156 130`, h: [WH, [159, 128]], waving: true }
    : tipping
      ? { d: "M72 140 Q56 128 52 114 M128 138 Q150 128 164 116", h: [[50, 111], [166, 113]] }
      : { d: "M72 136 Q54 116 52 94 M128 136 Q146 116 148 94", h: [[52, 91], [148, 91]] };
  const HAT = "M66 80 Q62 44 90 24 Q104 14 100 2 Q120 10 122 32 Q138 52 134 80 Z";
  const pouring = pose >= 0.7; // the bucket is fully tipped and the services line starts drawing
  const wobble = Math.sin(t * 9) * 0.6;

  return (
    <svg ref={rootRef} className={className} style={{ overflow: "visible", ...style }} viewBox="0 0 240 200" aria-hidden="true">
      <g transform="translate(240 0) scale(-1 1)">
        <ellipse cx="104" cy="190" rx="56" ry="6" fill={INK} opacity="0.12" />
        <g transform={`translate(0 ${bob.toFixed(2)}) rotate(${bodyRot.toFixed(2)} 100 188)`}>
          <Boots />
          <path d={BODY} fill="#2B2B2B" {...line()} />
          <Arms d={arms.d} />
          <Hand x={arms.h[0][0]} y={arms.h[0][1]} />
          <Hand x={arms.h[1][0]} y={arms.h[1][1]} />
          {arms.waving && (
            <path d={`M${f1(WH[0] - 16)} ${f1(WH[1] - 6)} q-6 -8 -2 -16 M${f1(WH[0] + 6)} ${f1(WH[1] - 18)} q8 -4 14 0`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          )}
          <HeadBase />
          {happy ? <HappyEyes /> : <ShockEyes />}
          <Beard />
          {happy ? <SmileMouth /> : <OMouth />}
          <MoustacheNose />
          <g transform={hatT}>
            <path d={HAT} transform="translate(4 4)" fill={INK} />
            <path d={HAT} fill={ORANGE} {...line()} />
            <path d="M82 78 Q80 52 94 28 M100 78 Q100 50 108 24 M118 78 Q120 54 118 36" fill="none" {...line(2.4)} opacity="0.35" />
            <rect x="60" y="72" width="80" height="20" rx="10" transform="translate(4 4)" fill={INK} />
            <rect x="60" y="72" width="80" height="20" rx="10" fill={ORANGE} {...line()} />
            <path d="M72 74 L72 90 M82 73 L82 91 M92 73 L92 91 M102 73 L102 91 M112 73 L112 91 M122 74 L122 90" fill="none" {...line(2)} opacity="0.3" />
            <circle cx="128" cy="82" r="6" fill={CREAM} {...line(2.5)} />
            <circle cx="126.5" cy="81" r="1" fill={INK} />
            <circle cx="129.5" cy="83" r="1" fill={INK} />
          </g>
        </g>
        {!happy && (
          <>
            <path d={drop(146, 58 + dy)} fill="#FFFFFF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M156 40 L160 20 M172 46 L186 32 M140 40 L134 22" fill="none" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" />
          </>
        )}
        <g transform={`translate(144 144) rotate(${theta.toFixed(2)} 32 40)`}>
          <path d="M1 6 Q18 -18 35 6" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M0 4 L36 4 L32 40 L4 40 Z" fill="#FFFFFF" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M2 14 L34 14" fill="none" stroke={INK} strokeWidth="2" />
          <ellipse cx="18" cy="6" rx="16" ry="4" fill={ORANGE} stroke={INK} strokeWidth="2.5" />
        </g>
      </g>
      {/* Paint spilling out of the tipped bucket's mouth (which faces left, spanning y 163–195 at x ≈ 27),
          bulging over the rim and narrowing to the line's width; the page's line carries on from its bottom. */}
      {pouring && (
        <g transform={`translate(0 ${wobble.toFixed(2)})`}>
          <path d={POUR} fill={ORANGE} />
          <path d="M28 163 C13 162 5 172 5 187 L4.6 199" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M20 168 C14 170 12 176 12 182" fill="none" stroke={CREAM} strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        </g>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------------
   Fire hose gnome, 360 × 260. Pose 0–0.8 straining at the nozzle's tap, 0.8+ the pressure takes over.
   The hose's end sits at x 26, so place him 26 units past the screen edge. (x, y) is the centre of the
   nozzle's mouth: translate(214 198) rotate(-8) applied to its local (63, 0).
------------------------------------------------------------------------------------------------ */
export const HOSE_NOZZLE = { x: 276.4, y: 189.2, w: 360, h: 260, edge: 26 };

export function HoseGnome({ poseRef, className, style }) {
  const [rootRef, { t, pose }] = useGnomeClock(poseRef);
  const open = pose >= 0.8;
  const shake = open ? Math.sin(t * 22) * 4 : Math.sin(t * 50) * 1.6 * (0.4 + pose);
  const lift = open ? -10 + Math.sin(t * 17) * 4 : 0;
  const tilt = open ? -10 + Math.sin(t * 13) * 5 : 4;
  const wheel = open ? t * 400 : (pose / 0.8) * 60 + Math.sin(t * 30) * 4;
  const pulse = open ? Math.sin(t * 25) * 2 : 0;
  const kick = open ? Math.sin(t * 20) * 6 : 0;
  const body = (x, y) => {
    const a = (tilt * Math.PI) / 180, dx = x - 172, dy = y - 234;
    return [172 + dx * Math.cos(a) - dy * Math.sin(a) + shake, 234 + dx * Math.sin(a) + dy * Math.cos(a) + lift];
  };
  const s1 = body(140, 188), s2 = body(204, 182);
  const h1 = [146, 204 + pulse];
  const h2 = open ? [222, 166 + pulse] : [236 + Math.sin(t * 30) * 1.5, 168];
  const arm = (s, h) => `M${f1(s[0])} ${f1(s[1])} Q${f1((s[0] + h[0]) / 2)} ${f1((s[1] + h[1]) / 2 + 8)} ${f1(h[0])} ${f1(h[1])}`;
  const armsD = `${arm(s1, h1)} ${arm(s2, h2)}`;
  const hy = 236 + pulse;
  const hoseD = `M36 ${f1(hy)} L70 ${f1(hy)} C112 ${f1(hy)} 112 204 146 204 L214 198`;
  const f = (t * 3) % 1, g = (f + 0.5) % 1;
  const HELMET = "M62 92 Q60 40 100 36 Q140 40 138 92 Q100 80 62 92 Z";
  const BANDS = "M71 157 Q100 166 129 157 M72 171 Q100 179 128 171";

  return (
    <svg ref={rootRef} className={className} style={{ overflow: "visible", ...style }} viewBox="0 0 360 260" aria-hidden="true">
      <ellipse cx="170" cy="240" rx="70" ry="6" fill={INK} opacity="0.12" />
      {open && <path d="M96 150 L70 144 M92 172 L60 172 M98 192 L72 200" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" opacity="0.6" />}

      <g transform={`translate(${shake.toFixed(2)} ${lift.toFixed(2)}) rotate(${tilt.toFixed(2)} 172 234)`}>
        <g transform="translate(72 46)">
          <Boots l={82 - kick} r={118 + kick} />
          <path d={BODY} fill={SAND} {...line()} />
          <path d={BANDS} fill="none" stroke={INK} strokeWidth="9" />
          <path d={BANDS} fill="none" stroke={ORANGE} strokeWidth="5.5" />
          <path d={BANDS} fill="none" stroke={CREAM} strokeWidth="1.6" />
          <path d="M84 140 L84 147 M116 140 L116 147" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <HeadBase />
          {open ? <ShockEyes /> : <StrainEyes />}
          <Beard />
          {open ? <OMouth /> : <GritMouth />}
          <MoustacheNose />
          <g transform={open ? `translate(0 ${f1(-14 + Math.sin(t * 14) * 2)}) rotate(-8 100 90)` : undefined}>
            <path d={HELMET} transform="translate(4 4)" fill={INK} />
            <path d={HELMET} fill={ORANGE} {...line()} />
            <path d="M100 37 L100 82" fill="none" {...line(2.6)} opacity="0.4" />
            <path d="M134 84 Q152 88 158 98 Q154 104 146 100 Q140 94 132 92 Z" fill={ORANGE} {...line()} />
            <path d="M56 88 Q100 74 144 88 Q148 96 138 96 Q100 84 62 96 Q52 94 56 88 Z" fill={ORANGE} {...line()} />
            <path d="M88 46 L112 46 L110 66 Q100 74 90 66 Z" fill={CREAM} {...line(3)} />
          </g>
        </g>
      </g>

      <path d={hoseD} fill="none" stroke={INK} strokeWidth={open ? 33 + Math.abs(pulse) : 25} strokeLinejoin="round" />
      <path d={hoseD} fill="none" stroke={CREAM} strokeWidth={open ? 26 + Math.abs(pulse) : 18} strokeLinejoin="round" />
      <path d={hoseD} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="7 9" opacity="0.4" />

      <g transform={`translate(30 ${f1(hy)})`}>
        <rect x="-4" y="-17" width="14" height="34" rx="3" fill={ORANGE} stroke={INK} strokeWidth="3" />
        <path d="M-4 -8 L10 -8 M-4 8 L10 8" fill="none" stroke={INK} strokeWidth="2.4" />
      </g>

      <g transform="translate(214 198) rotate(-8)">
        <rect x="-6" y="-17" width="14" height="34" rx="3" fill={ORANGE} stroke={INK} strokeWidth="3" />
        <path d="M8 -15 L54 -10 L54 10 L8 15 Z" transform="translate(4 4)" fill={INK} />
        <path d="M8 -15 L54 -10 L54 10 L8 15 Z" fill={ORANGE} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        {/* the flared mouth: big enough to hold the stroke plus its ink shadow, which start inside it */}
        <path d="M52 -12 L64 -15 L64 15 L52 12 Z" fill={ORANGE} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <ellipse cx="63" cy="0" rx="3.5" ry="12" fill={INK} />
        <rect x="23" y="-24" width="7" height="14" fill={ORANGE} stroke={INK} strokeWidth="3" />
        <g transform={`rotate(${wheel.toFixed(1)} 26 -28)`}>
          <circle cx="26" cy="-28" r="13" fill={CREAM} stroke={INK} strokeWidth="3.5" />
          <path d="M26 -39 L26 -17 M15 -28 L37 -28" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <circle cx="26" cy="-28" r="3.5" fill={INK} />
        </g>
      </g>

      {open && (
        <>
          <circle cx={f1(284 + f * 16)} cy={f1(184 - f * 12)} r="5" fill={ORANGE} stroke={INK} strokeWidth="2" />
          <circle cx={f1(280 + g * 20)} cy={f1(176 - g * 8)} r="3.5" fill={ORANGE} stroke={INK} strokeWidth="2" />
        </>
      )}

      <path d={armsD} fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <path d={armsD} fill="none" stroke={SAND} strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
      {[h1, h2].map(([x, y], i) => (
        <g key={i}>
          <circle cx={f1(x)} cy={f1(y)} r="10.5" fill={ORANGE} stroke={INK} strokeWidth="3" />
          <circle cx={f1(x)} cy={f1(y)} r="7.5" fill={INK} />
        </g>
      ))}

      {open ? (
        <>
          <path d={drop(218, 110 + Math.sin(t * 6) * 2)} fill="#FFFFFF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M154 78 L150 62 M172 74 L172 56 M190 78 L196 62" fill="none" stroke={ORANGE} strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d={drop(218, 110 + Math.sin(t * 6) * 2)} fill="#FFFFFF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d={drop(230, 132 + Math.sin(t * 6 + 2) * 2)} fill="#FFFFFF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M248 150 Q254 140 252 132 M264 156 Q274 150 276 142" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------------
   Ice cream gnome, 260 × 250: the fire hose gnome taking a break on the contact card's top edge (y 178).
   Pose 0–0.3 he has just sat down with a big "phew"; 0.3+ he swings his legs and licks his ice cream.
------------------------------------------------------------------------------------------------ */
export const CHILL = { w: 260, h: 250, edge: 178 };

export function ChillGnome({ poseRef, className, style }) {
  const [rootRef, { t, pose }] = useGnomeClock(poseRef);
  const phew = pose < 0.3;
  const lk = phew ? 0 : Math.max(0, Math.sin(t * 2.6)); // licking cycle
  const licking = lk > 0.55;
  const sw = phew ? 0 : Math.sin(t * 4) * 9;
  const foot = (x0, s) => [x0 + s, 228 - Math.abs(s) * 0.4];
  const F1 = foot(78, sw), F2 = foot(122, -sw);
  const leg = (x0, F) => `M${x0} 190 Q${f1(x0 + (F[0] - x0) * 0.3)} 208 ${f1(F[0])} ${f1(F[1] - 6)}`;
  const legs = `${leg(82, F1)} ${leg(118, F2)}`;
  const cuffs = `M${f1(F1[0] - 1)} ${f1(F1[1] - 16)} L${f1(F1[0])} ${f1(F1[1] - 9)} M${f1(F2[0] + 1)} ${f1(F2[1] - 16)} L${f1(F2[0])} ${f1(F2[1] - 9)}`;
  const H = [150 - lk * 12, 150 + lk * 4]; // the cone hand comes up to his mouth to lick
  const armsD = `M128 142 Q${f1((128 + H[0]) / 2 + 8)} ${f1((142 + H[1]) / 2 + 10)} ${f1(H[0])} ${f1(H[1])} M70 146 Q56 162 54 178`;
  const heartT = (t * 0.7) % 1;
  const hx = 176 + Math.sin(heartT * 7) * 4, hy = 70 - heartT * 40;
  const HELMET = "M62 92 Q60 40 100 36 Q140 40 138 92 Q100 80 62 92 Z";
  const BAND = "M68 158 Q100 167 132 158";
  const glove = (x, y) => (<><circle cx={x} cy={y} r="10" fill={ORANGE} stroke={INK} strokeWidth="3" /><circle cx={x} cy={y} r="7" fill={INK} /></>);
  const brow = "M78 86 Q86 81 94 85 M106 85 Q114 81 122 86";

  return (
    <svg ref={rootRef} className={className} style={{ overflow: "visible", ...style }} viewBox="0 0 260 250" aria-hidden="true">
      <g transform={`translate(30 ${phew ? 0 : f1(Math.sin(t * 2) * 0.8)})`}>
        <path d={legs} fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
        <path d={legs} fill="none" stroke={SAND} strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={cuffs} fill="none" stroke={ORANGE} strokeWidth="9.5" />
        <ellipse cx={f1(F1[0] - 4)} cy={f1(F1[1])} rx="14" ry="8" transform={`rotate(${f1(sw * 1.2)} ${f1(F1[0] - 4)} ${f1(F1[1])})`} fill={INK} stroke={ORANGE} strokeWidth="2.5" />
        <ellipse cx={f1(F2[0] + 4)} cy={f1(F2[1])} rx="14" ry="8" transform={`rotate(${f1(-sw * 1.2)} ${f1(F2[0] + 4)} ${f1(F2[1])})`} fill={INK} stroke={ORANGE} strokeWidth="2.5" />

        <path d="M66 152 Q62 182 84 182 L116 182 Q138 182 134 152 Q132 128 100 128 Q68 128 66 152 Z" fill={SAND} {...line()} />
        <path d={BAND} fill="none" stroke={INK} strokeWidth="9" />
        <path d={BAND} fill="none" stroke={ORANGE} strokeWidth="5.5" />
        <path d={BAND} fill="none" stroke={CREAM} strokeWidth="1.6" />
        <ellipse cx="82" cy="184" rx="15" ry="12" fill={SAND} {...line()} />
        <ellipse cx="118" cy="184" rx="15" ry="12" fill={SAND} {...line()} />
        <path d="M74 181 Q82 176 90 181 M110 181 Q118 176 126 181" fill="none" {...line(2)} opacity="0.35" />

        <ellipse cx="64" cy="104" rx="8" ry="11" fill={SKIN} {...line()} />
        <ellipse cx="136" cy="104" rx="8" ry="11" fill={SKIN} {...line()} />
        <ellipse cx="100" cy="104" rx="35" ry="31" fill={SKIN} {...line()} />
        <ellipse cx="78" cy="117" rx="8" ry="5" fill={ORANGE} opacity="0.45" />
        <ellipse cx="122" cy="117" rx="8" ry="5" fill={ORANGE} opacity="0.45" />
        {phew ? (
          <>
            <path d="M78 86 Q86 82 94 86 M106 86 Q114 82 122 86" fill="none" {...line(3)} />
            <path d="M79 101 L93 101 M107 101 L121 101" fill="none" {...line(3.2)} />
          </>
        ) : licking ? (
          <>
            <path d={brow} fill="none" {...line(3)} />
            <path d="M78 103 Q86 95 94 103 M106 103 Q114 95 122 103" fill="none" {...line(3.2)} />
          </>
        ) : (
          <>
            <path d={brow} fill="none" {...line(3)} />
            <ellipse cx="86" cy="100" rx="8.5" ry="10" fill="#FFFFFF" {...line(3)} />
            <ellipse cx="114" cy="100" rx="8.5" ry="10" fill="#FFFFFF" {...line(3)} />
            <circle cx="90" cy="100" r="5.5" fill={INK} />
            <circle cx="118" cy="100" r="5.5" fill={INK} />
            <circle cx="91.5" cy="97.5" r="2" fill="#FFFFFF" />
            <circle cx="119.5" cy="97.5" r="2" fill="#FFFFFF" />
          </>
        )}
        <Beard />
        {phew ? <ellipse cx="100" cy="136" rx="6" ry="7" fill={INK} /> : licking ? (
          <>
            <path d="M90 131 Q100 142 110 131 Z" fill={INK} {...line(2.5)} />
            <path d="M104 134 Q126 126 136 132 Q130 142 106 140 Z" fill="#FF8A6B" {...line(2.4)} />
          </>
        ) : <SmileMouth />}
        <MoustacheNose />
        <g transform="translate(0 -10) rotate(-12 100 90)">
          <path d={HELMET} transform="translate(4 4)" fill={INK} />
          <path d={HELMET} fill={ORANGE} {...line()} />
          <path d="M100 37 L100 82" fill="none" {...line(2.6)} opacity="0.4" />
          <path d="M134 84 Q152 88 158 98 Q154 104 146 100 Q140 94 132 92 Z" fill={ORANGE} {...line()} />
          <path d="M56 88 Q100 74 144 88 Q148 96 138 96 Q100 84 62 96 Q52 94 56 88 Z" fill={ORANGE} {...line()} />
          <path d="M88 46 L112 46 L110 66 Q100 74 90 66 Z" fill={CREAM} {...line(3)} />
        </g>

        <g transform={`translate(${f1(-lk * 12)} ${f1(lk * 4)}) rotate(${f1(-lk * 10)} 158 154)`}>
          <g transform="translate(14 16)">
            <path d="M134 102 L154 102 L144 138 Z" fill="#E8C9A0" {...line(3)} />
            <path d="M138 110 L150 110 M140 118 L148 118 M137 104 L145 130 M151 104 L143 130" fill="none" stroke={INK} strokeWidth="1.6" opacity="0.45" />
            <circle cx="144" cy="96" r="12" transform="translate(3 3)" fill={INK} />
            <circle cx="144" cy="96" r="12" fill={ORANGE} stroke={INK} strokeWidth="3" />
            <circle cx="144" cy="82" r="10" fill={CREAM} stroke={INK} strokeWidth="3" />
            <path d="M150 104 Q152 112 149 115 Q146 112 148 104 Z" fill={ORANGE} stroke={INK} strokeWidth="2" />
            <circle cx="140" cy="79" r="2.5" fill="#FFFFFF" />
            <circle cx="144" cy="72" r="3" fill={ORANGE} stroke={INK} strokeWidth="2" />
          </g>
        </g>

        <path d={armsD} fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
        <path d={armsD} fill="none" stroke={SAND} strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
        {glove(f1(H[0]), f1(H[1]))}
        {glove(54, 178)}

        {phew ? (
          <>
            <path d="M150 132 q10 -4 18 2 M152 142 q12 0 20 6" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            <path d="M150 60 q7 14 0 19 q-7 -5 0 -19z" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          </>
        ) : heartT < 0.8 && (
          <path d={`M${f1(hx)} ${f1(hy + 8)} c-8 -6 -10 -11 -6 -14 c3 -2 5 0 6 2 c1 -2 3 -4 6 -2 c4 3 2 8 -6 14 z`} fill={ORANGE} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        )}
      </g>
    </svg>
  );
}

// The short fire-hose stub the services line runs into at the left edge (90 × 40, mouth centred at 62, 20).
export function HoseStub({ fed, className, style }) {
  const d = "M-40 21 C0 21 30 20 58 20";
  return (
    <svg className={className} style={{ overflow: "visible", ...style }} viewBox="0 0 90 40" aria-hidden="true">
      <path d={d} fill="none" stroke={INK} strokeWidth="25" />
      <path d={d} fill="none" stroke={CREAM} strokeWidth="18" />
      <path d={d} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="7 9" opacity="0.4" />
      {fed && <ellipse className="hose-blob" cx="50" cy="20" rx="15" ry="18" fill={ORANGE} stroke={INK} strokeWidth="3" />}
      <g transform="translate(58 20)">
        <rect x="-4" y="-17" width="14" height="34" rx="3" fill={ORANGE} stroke={INK} strokeWidth="3" />
        <path d="M-4 -8 L10 -8 M-4 8 L10 8" fill="none" stroke={INK} strokeWidth="2.4" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------------
   Peek gnome: just hat, eyes and nose over the bottom rim of the floating navbar. His eyes follow the
   cursor and he ducks when it gets close. Shown and hidden by CSS (navbar2.css).
------------------------------------------------------------------------------------------------ */
export function PeekGnome() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current, bar = el.closest(".navbar");
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let raf = 0, x = 0, y = 0;
    const look = () => {
      raf = 0;
      if (!bar.classList.contains("is-scrolled")) return;
      const r = el.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.7);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 60);
      el.style.setProperty("--lx", `${f1((dx / d) * 4.5 * k)}px`);
      el.style.setProperty("--ly", `${f1((dy / d) * 4.5 * k)}px`);
      el.toggleAttribute("data-duck", d < 75);
    };
    const onMove = (e) => { x = e.clientX; y = e.clientY; raf ||= requestAnimationFrame(look); };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={ref} className="peek" aria-hidden="true">
      <div className="peek-window">
      <svg className="peek-head" viewBox="55 0 90 135">
        <HeadBase />
        <path d="M76 87 Q85 82 93 87 M107 87 Q115 82 124 87" fill="none" {...line(3)} />
        <g className="peek-eyes">
          {[86, 114].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="100" rx="9.5" ry="11" fill="#FFFFFF" {...line(3)} />
              <g className="peek-pupil">
                <circle cx={x} cy="101" r="5" fill={INK} />
                <circle cx={x + 2} cy="99" r="1.8" fill="#FFFFFF" />
              </g>
            </g>
          ))}
        </g>
        <MoustacheNose />
        <path d="M66 80 Q62 44 90 24 Q104 14 100 2 Q120 10 122 32 Q138 52 134 80 Z" fill={ORANGE} {...line()} />
        <rect x="60" y="72" width="80" height="18" rx="9" fill={ORANGE} {...line()} />
        <path d="M74 74 L74 88 M87 73 L87 89 M100 73 L100 89 M113 73 L113 89 M126 74 L126 88" fill="none" {...line(2)} opacity="0.3" />
      </svg>
      </div>
      {/* mittens holding the rim */}
      <span className="peek-hand peek-hand--l" />
      <span className="peek-hand peek-hand--r" />
    </div>
  );
}

/* Rope gnome for the page transition: a still drawing (no clock, no listeners), side-on, gripping the rope with
   both hands and wrapping his legs round it. Rope and gnome are two layers with the same box, so PageTransition can
   drop the rope first and send him down it afterwards. The rope's end sits at the top of the box. */
const Leg = ({ d }) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth="25" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#2B2B2B" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
  </>
);
const Boot = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M-10 -12 L8 -12 L9 0 Q24 1 23 10 Q22 15 14 15 L-10 15 Z" fill="#7A4A24" {...line(3.5)} />
    <path d="M-10 -5 L8 -5" {...line(2.5)} />
  </g>
);

// the twist: one short slanted stroke every few units, all in a single path
const TWIST = Array.from({ length: 250 }, (_, i) => `M44 ${-i * 12}l8 -9`).join("");

export function RopeGnome({ className }) {
  const rope = "M48 -3000 L48 0";
  return (
    <>
    <svg className="pt-rope" viewBox="0 0 160 230">
      <path d={rope} stroke={INK} strokeWidth="12" strokeLinecap="round" />
      <path d={rope} stroke="#E6AE62" strokeWidth="7" strokeLinecap="round" />
      <path d={TWIST} stroke="#8A5A2B" strokeWidth="3" strokeLinecap="round" />
    </svg>
    <svg className={className} viewBox="0 0 160 230">
      {/* drawn facing right, then flipped: he hangs on the right of the rope */}
      <g transform="translate(160 0) scale(-1 1)">
      {/* far leg */}
      <Leg d="M78 166 Q126 146 136 168 L124 190" />
      <Boot x={121} y={196} r={14} />
      {/* reaching arm, behind the head */}
      <Arms d="M84 126 Q140 104 118 48" />
      {/* coat and belt */}
      <path d="M58 112 Q36 144 40 180 Q66 198 104 178 Q116 142 96 114 Z" fill="#2B2B2B" {...line()} />
      <path d="M43 160 Q74 170 108 154" fill="none" stroke={ORANGE} strokeWidth="9" />
      <rect x="86" y="154" width="15" height="14" rx="3" transform="rotate(-14 93 161)" fill="#E6AE62" {...line(2.5)} />
      {/* head, tipped toward the rope */}
      <g transform="translate(70 76) rotate(12) scale(0.9) translate(-100 -104)">
        <HeadBase />
        <path d="M76 101 Q86 92 95 100 M105 100 Q114 92 124 101" fill="none" {...line(3.5)} />
        <Beard />
        <SmileMouth />
        <MoustacheNose />
        <path d="M66 80 Q58 46 72 28 Q82 14 52 10 Q92 -6 112 24 Q134 46 134 80 Z" fill={ORANGE} {...line()} />
        <rect x="60" y="72" width="80" height="18" rx="9" fill={ORANGE} {...line()} />
      </g>
      <Hand x={117} y={46} />
      {/* near leg and arm, wrapped round the rope */}
      <Leg d="M62 176 Q104 176 122 190 L104 208" />
      <Boot x={101} y={214} r={20} />
      <Arms d="M62 130 Q66 162 112 122" />
      <Hand x={116} y={119} />
      {/* he's on the move */}
      <path d="M26 146 Q22 158 28 168 M14 152 Q10 160 14 168" fill="none" {...line(3)} />
      </g>
    </svg>
    </>
  );
}
