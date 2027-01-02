// Everything the About page says and shows, and when each part of its opening animation happens (in seconds).
export const TIMES = {
  gather: 1.5, // the particles leave the infinity symbol and form the portrait
  certificates: 4.2, certificateEvery: 0.8,
  logos: 8.6, logoEvery: 0.4,
  settled: 13, spotlight: 2.6, // afterwards one certificate at a time steps forward
}

// `file` is the picture in public/about
export const certificates = [
  { file: 'trainer', name: 'Microsoft Certified Trainer' },
  { file: 'power-platform', name: 'Microsoft Certified: Power Platform Solutions Architect Expert' },
  { file: 'azure-ai', name: 'Microsoft Certified: Azure AI Fundamentals' },
  { file: 'industry-leader', name: 'Microsoft AI Industry Leader' },
  { file: 'make', name: 'Make Academy: Intermediate' },
]
export const challenge = 'Multicloud DevOps and AI Challenge'
export const logos = [
  { file: 'openai', name: 'OpenAI' }, { file: 'terraform', name: 'Terraform' }, { file: 'aws', name: 'Amazon Web Services' }, { file: 'docker', name: 'Docker' },
  { file: 'google-cloud', name: 'Google Cloud' }, { file: 'azure', name: 'Microsoft Azure' }, { file: 'claude', name: 'Anthropic Claude' }, { file: 'kubernetes', name: 'Kubernetes' },
]

export const vision = {
  title: 'A future built on responsible AI.',
  text: [
    'As Head of Automation and AI at Aimegos, Vamsi leads AI projects that put efficiency, ethics and impact first. His work ranges from large-scale enterprise automation to process optimization with AI.',
    'He connects open-source innovation with enterprise AI platforms, so businesses become more resilient, creative and ready for the future.',
  ],
}
export const traits = [
  ['AI visionary', 'Microsoft AI-certified, with expertise in generative AI, large language models and responsible AI frameworks.'],
  ['Automation specialist', 'Focused on DevOps, cloud-based AI and automation frameworks.'],
  ['Ethical AI advocate', 'Designs AI systems that put fairness, inclusivity and transparency first.'],
]
