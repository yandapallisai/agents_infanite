// All page text, and when each scene caption appears. Times (s) are shared with the 3D timelines in three/world.js.
export const EMAIL = 'contactus@agentsinfinite.com'

// How far to scroll for each part: [scene time, scroll distance]. Scenes with more to read get more distance.
const MAP = [[0, 0], [0.9, 0.8], [1.26, 3.8], [2.3, 4.8], [3.4, 6.8], [5.7, 8.5], [7.7, 10.1], [9.5, 11.3]]
const convert = (x, from, to) => { let i = 1; while (i < MAP.length - 1 && x > MAP[i][from]) i++; const a = MAP[i - 1], b = MAP[i]; return a[to] + ((x - a[from]) / (b[from] - a[from])) * (b[to] - a[to]) }
export const toScroll = (s) => convert(s, 0, 1)
export const toStory = (r) => convert(r, 1, 0)
export const SCROLL_END = MAP[MAP.length - 1][1]

export const hero = {
  lead: 'The next evolution of autonomous AI systems.',
  text: 'AI agents that think, learn and adapt, and work alongside your people.',
}

// Shown on the robot's screen, in the same order as the four rooms in three/tv.js. `tint` is the colour of the robot doing the job.
export const industries = [
  { name: 'Fintech and banking', tint: 'sky', text: 'Fraud detection, automated compliance and financial services tailored to each customer.' },
  { name: 'Healthcare and life sciences', tint: 'aqua', text: 'Medical insights, compliance support and better tools for patient care.' },
  { name: 'Retail and commerce', tint: 'pink', text: 'Demand forecasting, product recommendations and a smoother customer experience.' },
  { name: 'Government and security', tint: 'yellow', text: 'Law enforcement analytics, digital forensics and secure automation.' },
]
const IND = { from: 0.92, to: 1.24 }
export const industryAt = (s) => Math.min(3, Math.max(0, Math.floor(((s - IND.from) / (IND.to - IND.from)) * 4)))
export const industryTime = (i) => IND.from + ((i + 0.5) / 4) * (IND.to - IND.from)

export const chapters = [
  { look: 'side work', in: [2.05, 2.35], out: [2.9, 2.96], title: 'From automation to intelligence.', text: 'We go further than automating single tasks. We design connected AI systems that scale, tune themselves and help your business grow in real time.' },
  { look: 'side work', in: [2.97, 3.05], out: [3.45, 3.65], title: 'Intelligence at enterprise scale.', text: 'Orchestration, decision-making and predictive analytics, run by agents that share the work.' },
  { look: 'side', in: [3.95, 4.4], out: [5, 5.4], title: 'Beyond automation.', text: 'Autonomous agents that evolve, optimize and work with your team to untangle complex processes.' },
  { look: 'cross', in: [6.3, 6.7], out: [7.4, 7.8], title: 'AI and human synergy.', text: 'Intelligent copilots that enhance human expertise, not replace it.' },
  { look: 'end', in: [8.3, 8.8], out: [98, 99], title: 'Limitless possibilities.', text: 'AgentsInfinite stands for the potential of AI agents to transform how we work, innovate and solve problems.' },
]

export const services = [
  { name: 'AI strategy', text: 'See where AI agents fit your business, and plan the first steps with an AI architect.' },
  { name: 'AI training', text: 'Help your leaders and teams work with AI, together with our sister company Aimegos.' },
  { name: 'Custom AI tools', text: 'Copilots and autonomous agents built around the way your business already works.' },
]
export const topics = ['Free test drive', ...services.map((s) => s.name), 'Early access', 'Something else']

export const principles = [
  ['Governance', 'Oversight is built in from the start.'],
  ['Transparency', 'People can see what the AI does.'],
  ['Compliance', 'Systems are prepared for regulation.'],
  ['Fairness', 'Designed to be fair and inclusive.'],
]

export const founder = {
  name: 'Vamsi Kethu',
  role: 'Founder and AI Architect',
  line: 'Tech meets human ingenuity.',
  years: '16+',
  sectors: 'years in IT and automation, across finance, banking, insurance, retail and the federal sector',
  skills: [
    ['AI and machine learning', 'Scalable solutions for business automation, predictive analytics and digital transformation.'],
    ['DevOps and automation', 'Workflows built with Microsoft Power Platform, Copilot Studio and Azure AI.'],
    ['Generative AI', 'Business solutions that use models such as GPT-4o, Llama 2 and DALL-E.'],
    ['Compliance and security', 'AI that is secure, ethical and ready for regulation.'],
  ],
  links: [['LinkedIn', 'https://www.linkedin.com/in/vamsikethu/'], ['GitHub', 'https://github.com/AiMegos-AgentsInfinite/vamsi-github.io']],
}

export const menu = [['Home', '#top'], ['Industries', '#industries'], ['Services', '#services'], ['About', 'about.html'], ['Articles', 'articles.html']]
export const links = [
  ['Aimegos AI', 'https://aimegos.com/'], ...founder.links,
  ['Privacy', 'https://agentsinfinite.com/privacy-policy/'], ['Terms of service', 'https://agentsinfinite.com/terms-of-service/'],
]
