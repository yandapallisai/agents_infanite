# Agents Infinite website

A company website with 3D scenes, built with React, Three.js and Vite.

- `npm install`, then `npm run dev` to work on it, `npm run build` to create the `dist` folder for hosting.
- `src/seo.js`: titles, descriptions, sharing pictures and structured data for search engines, and `SITE`, the public address. **Change `SITE` when the site moves to another domain.**
- `scripts/prerender.mjs`: the last step of `npm run build`; writes the page text into the HTML and creates `sitemap.xml`, `robots.txt` and `404.html`. Always build with `npm run build`, not `vite build`.
- `src/data/story.js`: all page text, the menu, and when each scene caption appears.
- `src/components/Info.jsx` lays out services, principles, founder and articles. `Contact.jsx` prepares an email to the company; there is no server.
- `about.html`, `src/pages/About.jsx`: the About page. `src/data/about.js` holds its text, pictures and the timing of its opening animation; `src/three/portrait.js` draws the particle portrait and the logos around it.
- `articles.html`, `src/pages/Articles.jsx`: the Articles page. Each article also has its own page, drawn by `src/pages/Article.jsx`. To add one: its summary in `src/data/articles.js`, its full text in a file like `src/data/testing.js` (add it to `full` in `Article.jsx`), its picture in `public/articles`, a 1200x630 picture in `public/share`, and a copy of `testing-generative-ai-models.html` with its own file name and `data-article`.
- `src/components/`: the React components. `Scene.jsx` mounts the 3D world.
- `src/hooks/useStory.js`: smooth scrolling and the one animation loop.
- `src/three/`: the Three.js code. `world.js` holds the scene timelines, `tv.js` the hero robot and the workshop on its screen, `robots.js` the walker and rover robots, `bots.js` the blocky team in space, `screens.js` the twelve live screens around it, `road.js` the infinity road, `person.js` the people.
- `src/lib/palette.js`: the Fibonacci colour theme. Change `SEED` here and `--h0` in `src/style.css` to shift every colour at once.
