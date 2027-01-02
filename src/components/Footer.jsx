import { links } from '../data/story.js'

export default function Footer({ goTo }) {
  return (
    <footer>
      <p suppressHydrationWarning>© {new Date().getFullYear()} Agents Infinite</p>
      <nav aria-label="Footer">
        {links.map(([name, href]) => <a key={name} href={href}>{name}</a>)}
        <a href="#top" onClick={goTo?.(0)}>Back to top</a>
      </nav>
    </footer>
  )
}
