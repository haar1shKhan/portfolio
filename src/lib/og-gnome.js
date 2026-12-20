// The waving ChatGPT gnome (the words helper) with a letter, as a plain SVG string, for generated share pictures (same parts as Gnomes.jsx).
import { LOGOS } from "./ai-logos";

const GREEN = "#5F9683";
const INK = "#1A1A1A", ORANGE = "#FF4D00", CREAM = "#F5F0E8", SKIN = "#F7D5BF", NOSE = "#F2B094";
const s = `stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"`;
const arm = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${CREAM}" stroke-width="9.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GREEN}" stroke-width="9.5" stroke-dasharray="4 6"/>`;
const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="${SKIN}" ${s}/>`;
const HAT = "M66 80 Q62 44 90 24 Q104 14 100 2 Q120 10 122 32 Q138 52 134 80 Z";

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 -6 170 200" width="510" height="600">
<ellipse cx="82" cy="182" rx="15" ry="8" fill="${INK}" ${s}/><ellipse cx="118" cy="182" rx="15" ry="8" fill="${INK}" ${s}/>
<path d="M70 152 Q68 184 86 180 L114 180 Q132 184 130 152 Q130 128 100 128 Q70 128 70 152 Z" fill="${GREEN}" ${s}/>
${arm("M72 140 Q44 134 40 98")}${hand(39, 93)}
<path d="M24 78 q-4 10 0 18 M38 70 q10 -6 18 0" fill="none" ${s}/>
<ellipse cx="64" cy="104" rx="8" ry="11" fill="${SKIN}" ${s}/><ellipse cx="136" cy="104" rx="8" ry="11" fill="${SKIN}" ${s}/>
<ellipse cx="100" cy="104" rx="35" ry="31" fill="${SKIN}" ${s}/>
<ellipse cx="78" cy="117" rx="7" ry="4.5" fill="${ORANGE}" opacity="0.35"/><ellipse cx="122" cy="117" rx="7" ry="4.5" fill="${ORANGE}" opacity="0.35"/>
<path d="M78 90 Q86 89 93 83 M107 83 Q114 89 122 90" fill="none" ${s}/>
<ellipse cx="86" cy="100" rx="8.5" ry="10" fill="#FFFFFF" ${s}/><ellipse cx="114" cy="100" rx="8.5" ry="10" fill="#FFFFFF" ${s}/>
<circle cx="87" cy="102" r="5.5" fill="${INK}"/><circle cx="113" cy="102" r="5.5" fill="${INK}"/><circle cx="89" cy="99" r="2" fill="#FFFFFF"/><circle cx="115" cy="99" r="2" fill="#FFFFFF"/>
<path d="M66 110 Q58 126 67 138 Q60 152 75 158 Q77 172 91 168 Q100 178 109 168 Q123 172 125 158 Q140 152 133 138 Q142 126 134 110 Q126 124 113 122 Q100 130 87 122 Q74 124 66 110 Z" fill="#FFFFFF" ${s}/>
<path d="M91 136 q4.5 -4 9 0 t9 0" fill="none" ${s}/>
<path d="M82 124 Q91 116 100 122 Q109 116 118 124 Q109 131 100 126 Q91 131 82 124 Z" fill="#FFFFFF" ${s}/>
<ellipse cx="100" cy="114" rx="10.5" ry="8.5" fill="${NOSE}" ${s}/>
<path d="M60 104 Q56 58 100 54 Q144 58 140 104" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><rect x="52" y="90" width="20" height="30" rx="9" fill="#2B2B2B" ${s}/><rect x="59" y="97" width="6" height="16" rx="3" fill="${GREEN}"/><rect x="128" y="90" width="20" height="30" rx="9" fill="#2B2B2B" ${s}/><rect x="135" y="97" width="6" height="16" rx="3" fill="${GREEN}"/>
<path d="${HAT}" transform="translate(4 4)" fill="${INK}"/><path d="${HAT}" fill="${GREEN}" ${s}/>
<rect x="60" y="72" width="80" height="20" rx="10" fill="${GREEN}" ${s}/>
<circle cx="101" cy="51" r="18" fill="${CREAM}" ${s}/><path d="${LOGOS.chatgpt}" fill="${GREEN}" transform="translate(89 39)"/>
${arm("M128 142 Q156 152 156 140")}
<g transform="rotate(-8 156 140)"><rect x="130" y="120" width="54" height="38" rx="4" fill="#FFFFFF" ${s}/><path d="M131 122 L157 142 L183 122" fill="none" ${s}/></g>
${hand(152, 156)}
</svg>`;

export const GNOME_URI = `data:image/svg+xml;base64,${Buffer.from(SVG).toString("base64")}`;
