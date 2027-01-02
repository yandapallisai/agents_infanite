import { useEffect } from 'react'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Split from '../components/Split.jsx'
import TilePicture from '../components/TilePicture.jsx'
import { articles } from '../data/articles.js'
import { founder } from '../data/story.js'

export default function Articles() {
  useEffect(() => {
    let live = true
    document.fonts.load('600 40px "Unbounded Variable"').catch(() => {}).then(() => {
      if (!live) return
      document.body.classList.add('ready'); document.getElementById(location.hash.slice(1))?.scrollIntoView() // the page is drawn after the browser looked for the #link
    })
    return () => { live = false; document.body.classList.remove('ready') }
  }, [])
  return (
    <>
      <Nav page="articles" />
      <main id="top" className="reading">
        <header className="who">
          <Split as="h1">Articles and resources.</Split>
          <p className="line">{founder.line} Written by <a href="about.html">{founder.name}</a>, {founder.role} of Agents Infinite.</p>
        </header>
        {articles.map((a) => (
          <article key={a.id} id={a.id}>
            <TilePicture src={`${import.meta.env.BASE_URL}articles/${a.file}.webp`} alt={a.alt} />
            <div className="copy">
              <p className="meta">{a.topic}, {a.date}</p>
              <h2>{a.title}</h2>
              <p>{a.text}</p>
              <a className="btn" href={a.href}>Read the article</a>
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
