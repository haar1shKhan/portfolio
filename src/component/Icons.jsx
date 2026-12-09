// Small stroke icons (currentColor). `Icon` picks one from a label such as "Web design" or "Next.js".
const P = {
  design: <><path d="M4 20l1-5L16 4l4 4L9 19l-5 1z" /><path d="M14 6l4 4" /></>,
  code: <><path d="M8 8l-5 4 5 4" /><path d="M16 8l5 4-5 4" /><path d="M14 5l-4 14" /></>,
  seo: <><circle cx="10" cy="10" r="6" /><path d="M14.5 14.5L20 20" /><path d="M7.5 12l2-2 1.5 1.5 2-3" /></>,
  shopify: <><path d="M6 8h12l1 12H5L6 8z" /><path d="M9 8V7a3 3 0 0 1 6 0v1" /></>,
  react: <><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /><circle cx="12" cy="12" r="1.4" /></>,
  next: <><circle cx="12" cy="12" r="9" /><path d="M9.5 16V8l6 8V8" /></>,
  gsap: <path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" />,
  responsive: <><rect x="2" y="5" width="14" height="10" rx="1.5" /><path d="M6 19h6M9 15v4" /><rect x="18" y="9" width="4" height="9" rx="1" /></>,
  spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />,
};

const RULES = [
  [/shopify|commerce|store/i, "shopify"], [/next/i, "next"], [/react/i, "react"], [/gsap|motion|anim/i, "gsap"],
  [/seo|search/i, "seo"], [/responsive|mobile/i, "responsive"], [/develop|code|front|back|html|css|java/i, "code"], [/design|ui|ux|brand/i, "design"],
];

export default function Icon({ label = "", size = 22, className = "" }) {
  const key = (RULES.find(([re]) => re.test(label)) || [null, "spark"])[1];
  return (
    <svg className={`ico ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {P[key]}
    </svg>
  );
}
