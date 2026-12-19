// Small drawings of each section type, in the site's colours, for the section picker and the section list.
const C = { ink: "#1A1A1A", cream: "#F5F0E8", sand: "#E8E0D0", orange: "#FF4D00", line: "rgba(26,26,26,.35)" };
const bar = (x, y, w, h = 4, fill = C.ink, r = 2) => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />;
const lines = (x, y, w, n, gap = 7) => <g>{Array.from({ length: n }, (_, i) => <g key={i}>{bar(x, y + i * gap, i === n - 1 ? w * 0.6 : w, 3, C.line)}</g>)}</g>;

const DRAW = {
  hero: <>
    <rect width="160" height="100" fill={C.sand} />
    {bar(14, 26, 30, 9, C.orange)}{bar(48, 26, 40, 9)}{lines(14, 44, 60, 2)}
    {bar(14, 62, 24, 9, C.orange, 3)}{bar(42, 62, 24, 9, C.cream, 3)}
    <path d="M100 90 A34 34 0 0 1 152 90 Z" fill={C.orange} /><circle cx="126" cy="62" r="17" fill={C.cream} stroke={C.ink} strokeWidth="2" />
  </>,
  aboutIntro: <>
    {bar(18, 16, 124, 7)}{bar(18, 28, 70, 7)}{bar(92, 28, 26, 7, C.orange)}
    <rect x="18" y="46" width="52" height="40" rx="4" fill={C.sand} stroke={C.ink} strokeWidth="1.5" />
    {lines(80, 50, 60, 2)}{[0, 1, 2].map((i) => <g key={i}>{bar(80 + i * 22, 70, 16, 9, C.ink)}</g>)}
  </>,
  servicesShowcase: <>
    <rect width="160" height="100" fill={C.sand} />{bar(50, 12, 60, 7)}
    <path d="M20 30 C60 50 100 20 140 45 S80 80 30 85" stroke={C.orange} strokeWidth="4" fill="none" />
    {[[18, 36], [92, 52]].map(([x, y]) => <rect key={x} x={x} y={y} width="50" height="30" rx="4" fill={C.cream} stroke={C.ink} strokeWidth="1.5" />)}
  </>,
  projectsShowcase: <>
    <path d="M0 60 C30 20 60 90 90 50 S140 30 160 55" stroke={C.orange} strokeWidth="6" fill="none" />
    {[[14, 26], [62, 50], [110, 22]].map(([x, y]) => <rect key={x} x={x} y={y} width="38" height="26" rx="3" fill={C.sand} stroke={C.ink} strokeWidth="1.5" />)}
    {bar(110, 80, 40, 6)}
  </>,
  process: <>
    <rect width="160" height="100" fill={C.ink} /><path d="M0 70 Q40 55 80 68 T160 62 V100 H0Z" fill={C.orange} />
    <text x="16" y="48" fill={C.cream} fontSize="26" fontWeight="700" fontFamily="sans-serif">03</text>
    {bar(16, 56, 40, 5, C.orange)}<rect x="96" y="20" width="48" height="34" rx="4" fill="none" stroke={C.cream} strokeWidth="1.5" />
  </>,
  caseStudiesShowcase: <>{bar(16, 14, 60, 7)}{[0, 1, 2].map((i) => <g key={i}>{bar(16, 34 + i * 20, 10, 4, C.orange)}{bar(32, 33 + i * 20, 80, 6)}<line x1="16" x2="144" y1={46 + i * 20} y2={46 + i * 20} stroke={C.line} /></g>)}</>,
  testimonials: <><rect width="160" height="100" fill={C.orange} /><text x="16" y="44" fontSize="40" fontFamily="serif" fill={C.ink}>“</text>{lines(22, 46, 116, 3, 9)}{bar(22, 78, 36, 5)}</>,
  contact: <>
    <rect x="16" y="14" width="128" height="72" rx="8" fill={C.ink} />
    {bar(28, 28, 60, 7, C.cream)}{bar(92, 28, 34, 7, C.orange)}{lines(28, 44, 80, 1)}{bar(28, 58, 46, 11, C.orange, 4)}
  </>,
  pageHeader: <>{bar(16, 18, 24, 4, C.orange)}{bar(16, 30, 90, 12)}{bar(16, 46, 56, 12)}{bar(76, 46, 30, 12, C.orange)}{lines(16, 68, 100, 2)}</>,
  text: <>{bar(16, 22, 40, 8)}{lines(70, 22, 74, 6)}<line x1="16" x2="144" y1="12" y2="12" stroke={C.line} /></>,
  list: <>{bar(16, 22, 40, 8)}{[0, 1, 2, 3].map((i) => <g key={i}>{bar(70, 22 + i * 15, 34, 4)}{bar(112, 22 + i * 15, 30, 4)}<line x1="70" x2="144" y1={30 + i * 15} y2={30 + i * 15} stroke={C.line} /></g>)}</>,
  steps: <>{bar(16, 22, 40, 8)}{[0, 1, 2, 3].map((i) => <g key={i}><text x="70" y={28 + i * 16} fontSize="7" fill={C.line} fontFamily="sans-serif">0{i + 1}</text>{bar(84, 22 + i * 16, 56, 6)}</g>)}</>,
  timeline: <>{bar(16, 22, 40, 8)}{[0, 1, 2].map((i) => <g key={i}>{bar(70, 22 + i * 20, 18, 7, C.orange)}{bar(94, 23 + i * 20, 50, 4, C.line)}</g>)}</>,
  faq: <>{bar(16, 22, 40, 8)}{[0, 1, 2, 3].map((i) => <g key={i}>{bar(70, 22 + i * 16, 60, 5)}<text x="138" y={28 + i * 16} fontSize="9" fill={C.orange} fontFamily="sans-serif">+</text></g>)}</>,
  image: <><rect x="12" y="14" width="136" height="72" rx="4" fill={C.sand} stroke={C.ink} strokeWidth="1.5" /><path d="M12 72 L52 46 L82 66 L106 52 L148 76" stroke={C.ink} strokeWidth="1.5" fill="none" /><circle cx="118" cy="34" r="7" fill={C.orange} /></>,
  serviceIndex: <>{[0, 1, 2, 3].map((i) => <g key={i}><text x="14" y={26 + i * 20} fontSize="7" fill={C.line} fontFamily="sans-serif">0{i + 1}</text>{bar(32, 18 + i * 20, 70, 9)}{bar(122, 21 + i * 20, 24, 3, C.line)}<line x1="14" x2="146" y1={31 + i * 20} y2={31 + i * 20} stroke={C.line} /></g>)}</>,
  projectCards: <>{bar(14, 12, 50, 7)}{[0, 1, 2].map((i) => <g key={i}><rect x={14 + i * 46} y="28" width="40" height="28" rx="2" fill={C.sand} stroke={C.ink} strokeWidth="1.2" />{bar(14 + i * 46, 62, 18, 3, C.line)}{bar(14 + i * 46, 70, 34, 6)}</g>)}</>,
  caseStudyList: <>{bar(14, 12, 50, 7)}{[0, 1, 2].map((i) => <g key={i}>{bar(14, 34 + i * 20, 10, 4, C.line)}{bar(32, 32 + i * 20, 76, 8)}{bar(122, 34 + i * 20, 24, 3, C.orange)}</g>)}</>,
  projectsExplorer: <>{[[10, 12, 44, 30], [64, 6, 50, 34], [122, 20, 34, 26], [20, 54, 40, 30], [72, 50, 48, 36], [128, 60, 28, 26]].map(([x, y, w, h]) => <rect key={x + "" + y} x={x} y={y} width={w} height={h} rx="3" fill={C.sand} stroke={C.ink} strokeWidth="1.2" />)}<circle cx="96" cy="44" r="6" fill={C.orange} /></>,
};

export default function SectionThumb({ type }) {
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="160" height="100" fill={C.cream} />
      {DRAW[type]}
    </svg>
  );
}
