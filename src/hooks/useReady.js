import { useEffect } from 'react'

// Lets the heading rise into place once its font has loaded.
export default function useReady() {
  useEffect(() => {
    let live = true
    document.fonts.load('600 40px "Unbounded Variable"').catch(() => {}).then(() => {
      if (!live) return
      document.body.classList.add('ready'); document.getElementById(location.hash.slice(1))?.scrollIntoView() // the page is drawn after the browser looked for the #link
    })
    return () => { live = false; document.body.classList.remove('ready') }
  }, [])
}
