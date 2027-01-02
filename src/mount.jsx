import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

// The built pages already contain their text, so React takes it over; the dev server starts from an empty page.
export function mount(page) {
  const root = document.getElementById('root'), app = <StrictMode>{page}</StrictMode>
  if (root.firstElementChild) hydrateRoot(root, app); else createRoot(root).render(app)
}
