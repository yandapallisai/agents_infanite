import { articles } from '../data/articles.js'
import { founder, principles, services } from '../data/story.js'

// Who the company is and what it offers; sits between the 3D scenes and the contact section.
export default function Info({ ask }) {
  return (
    <div id="sheet">
      <section id="services">
        <h2>How we can help.</h2>
        <ul className="offers">
          {services.map(({ name, text }) => (
            <li key={name}><h3>{name}</h3><p>{text}</p><a className="more" href="#contact" onClick={ask(name)}>Ask about {name}</a></li>
          ))}
        </ul>
      </section>

      <section id="principles" className="duo">
        <h2>Responsible AI, secure by design.</h2>
        <dl>{principles.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
      </section>

      <section id="about" className="duo">
        <div><h2>{founder.name}</h2><p className="role">{founder.role}</p></div>
        <div className="copy">
          <p className="years"><b>{founder.years}</b><span>{founder.sectors}</span></p>
          <a className="more" href="about.html">More about Vamsi</a>
        </div>
      </section>

      <section id="articles">
        <h2>Articles and resources.</h2>
        <ul className="rows">
          {articles.map(({ id, title, topic, date }) => <li key={id}><h3><a href={`articles.html#${id}`}>{title}</a></h3><p className="meta">{topic}, {date}</p></li>)}
        </ul>
      </section>
    </div>
  )
}
