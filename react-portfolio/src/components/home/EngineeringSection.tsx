import { Link } from 'react-router-dom';
import { craftPath } from '../../content/craft';
import { ENGINEERING, type EngineeringItem } from '../../content/engineering';
import '../../styles/engineering.css';

/*
  ENGINEERING AND TOOLS (Laura, 10 Dic 2026): plugins, MCP y skills que Laura construye para su flujo.
  Datos en src/content/engineering.ts. Tarjetas de texto con miniatura opcional; la tarjeta entera es el enlace.
  Si la lista está vacía, la sección no se pinta.
*/

function Card({ item }: { item: EngineeringItem }) {
  const body = (
    <>
      {item.image && (
        <span className="eng-card__media"><img src={item.image} alt={item.alt ?? ''} loading="lazy" /></span>
      )}
      <span className="eng-card__kind kicker">{item.kind}</span>
      <h3 className="eng-card__title h-m">{item.title}</h3>
      <p className="eng-card__text body">{item.text}</p>
      <p className="eng-card__tools mono-s muted">{item.tools}</p>
    </>
  );
  if (item.project) {
    return <Link to={craftPath(item.project)} className="eng-card" data-cursor={item.cursor ?? 'Explore the process'}>{body}</Link>;
  }
  if (item.href) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className="eng-card" data-cursor={item.cursor ?? 'Open it'}>
        {body}<span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return <div className="eng-card">{body}</div>;
}

export default function EngineeringSection() {
  if (!ENGINEERING.length) return null;
  return (
    <section id="engineering" className="section section--dark is-dark" aria-labelledby="engineering-title">
      <div className="container stack gap-48">
        <div className="sec-head">
          <div className="sec-head__main">
            <h2 id="engineering-title" className="h-xl">Engineering and tools</h2>
          </div>
        </div>
        <ul className="eng-grid">
          {ENGINEERING.map((item) => <li key={item.id}><Card item={item} /></li>)}
        </ul>
      </div>
    </section>
  );
}
