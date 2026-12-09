import "../styles/home-sections.css";

// Two periods of a seamless wave (each period 1440 wide, same height/tangent at both ends) so the strip can loop forever.
const WAVE = "M0 120 L0 56 C240 0 480 0 720 56 C960 112 1200 112 1440 56 C1680 0 1920 0 2160 56 C2400 112 2640 112 2880 56 L2880 120 Z";
const WAVE_BACK = "M0 120 L0 70 C240 118 480 118 720 70 C960 22 1200 22 1440 70 C1680 118 1920 118 2160 70 C2400 22 2640 22 2880 70 L2880 120 Z";

// Flowing wave between two stacked sections: the next colour rolls up into the previous one.
export default function Bridge({ from, to }) {
  if (!from || !to || from === to) return null;
  return (
    <div aria-hidden="true" className="section-bridge" style={{ background: from }}>
      <svg className="wave wave-back" viewBox="0 0 2880 120" preserveAspectRatio="none"><path fill={to} fillOpacity="0.4" d={WAVE_BACK} /></svg>
      <svg className="wave wave-front" viewBox="0 0 2880 120" preserveAspectRatio="none"><path fill={to} d={WAVE} /></svg>
    </div>
  );
}
