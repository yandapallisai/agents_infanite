// The articles, with the summary that the Articles page shows. `file` is the picture in public/articles, `href` where the article first appeared.
// Each article has its own page: `page` is that HTML file, its full text is in `<id>.js` next to this file, `seoTitle`, `seoText` and `share` are what search engines and link previews show.
export const articles = [
  {
    id: 'testing', file: 'testing', topic: 'AI Tech', date: '22 October 2024', iso: '2024-10-22',
    title: 'Comprehensive testing strategies for Generative AI models',
    alt: 'A glowing brain between medical icons, next to a circular diagram of the steps for testing generative AI models',
    text: 'Generative AI is more than chat. Whether a model writes, draws or speaks, it needs its own tests before a business can rely on it. Vamsi sets out a practical path from the first goal to live monitoring.',
    lead: 'What it covers',
    points: [
      ['Set the goals', 'Decide what accuracy, performance and reliability mean for your use.'],
      ['Measure quality', 'Score the output with methods such as BLEU and ROUGE, and know their limits.'],
      ['Push the system', 'Check how it copes with load, stress and growth.'],
      ['Keep watching', 'Test every new version automatically and monitor it once it is live.'],
    ],
    page: 'testing-generative-ai-models.html', share: 'share/testing.jpg',
    seoTitle: 'How to test generative AI models | Agents Infinite',
    seoText: 'A practical path for testing generative AI models: set goals, score quality with BLEU and ROUGE, run load and stress tests, then monitor the live system.',
    href: 'https://agentsinfinite.com/comprehensive-testing-strategies-for-generative-ai-models/',
  },
  {
    id: 'balance', file: 'balance', topic: 'AI in Business', date: '22 October 2024', iso: '2024-10-22',
    title: 'Balancing Human Connection & AI in the Modern Workplace',
    alt: 'A person in a blue jacket touching an icon of scales in a row of AI, security and idea icons',
    text: 'Automation alone does not make a company successful; following through does. This article looks at how leaders can let AI handle the routine and still build trust in person.',
    lead: 'Main ideas',
    points: [
      ['Take the first step', 'Reaching out with a purpose opens doors.'],
      ['Automate the routine', 'Leave repetitive work to AI and keep time for strategy.'],
      ['Stay personal', 'Trust still grows through honest conversation.'],
      ['Make room to focus', 'Less noise leaves teams free to work together well.'],
    ],
    page: 'human-connection-and-ai-at-work.html', share: 'share/balance.jpg',
    seoTitle: 'Human connection and AI at work | Agents Infinite',
    seoText: 'How leaders can let AI handle routine work and still build trust in person: act with purpose, automate the routine, stay personal and make room to focus.',
    href: 'https://agentsinfinite.com/balancing-human-connection-ai-in-the-modern-workplace/',
  },
]
