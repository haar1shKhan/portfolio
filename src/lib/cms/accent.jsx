// Headings mark their highlighted word(s) with *stars*: "Let's make it *unforgettable.*"
// splitAccent gives the parts so each component can wrap the accent in the element it already uses.
export function splitAccent(text = "") {
  const m = String(text).match(/^([\s\S]*?)\*([^*]+)\*([\s\S]*)$/);
  if (!m) return { lead: String(text), accent: "", tail: "" };
  return { lead: m[1].trim(), accent: m[2], tail: m[3].trim() };
}

// Renders lead <Tag>accent</Tag> tail with single spaces between the parts that exist.
export function Accent({ text, as = "em", className }) {
  const Tag = as;
  const { lead, accent, tail } = splitAccent(text);
  if (!accent) return lead;
  // "What I *do*." keeps the full stop tight against the accent, as the site has it.
  const tight = /^[.,!?;:]/.test(tail);
  return (
    <>
      {lead && `${lead} `}
      <Tag className={className}>{accent}</Tag>
      {tail && (tight ? tail : ` ${tail}`)}
    </>
  );
}

export const plainText = (text = "") => String(text).replace(/\*/g, "");
