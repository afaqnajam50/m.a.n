export interface PortfolioProject {
  id: string;
  indexLabel: string;
  category: 'Web' | 'Software' | 'Portfolio';
  title: string;
  description: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  imageUrl?: string;
  isDatabase?: boolean;
}

export interface SkillItem {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  focus: string[];
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  deliverables: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  imageUrl?: string;
  href?: string;
  coverLabel?: string;
}

export const MEDIA_ASSETS = {
  videos: {
    hero: './assets/aistudio/Futuristic_digital_workspace_int__ecb55bcc_9aaed8e9.mp4',
    projects: './assets/aistudio/Software_developer_showcasing_di__0997c48d_f7cff15e.mp4',
    skills: './assets/aistudio/Futuristic_artificial_intelligen__5b79cfa9_e502ded4.mp4',
    about: './assets/aistudio/Futuristic_developer_workstation__e376d26b_8e8b0f3a.mp4',
    contact: './assets/aistudio/Digital_network_communication_an__4e10e86a_282f8d2a.mp4',
  },
  images: {
    profileFallback: './assets/aistudio/Gemini_Generated_Image_151mdb151mdb151m_b86aaa14.jpg',
  },
} as const;

export const SOCIAL_LINKS = {
  githubProfile: 'https://github.com/afaqnajam50',
  githubRepo: 'https://github.com/afaqnajam50/Build-with-M.A.N',
  canonicalUrl: 'https://afaqnajam50.github.io/Build-with-M.A.N/',
} as const;

export const HERO_CONTENT = {
  brand: 'Build with M.A.N',
  name: 'M.A.N',
  role: 'Web Developer & Software Builder',
  subtitle: 'Turning Ideas Into Digital Reality.',
  credentialsLine: 'Professional Web Developer · Software Developer · AI Enthusiast',
  lead: "I'm M.A.N, a young web developer who creates responsive websites and practical software. I combine AI tools with coding to turn ideas into working projects.",
  capabilities: ['Web Development', 'Software Projects', 'AI-assisted coding'],
  stats: [
    { key: 'projects', label: 'Projects' },
    { key: 'learning', value: '24/7', label: 'Learning' },
    { key: 'dedication', value: '100%', label: 'Dedication' },
  ],
};

export const ABOUT_PILLARS = [
  {
    index: '01',
    title: 'My approach',
    description:
      'I plan the goal, build the first version, test it, and improve the details until it works well on mobile and desktop.',
  },
  {
    index: '02',
    title: 'AI + coding',
    description:
      'I use AI as a helper, then review and fix the code so I can understand and improve the result.',
  },
  {
    index: '03',
    title: 'My goal',
    description:
      'Build real projects, learn from feedback, and help people and small businesses use technology.',
  },
];

export const SKILLS_LIST: SkillItem[] = [
  {
    id: 'web-dev',
    index: '01',
    category: 'Frontend & Web',
    title: 'Website Development',
    description: 'Responsive layouts, landing pages, portfolio sites and small-business websites.',
    focus: ['Responsive Design', 'Landing Pages', 'Small Business Sites'],
  },
  {
    id: 'html-css-js',
    index: '02',
    category: 'Core Stack',
    title: 'HTML, CSS & JavaScript',
    description: 'Page structure, styling, interactive elements and browser-based functionality.',
    focus: ['Semantic HTML', 'Modern CSS', 'Interactive JS'],
  },
  {
    id: 'database-basics',
    index: '03',
    category: 'Data & Storage',
    title: 'Database Basics',
    description: 'Learning to store and organize data for practical applications.',
    focus: ['Structured Tables', 'Supabase RLS', 'Record Organization'],
  },
  {
    id: 'software-tools',
    index: '04',
    category: 'Engineering',
    title: 'Software & Tools',
    description: 'Building useful utilities and small software projects with an iterative workflow.',
    focus: ['Practical Utilities', 'Business Tools', 'Iterative Builds'],
  },
  {
    id: 'ai-workflow',
    index: '05',
    category: 'AI Integration',
    title: 'AI-assisted workflow',
    description: 'Using AI to brainstorm, generate starting points, debug and learn faster.',
    focus: ['Rapid Prototyping', 'Debugging Aid', 'Code Review'],
  },
  {
    id: 'testing-qa',
    index: '06',
    category: 'Quality',
    title: 'Testing & improvement',
    description: 'Checking layouts, fixing bugs and making projects easier to use.',
    focus: ['Mobile Checks', 'Bug Fixing', 'Usability Polish'],
  },
];

export const BUILT_IN_PROJECTS: PortfolioProject[] = [
  {
    id: 'khalid-sanitary-store',
    indexLabel: '01 · Web',
    category: 'Web',
    title: 'Khalid Sanitary Store',
    description:
      'A responsive website project created to present a local sanitary store and its business information online.',
    tags: ['HTML', 'CSS', 'Responsive'],
    liveUrl: 'https://afaq1406.github.io/Khalid-sanitary-store/',
    githubUrl: 'https://github.com/afaqnajam50',
  },
  {
    id: 'inventory-management',
    indexLabel: '02 · Software',
    category: 'Software',
    title: 'Inventory Management',
    description:
      'A planned tool for keeping product records, stock levels and simple business information organized.',
    tags: ['Software', 'Database'],
    githubUrl: 'https://github.com/afaqnajam50',
  },
  {
    id: 'build-with-man',
    indexLabel: '03 · Portfolio',
    category: 'Portfolio',
    title: 'Build with M.A.N',
    description:
      'This portfolio presents my skills, projects and a contact form for people who want to connect.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: 'https://afaqnajam50.github.io/Build-with-M.A.N/',
    githubUrl: 'https://github.com/afaqnajam50/Build-with-M.A.N',
  },
];

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'srv-website-dev',
    index: '01',
    title: 'Website Development',
    description:
      'Clean, mobile-friendly websites and landing pages designed to present businesses and personal brands clearly online.',
    deliverables: ['Responsive Layouts', 'Portfolio Sites', 'Small Business Pages'],
  },
  {
    id: 'srv-web-apps',
    index: '02',
    title: 'Web Applications',
    description:
      'Interactive browser-based tools built with structured HTML, CSS, JavaScript, and real authentication workflows.',
    deliverables: ['Interactive UI', 'Form Workflows', 'Client-Side Logic'],
  },
  {
    id: 'srv-software-solutions',
    index: '03',
    title: 'Software Solutions',
    description:
      'Practical software utilities and desktop/web tools built iteratively to simplify everyday workflows.',
    deliverables: ['Utility Tools', 'Iterative Releases', 'Downloadable Setups'],
  },
  {
    id: 'srv-database-systems',
    index: '04',
    title: 'Database Systems',
    description:
      'Organized data storage for product records, user accounts, and private messaging using structured database rules.',
    deliverables: ['Data Modeling', 'Product Records', 'Access Policies'],
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-profile',
    title: 'My profile',
    caption: 'M.A.N — Web Developer & Software Builder',
    imageUrl: MEDIA_ASSETS.images.profileFallback,
  },
  {
    id: 'gal-workspace',
    title: 'Learning and coding',
    caption: 'Building websites, software utilities, and iterative prototypes',
    coverLabel: 'WORKSPACE / DEV LAB',
  },
  {
    id: 'gal-featured-project',
    title: 'My website project',
    caption: 'Khalid Sanitary Store — responsive business showcase',
    href: 'https://afaq1406.github.io/Khalid-sanitary-store/',
    coverLabel: 'KHALID SANITARY STORE',
  },
];
