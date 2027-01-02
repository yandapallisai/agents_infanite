import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Split from '../components/Split.jsx'
import TilePicture from '../components/TilePicture.jsx'
import useReady from '../hooks/useReady.js'
import { articles } from '../data/articles.js'
import { founder } from '../data/story.js'

export default function Articles() {
  useReady()
  return (
    <>
      <Nav page="articles" />
      <main id="top" className="reading">
        <header className="who">
          <Split as="h1">Articles and resources.</Split>
          <p className="line">{founder.line} Written by <a href="about.html">{founder.name}</a>, {founder.role} of Agents Infinite.</p>
        </header>
        {articles.map((a, i) => (
          <article key={a.id} id={a.id}>
            <TilePicture src={`${import.meta.env.BASE_URL}articles/${a.file}.webp`} alt={a.alt} first={i === 0} />
            <div className="copy">
              <p className="meta">{a.topic}, <time dateTime={a.iso}>{a.date}</time></p>
              <h2><a href={a.page}>{a.title}</a></h2>
              <p>{a.text}</p>
              <a className="btn" href={a.page}>Read more<span className="sr">: {a.title}</span></a>
            </div>
            <div className="points"><h3>{a.lead}</h3><dl>{a.points.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl></div>
          </article>
        ))}
        <section className="talkto"><h2>Curious what AI can do for your business?</h2><a className="btn" href="./#contact">Contact us</a></section>
      </main>
      <Footer />
    </>
  )
}
