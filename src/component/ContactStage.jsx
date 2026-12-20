"use client";
// The contact page: the AI crew is building the enquiry form as a billboard, and posts the letter when it's sent.
import { useState } from "react";
import EnquiryForm from "./EnquiryForm";
import ContactDetails from "./ContactDetails";
import { SceneClaude, SceneChatgpt, SceneGemini } from "./Gnomes";
import { whatsappLink } from "../lib/cms/links";
import "../styles/contact-page.css";

// Who speaks, and what they say, as the visitor moves through the form.
const SCRIPT = {
  idle: { claude: "Hold still… last bolt.", chatgpt: "Um… just three little boxes.", gemini: "Ooh, a new project?!" },
  name: { chatgpt: "Nice to meet you. Writing it down." },
  email: { claude: "Check it twice. I'd hate to lose you to a typo." },
  message: { gemini: "Tell us everything! Messy is fine." },
  done: { claude: "Logged. Indexed. Filed!", chatgpt: "We'll write back shortly…", gemini: "It's in the mail! …mind the paint." },
};

const Actor = ({ who, step, children }) => {
  const say = SCRIPT[step]?.[who];
  return (
    <div className={`sc-actor sc-actor--${who}`}>
      {say && <p key={say} className="sc-say" aria-hidden="true">{say}</p>}
      {children}
    </div>
  );
};

// ground props: tool box, mailbox (its flag goes up once the letter is in) and the paint pot Gemini kicked over
const Props = () => (
  <>
    <svg className="sc-prop sc-mail" viewBox="0 0 100 130" aria-hidden="true">
      <rect x="44" y="60" width="12" height="70" fill="#E6AE62" stroke="#1A1A1A" strokeWidth="3" />
      <path d="M12 66 V36 q0 -24 26 -24 h26 q24 0 24 24 v30 z" fill="#FF4D00" stroke="#1A1A1A" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M12 36 q0 -24 26 -24 q24 0 24 24 v30" fill="none" stroke="#1A1A1A" strokeWidth="3" />
      <rect x="22" y="36" width="30" height="7" rx="3.5" fill="#1A1A1A" />
      <g className="sc-flag"><path d="M76 48 V8 h20 l-6 8 6 8 h-20" fill="#F5F0E8" stroke="#1A1A1A" strokeWidth="3" strokeLinejoin="round" /></g>
    </svg>
    <svg className="sc-prop sc-tools" viewBox="0 0 90 60" aria-hidden="true">
      <path d="M30 22 v-10 h30 v10" fill="none" stroke="#1A1A1A" strokeWidth="5" />
      <path d="M22 22 l-4 -14 M64 22 l8 -16" fill="none" stroke="#1A1A1A" strokeWidth="6" strokeLinecap="round" />
      <rect x="6" y="22" width="78" height="35" rx="5" fill="#D97757" stroke="#1A1A1A" strokeWidth="3.5" />
      <path d="M6 34 h78" stroke="#1A1A1A" strokeWidth="3" />
      <rect x="39" y="29" width="12" height="11" rx="2" fill="#F5F0E8" stroke="#1A1A1A" strokeWidth="2.5" />
    </svg>
    <svg className="sc-prop sc-spill" viewBox="0 0 150 56" aria-hidden="true">
      <path d="M8 52 q4 -14 30 -11 q10 -12 34 -5 q20 -3 22 16 z" fill="#FF4D00" stroke="#1A1A1A" strokeWidth="3" strokeLinejoin="round" />
      <g transform="rotate(70 108 34)">
        <rect x="92" y="14" width="32" height="40" rx="4" fill="#E8E0D0" stroke="#1A1A1A" strokeWidth="3.5" />
        <path d="M92 24 h32" stroke="#1A1A1A" strokeWidth="2.5" />
        <ellipse cx="108" cy="14" rx="16" ry="5" fill="#FF4D00" stroke="#1A1A1A" strokeWidth="3" />
      </g>
    </svg>
  </>
);

export default function ContactStage({ site }) {
  const [step, setStep] = useState("idle");
  return (
    <div className="pg cp">
      <header className="cp-head">
        <span className="pg-eyebrow">Contact</span>
        <h1>Let&apos;s build the thing you keep <em>thinking about</em>.</h1>
        <p className="pg-lead">Send a few lines. No long brief, no sales pitch. I&apos;ll get back to you shortly.</p>
      </header>
      <div className={`sc${step === "done" ? " is-sent" : ""}`}>
        <div className="sc-board">
          <Actor who="chatgpt" step={step}><SceneChatgpt /></Actor>
          <EnquiryForm id="page" onStep={setStep} />
          <Actor who="claude" step={step}><SceneClaude /></Actor>
          {/* what Gemini's swing hangs from: a wooden crane standing on the ground, a pulley for each rope */}
          <div className="sc-crane" aria-hidden="true"><i className="sc-post" /><i className="sc-brace" /><i className="sc-beam" /><i className="sc-pulley" /><i className="sc-pulley" /></div>
          <Actor who="gemini" step={step}><SceneGemini /></Actor>
          {step === "done" && <span className="sc-letter" aria-hidden="true">✉</span>}
        </div>
        <Props />
      </div>
      <p className="cp-alt"><a href={whatsappLink(site)} target="_blank" rel="noreferrer">Rather chat? Message me on WhatsApp →</a></p>
      <ContactDetails />
    </div>
  );
}
