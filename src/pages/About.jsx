import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Stage from '../components/Stage.jsx'
import { founder } from '../data/story.js'
import { traits, vision } from '../data/about.js'

const Facts = ({ items }) => <dl>{items.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>

export default function About() {
  return (
    <>
      <Nav page="about" />
      <main id="top">
        <Stage />
        <div id="sheet">
          <section className="duo">
            <div><h2>{vision.title}</h2><p className="years"><b>{founder.years}</b><span>{founder.sectors}</span></p></div>
            <div className="copy">
              {vision.text.map((t) => <p key={t}>{t}</p>)}
              <p className="out">{founder.links.map(([name, href]) => <a key={name} className="more" href={href}>{name}</a>)}</p>
            </div>
          </section>
          <section className="duo"><h2>Why Vamsi?</h2><Facts items={traits} /></section>
          <section className="duo"><h2>Key expertise.</h2><Facts items={founder.skills} /></section>
          <section className="duo last"><h2>Let’s start a conversation.</h2><div className="copy"><p>Tell us what you would like AI to do for your business.</p><a className="btn" href="./#contact">Contact us</a></div></section>
        </div>
      </main>
      <Footer />
    </>
  )
}
