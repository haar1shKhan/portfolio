// Line illustrations for the six process stages. Every stroke has pathLength=1 so CSS can "draw" it
// (see .pa in process.css); filled accents fade in. Colours come from --fg / --accent of the stage.
const A = {
  discover: (
    <>
      <rect className="pa" pathLength="1" style={{ "--i": 0 }} x="60" y="46" width="190" height="230" rx="14" />
      <path className="pa" pathLength="1" style={{ "--i": 1 }} d="M90 92h90M90 122h130M90 152h110M90 182h60" />
      <circle className="pa pa-acc" pathLength="1" style={{ "--i": 3 }} cx="238" cy="170" r="66" />
      <path className="pa pa-acc" pathLength="1" style={{ "--i": 4 }} d="M286 218l52 52" strokeWidth="9" />
      <path className="pa" pathLength="1" style={{ "--i": 5 }} d="M212 170a26 26 0 0 1 26-26M238 196a26 26 0 0 0 26-26" />
      <circle className="pf" style={{ "--i": 6 }} cx="238" cy="170" r="7" />
    </>
  ),
  define: (
    <>
      <rect className="pa pa-acc" pathLength="1" style={{ "--i": 0 }} x="150" y="34" width="100" height="46" rx="10" />
      <path className="pa" pathLength="1" style={{ "--i": 1 }} d="M200 80v28M200 108H80v32M200 108h120v32M200 108v32" />
      <rect className="pa" pathLength="1" style={{ "--i": 2 }} x="40" y="140" width="80" height="46" rx="10" />
      <rect className="pa" pathLength="1" style={{ "--i": 3 }} x="160" y="140" width="80" height="46" rx="10" />
      <rect className="pa" pathLength="1" style={{ "--i": 4 }} x="280" y="140" width="80" height="46" rx="10" />
      <path className="pa" pathLength="1" style={{ "--i": 5 }} d="M200 186v28M200 214h-40v26M200 214h40v26" />
      <rect className="pa" pathLength="1" style={{ "--i": 6 }} x="124" y="240" width="72" height="40" rx="9" />
      <rect className="pa" pathLength="1" style={{ "--i": 7 }} x="204" y="240" width="72" height="40" rx="9" />
    </>
  ),
  design: (
    <>
      <path className="pa pa-acc" pathLength="1" style={{ "--i": 0 }} d="M56 250C100 40 300 40 344 250" strokeWidth="4" />
      <path className="pa" pathLength="1" style={{ "--i": 2 }} d="M56 250L96 112M344 250L304 112" strokeDasharray="0" />
      <circle className="pa" pathLength="1" style={{ "--i": 3 }} cx="56" cy="250" r="9" />
      <circle className="pa" pathLength="1" style={{ "--i": 3 }} cx="344" cy="250" r="9" />
      <rect className="pa" pathLength="1" style={{ "--i": 4 }} x="88" y="104" width="16" height="16" />
      <rect className="pa" pathLength="1" style={{ "--i": 4 }} x="296" y="104" width="16" height="16" />
      <circle className="pf" style={{ "--i": 5 }} cx="200" cy="140" r="24" />
      <path className="pa" pathLength="1" style={{ "--i": 6 }} d="M120 290h160" />
    </>
  ),
  develop: (
    <>
      <rect className="pa" pathLength="1" style={{ "--i": 0 }} x="48" y="46" width="304" height="228" rx="16" />
      <path className="pa" pathLength="1" style={{ "--i": 1 }} d="M48 86h304" />
      <circle className="pf" style={{ "--i": 2 }} cx="74" cy="66" r="5" />
      <circle className="pf" style={{ "--i": 2 }} cx="94" cy="66" r="5" />
      <circle className="pf" style={{ "--i": 2 }} cx="114" cy="66" r="5" />
      <path className="pa pa-acc" pathLength="1" style={{ "--i": 3 }} d="M146 140l-44 40 44 40" strokeWidth="6" />
      <path className="pa pa-acc" pathLength="1" style={{ "--i": 3 }} d="M254 140l44 40-44 40" strokeWidth="6" />
      <path className="pa" pathLength="1" style={{ "--i": 5 }} d="M218 128l-36 104" strokeWidth="5" />
    </>
  ),
  refine: (
    <>
      <rect className="pa" pathLength="1" style={{ "--i": 0 }} x="56" y="40" width="30" height="30" rx="8" />
      <path className="pa pa-acc" pathLength="1" style={{ "--i": 1 }} d="M63 55l7 7 12-14" strokeWidth="5" />
      <path className="pa" pathLength="1" style={{ "--i": 2 }} d="M108 55h236" />
      <rect className="pa" pathLength="1" style={{ "--i": 3 }} x="56" y="92" width="30" height="30" rx="8" />
      <path className="pa pa-acc" pathLength="1" style={{ "--i": 4 }} d="M63 107l7 7 12-14" strokeWidth="5" />
      <path className="pa" pathLength="1" style={{ "--i": 5 }} d="M108 107h180" />
      <rect className="pa" pathLength="1" style={{ "--i": 6 }} x="56" y="144" width="30" height="30" rx="8" />
      <path className="pa" pathLength="1" style={{ "--i": 7 }} d="M108 159h210" />
      <path className="pa" pathLength="1" style={{ "--i": 8 }} d="M56 290h288M56 290V204" />
      <path className="pa pa-acc" pathLength="1" style={{ "--i": 9 }} d="M64 280C110 270 130 250 168 252S230 236 262 226 320 210 340 196" strokeWidth="4" />
      <circle className="pf" style={{ "--i": 10 }} cx="340" cy="196" r="8" />
    </>
  ),
  deliver: (
    <>
      <path className="pa" pathLength="1" style={{ "--i": 0 }} d="M200 36C252 78 258 160 244 214H156C142 160 148 78 200 36z" />
      <circle className="pa pa-acc" pathLength="1" style={{ "--i": 2 }} cx="200" cy="112" r="22" />
      <path className="pa" pathLength="1" style={{ "--i": 3 }} d="M156 176l-40 50 44-8M244 176l40 50-44-8" />
      <path className="pa pa-acc" pathLength="1" style={{ "--i": 4 }} d="M176 232c4 34 20 52 24 56 4-4 20-22 24-56" strokeWidth="5" />
      <path className="pa" pathLength="1" style={{ "--i": 5 }} d="M70 90v22M59 101h22M326 60v22M315 71h22M310 190v18M301 199h18" />
      <path className="pa" pathLength="1" style={{ "--i": 6 }} d="M96 296h208" />
    </>
  ),
};

export default function ProcessArt({ name }) {
  if (!A[name]) return null;
  return (
    <svg className="pw-art" viewBox="0 0 400 320" fill="none" stroke="currentColor" strokeWidth="3"
      strokeLinecap="round" strokeLinejoin="round" role="presentation" aria-hidden="true" focusable="false">
      {A[name]}
    </svg>
  );
}
