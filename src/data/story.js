// All story text and timing. Times are in scroll units, shared with the 3D timelines in three/world.js.
export const S_END = 9.5
// The paper chapter gets extra scroll distance so the bots have time to work.
const SLOW = { a: 2.6, b: 3.4, extra: 2.6 }
const rate = (SLOW.b - SLOW.a + SLOW.extra) / (SLOW.b - SLOW.a)
export const SCROLL_END = S_END + SLOW.extra
export const toScroll = (s) => s + Math.min(Math.max(s - SLOW.a, 0), SLOW.b - SLOW.a) * (rate - 1)
export const toStory = (r) => (r <= SLOW.a ? r : r < toScroll(SLOW.b) ? SLOW.a + (r - SLOW.a) / rate : r - SLOW.extra)
export const EMAIL = 'contactus@agentsinfinite.com'

export const chapters = [
  { id: 'story', look: 'first', in: [1, 1.45], out: [1.75, 2.05], split: 'words', title: 'It starts with one agent.' },
  { look: 'side work', in: [2.2, 2.85], out: [3.45, 3.8], split: 'words', title: 'Work gets lighter.', text: 'The agent calls for help. Many hands catch every loose page, carry it over and stack it in order.' },
  { look: 'side solve', in: [3.95, 4.5], out: [5, 5.4], split: 'words', title: 'Hard problems open up.', text: 'One agent can pull one thread. Many agents can undo the knot.' },
  { look: 'cross', in: [6.4, 6.9], out: [7.3, 7.7], split: 'words', title: 'And the way across appears.' },
  { look: 'end', in: [8.3, 8.9], out: [98, 99], split: 'chars', title: 'AgentsInfinite', text: 'The limitless possibilities of AI agents to transform how we work, innovate and solve problems.' },
]

export const values = [
  { name: 'Beyond automation', text: 'Autonomous agents that evolve, optimize and work alongside humans.' },
  { name: 'Intelligence at scale', text: 'Orchestration, decision-making and predictive analytics.' },
  { name: 'AI and human synergy', text: 'Copilots that enhance, not replace, human expertise.' },
  { name: 'Secure by design', text: 'Built-in governance, transparency and regulatory compliance.' },
]

export const links = [
  ['About', 'https://agentsinfinite.com/about-me/'], ['Articles', 'https://agentsinfinite.com/articles/'],
  ['Privacy', 'https://agentsinfinite.com/privacy-policy/'], ['Terms', 'https://agentsinfinite.com/terms-of-service/'],
  ['Aimegos AI', 'https://aimegos.com/'],
]
