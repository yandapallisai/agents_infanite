// Runs after the two Vite builds (see "build" in package.json): writes every page's text into its HTML file,
// so search engines and link previews can read it without running the scripts, then adds the files crawlers look for.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { SITE, pages } from '../src/seo.js'

const OUT = 'node_modules/.prerender'
const { render } = await import(pathToFileURL(`${OUT}/prerender.js`))
const fonts = readdirSync('dist/assets').filter((f) => /^(onest|unbounded)-latin-wght.*\.woff2$/.test(f))
if (fonts.length !== 2) throw new Error(`Expected two main fonts, found ${fonts}`)
const preload = fonts.map((f) => `<link rel="preload" href="./assets/${f}" as="font" type="font/woff2" crossorigin>`).join('\n')

for (const file of Object.keys(pages)) {
  const html = readFileSync(`dist/${file}`, 'utf8'), empty = '<div id="root"></div>'
  if (!html.includes(empty)) throw new Error(`${file} has no empty #root`)
  const body = render(file); if (/(src|href)="\/[^/]/.test(body)) throw new Error(`${file} has an address that starts at the domain root`)
  writeFileSync(`dist/${file}`, html.replace(empty, () => `<div id="root">${body}</div>`).replace('</title>', () => `</title>\n${preload}`))
}
rmSync(OUT, { recursive: true })

const today = new Date().toISOString().slice(0, 10)
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.values(pages).map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`)
writeFileSync('dist/404.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found | Agents Infinite</title>
<meta name="robots" content="noindex">
<link rel="icon" href="${SITE}favicon.jpg">
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:start;gap:18px;padding:24px;background:#03080c;color:#fff;font:17px/1.55 system-ui,sans-serif}h1{margin:0;font-size:clamp(32px,6vw,60px);line-height:1.1}p{margin:0;color:#c3ccd8}a{color:#ffc219}nav{display:flex;gap:24px}</style>
</head>
<body>
<h1>This page does not exist.</h1>
<p>The address may have changed or been mistyped.</p>
<nav><a href="${SITE}">Home</a><a href="${SITE}about.html">About</a><a href="${SITE}articles.html">Articles</a></nav>
</body>
</html>
`)
console.log(`Prerendered ${Object.keys(pages).join(', ')}`)
