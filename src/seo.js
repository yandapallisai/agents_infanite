// What search engines and link previews read about each page. vite.config.js puts it into the HTML.
import { EMAIL, founder, hero, services } from './data/story.js'
import { certificates } from './data/about.js'
import { articles } from './data/articles.js'

// The public address, ending in a slash. Change only this line when the site moves to its own domain.
export const SITE = 'https://yandapallisai.github.io/agents_infanite/'
const NAME = 'Agents Infinite', ORG = `${SITE}#organization`, PERSON = `${SITE}about.html#vamsi-kethu`

const organization = {
  '@type': 'Organization', '@id': ORG, name: NAME, alternateName: 'AgentsInfinite', url: SITE, email: EMAIL,
  logo: `${SITE}logo.png`, slogan: 'Where Vision Meets Velocity', description: `${hero.lead} ${hero.text}`,
  founder: { '@id': PERSON }, sameAs: ['https://agentsinfinite.com/'],
}
const person = {
  '@type': 'Person', '@id': PERSON, name: founder.name, jobTitle: founder.role, url: `${SITE}about.html`, image: `${SITE}about/portrait.webp`,
  worksFor: { '@id': ORG }, sameAs: founder.links.map(([, href]) => href), knowsAbout: founder.skills.map(([name]) => name),
}
const website = { '@type': 'WebSite', '@id': `${SITE}#website`, url: SITE, name: NAME, inLanguage: 'en', publisher: { '@id': ORG } }
const trail = (...steps) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', ''], ...steps].map(([name, file], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + file })) })
const story = (a) => ({ '@type': 'Article', '@id': `${SITE}${a.page}#article`, headline: a.title, url: SITE + a.page, mainEntityOfPage: SITE + a.page, isBasedOn: a.href, image: `${SITE}articles/${a.file}.webp`, datePublished: a.iso, articleSection: a.topic, description: a.text, author: { '@id': PERSON }, publisher: { '@id': ORG } })

export const pages = {
  'index.html': {
    path: '', share: 'share/home.jpg', shareAlt: 'Where Vision Meets Velocity, next to a robot whose screen shows agents at work in four industries',
    title: 'Agents Infinite | AI agents and automation for business',
    description: 'Agents Infinite builds AI agents, copilots and custom AI tools for banking, healthcare, retail and government, with AI strategy and training for your team.',
    data: [{ ...organization, makesOffer: services.map(({ name, text }) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description: text, provider: { '@id': ORG } } })) }, website, person],
  },
  'about.html': {
    path: 'about.html', share: 'share/about.jpg', shareAlt: 'Vamsi Kethu drawn in small particles, surrounded by badges', type: 'profile',
    title: 'Vamsi Kethu, AI Architect and founder | Agents Infinite',
    description: 'Meet Vamsi Kethu, founder and AI Architect of Agents Infinite: 16+ years in IT and automation, Microsoft-certified, and focused on responsible AI.',
    data: [
      { '@type': 'ProfilePage', url: `${SITE}about.html`, isPartOf: { '@id': website['@id'] }, mainEntity: { ...person, hasCredential: certificates.map(({ name }) => ({ '@type': 'EducationalOccupationalCredential', name })) } },
      organization, trail(['About', 'about.html']),
    ],
  },
  'articles.html': {
    path: 'articles.html', share: 'share/home.jpg', shareAlt: 'Where Vision Meets Velocity, next to a robot whose screen shows agents at work in four industries',
    title: 'Articles on generative AI and work | Agents Infinite',
    description: 'Articles by Vamsi Kethu: how to test generative AI models, from BLEU and ROUGE scores to load tests, and how to balance AI with human connection at work.',
    data: [
      { '@type': 'CollectionPage', url: `${SITE}articles.html`, name: 'Articles and resources', isPartOf: { '@id': website['@id'] }, hasPart: articles.map(story) },
      person, organization, trail(['Articles', 'articles.html']),
    ],
  },
  ...Object.fromEntries(articles.map((a) => [a.page, {
    path: a.page, share: a.share, shareAlt: a.alt, type: 'article', title: a.seoTitle, description: a.seoText,
    data: [{ ...story(a), isPartOf: { '@id': website['@id'] } }, person, organization, trail(['Articles', 'articles.html'], [a.title, a.page])],
  }])),
}

const meta = (key, name, content) => ({ tag: 'meta', attrs: { [key]: name, content }, injectTo: 'head' })

// the <head> tags of one page, in the form Vite expects
export function headTags(file) {
  const p = pages[file]; if (!p) return []
  const url = SITE + p.path, picture = SITE + p.share
  return [
    { tag: 'title', children: p.title, injectTo: 'head' },
    meta('name', 'description', p.description),
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1'),
    { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
    meta('property', 'og:type', p.type ?? 'website'), meta('property', 'og:site_name', NAME), meta('property', 'og:locale', 'en_US'),
    meta('property', 'og:title', p.title), meta('property', 'og:description', p.description), meta('property', 'og:url', url),
    meta('property', 'og:image', picture), meta('property', 'og:image:width', '1200'), meta('property', 'og:image:height', '630'), meta('property', 'og:image:alt', p.shareAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify({ '@context': 'https://schema.org', '@graph': p.data }).replace(/</g, '\\u003c'), injectTo: 'head' },
  ]
}
