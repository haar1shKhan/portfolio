// "My AI crew": the three AI helpers as gnomes, each with a job. Words are edited in the admin (About page).
import { AiGnome } from "./Gnomes";
import { Accent } from "../lib/cms/accent";
import "../styles/ai-crew.css";

const NAMES = { claude: "Claude", chatgpt: "ChatGPT", gemini: "Gemini" };

export default function AiCrew({ d }) {
  const members = (d.members || []).filter((m) => NAMES[m.helper]);
  if (!members.length) return null;
  return (
    <section className="ai-crew">
      {d.heading && <h2 className="pg-h2"><Accent text={d.heading} /></h2>}
      {d.lead && <p className="ai-lead">{d.lead}</p>}
      <ul>
        {members.map((m, i) => (
          <li key={m.helper + i} className={`ai-card ai-card--${m.helper}`}>
            {m.says && <p className="ai-says">{m.says}</p>}
            <AiGnome helper={m.helper} />
            <h3>{NAMES[m.helper]}</h3>
            {m.role && <span className="ai-role">{m.role}</span>}
            {m.text && <p>{m.text}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
