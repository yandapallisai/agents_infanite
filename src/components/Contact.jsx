import { EMAIL, links, values } from '../data/story.js'

export default function Contact({ goTo }) {
  return (
    <section id="contact">
      <h2>Start with one agent.</h2>
      <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <div className="values">{values.map(({ name, text }) => <p key={name}><b>{name}</b>{text}</p>)}</div>
      <footer>
        {links.map(([name, href]) => <a key={name} href={href}>{name}</a>)}
        <a className="again" href="#top" onClick={goTo(0)}>Play it again</a>
      </footer>
    </section>
  )
}
