import PageShell from "../../component/PageShell";
import Icon from "../../component/Icons";
import Contact from "../../component/Contact2";
import { Prose } from "../../component/PageBits";
import { aboutPage as a } from "../../data";
import "../../styles/pages.css";

export const metadata = { title: a.seo.title, description: a.seo.description };

export default function AboutPage() {
  return (
    <PageShell>
      <div className="pg">
        <header className="pg-hero ab-grid">
          <div>
            <span className="pg-eyebrow">{a.eyebrow}</span>
            <h1>{a.heading}</h1>
            <p className="pg-lead">{a.intro}</p>
          </div>
          {a.portrait && <img src={a.portrait} alt={a.portraitAlt} />}
        </header>

        {a.philosophy?.text && (
          <section className="pg-block"><h2 className="pg-h2">{a.philosophy.heading}</h2><p className="ab-quote">{a.philosophy.text}</p></section>
        )}
        {a.whatWeDo?.length > 0 && (
          <section className="pg-block"><h2 className="pg-h2">What I do</h2>
            <ul className="pg-list">{a.whatWeDo.map((w) => <li key={w}><Icon label={w} />{w}</li>)}</ul></section>
        )}
        {a.approach?.text && <section className="pg-block"><h2 className="pg-h2">{a.approach.heading}</h2><Prose text={a.approach.text} /></section>}
        {a.capabilities?.length > 0 && (
          <section className="pg-block"><h2 className="pg-h2">Toolkit</h2>
            <ul className="ab-tags">{a.capabilities.map((c) => <li key={c}><Icon label={c} size={18} />{c}</li>)}</ul></section>
        )}
        {a.milestones?.length > 0 && (
          <section className="pg-block"><h2 className="pg-h2">Milestones</h2>
            <ul className="ab-time">{a.milestones.map((m) => <li key={m.year + m.text}><strong>{m.year}</strong><span>{m.text}</span></li>)}</ul></section>
        )}
      </div>
      <Contact />
    </PageShell>
  );
}
