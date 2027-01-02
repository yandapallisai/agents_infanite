import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import About from './pages/About.jsx'
import Articles from './pages/Articles.jsx'
import Article from './pages/Article.jsx'
import { articles } from './data/articles.js'

const pages = { 'index.html': <App />, 'about.html': <About />, 'articles.html': <Articles />, ...Object.fromEntries(articles.map((a) => [a.page, <Article key={a.id} id={a.id} />])) }
export const render = (file) => renderToString(<StrictMode>{pages[file]}</StrictMode>)
