import { useEffect, useState } from 'react'
import { menu } from '../data/story.js'

// On the home page `goTo` scrolls to a section; on other pages the same links lead back to the home page.
export default function Nav({ solid, goTo, page = 'home' }) {
  const [open, setOpen] = useState(false), [down, setDown] = useState(false)
  useEffect(() => {
    if (page === 'home') return
    const check = () => setDown(scrollY > innerHeight - 90)
    check(); addEventListener('scroll', check, { passive: true }); return () => removeEventListener('scroll', check)
  }, [page])
  const link = (to) => to.endsWith('.html') || page !== 'home' ? { href: to === '#top' ? './' : to.startsWith('#') ? `./${to}` : to, onClick: () => setOpen(false) } : { href: to, onClick: (e) => { setOpen(false); goTo(to)(e) } }
  return (
    <header id="nav" className={`${solid || down ? 'solid' : ''} ${open ? 'open' : ''}`} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <a className="logo" {...link('#top')} aria-label="Agents Infinite, home"><img src={`${import.meta.env.BASE_URL}logo.webp`} alt="Agents Infinite" width="400" height="130" /></a>
      <button type="button" className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="menu">
        {menu.map(([name, to]) => <a key={name} {...link(to)} aria-current={to === (page === 'home' ? '#top' : `${page}.html`) ? 'page' : undefined}>{name}</a>)}
        <a className="pill" {...link('#contact')}>Contact</a>
      </nav>
    </header>
  )
}
