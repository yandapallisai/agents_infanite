import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Split from '../components/Split.jsx'
import TilePicture from '../components/TilePicture.jsx'
import useReady from '../hooks/useReady.js'
import { articles } from '../data/articles.js'
import balance from '../data/balance.js'
import testing from '../data/testing.js'
import { founder } from '../data/story.js'

const full = { testing, balance } // the whole text of each article

function Block({ block: [kind, a, b, caption, width, height] }) {
  if (kind === 'h3' || kind === 'h4') { const H = kind; return <H>{a}</H> }
  if (kind === 'group') return <h3 className="group">{a}</h3>
  if (kind === 'ul') return <ul>{a.map((t) => <li key={t}>{t}</li>)}</ul>
  if (kind === 'label') return <p><b>{a}:</b> {b}</p>
  if (kind === 'img') { const src = `${import.meta.env.BASE_URL}articles/${a}.webp`; return <figure><a href={src} aria-label={`Open the picture: ${b}`}><img src={src} alt={b} width={width} height={height} loading="lazy" /></a>{caption && <figcaption>{caption}</figcaption>}</figure> }
  if (kind === 'link') return <p>{a}<a href={caption}>{b}</a>{width}</p>
  return <p className={kind === 'p' ? undefined : kind}>{a}</p>
}

// One article on its own page. The HTML file names it in <body data-article>.
export default function Article({ id }) {
  useReady()
  const a = articles.find((x) => x.id === id), next = articles[(articles.indexOf(a) + 1) % articles.length]
  return (
    <>
      <Nav page="articles" />
      <main id="top" className="full">
        <article>
          <header className="who">
            <p className="meta">{a.topic}, <time dateTime={a.iso}>{a.date}</time></p>
            <Split as="h1">{a.title}</Split>
            <p className="line">By <a href="about.html">{founder.name}</a>, {founder.role} of Agents Infinite.</p>
          </header>
          <TilePicture src={`${import.meta.env.BASE_URL}articles/${a.file}.webp`} alt={a.alt} first />
          {full[id].map(({ title, blocks }) => (
            <section className="part whole" key={title}><h2>{title}</h2><div>{blocks.map((b, i) => <Block key={i} block={b} />)}</div></section>
          ))}
          <p className="source"><a className="more" href="articles.html">All articles</a></p>
        </article>
        <section className="talkto"><h2>Next: {next.title}</h2><a className="btn" href={next.page}>Read more<span className="sr">: {next.title}</span></a></section>
      </main>
      <Footer />
    </>
  )
}
