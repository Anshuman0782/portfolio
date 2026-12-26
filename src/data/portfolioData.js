// ============================================================
//  Single source of truth for every piece of portfolio content.
//  Edit text here — the UI reads everything from this file.
// ============================================================

export const personalInfo = {
  name: 'Anshuman Sarkar',
  firstName: 'Anshuman',
  lastName: 'Sarkar',
  roles: ['Full-Stack Developer', 'AI & ML Engineer', 'RAG & Agent Builder', 'Real-time Systems'],
  tagline: 'Full-stack developer and AI/ML engineer building real-time products, agentic AI and interfaces that feel alive.',
  bio: "I'm a full-stack developer with 4+ years of coding experience, crafting high-performance applications end to end. I specialise in the React ecosystem and Node.js backends, and I build with LLMs, RAG and agents. I care about clean architecture and UX that people enjoy. Currently open to full-time roles and interesting freelance projects.",
  location: 'Kolkata, West Bengal, India',
  city: 'Kolkata',
  coords: '22.57° N, 88.36° E',
  timezone: 'Asia/Kolkata',
  email: 'anshumansarkar700@gmail.com',
  resumeUrl: '/resume.pdf',
  availability: 'Open to opportunities',
  avatarUrl: '/avatar.png',
}

export const socialLinks = [
  { label: 'GitHub', handle: '@Anshuman0782', url: 'https://github.com/Anshuman0782' },
  { label: 'LinkedIn', handle: 'anshuman-sarkar', url: 'https://www.linkedin.com/in/anshuman-sarkar-906994307/' },
  { label: 'X / Twitter', handle: '@sarkar97711', url: 'https://x.com/sarkar97711' },
]

// Each category becomes one row of keys on the 3D keyboard.
export const skills = [
  {
    category: 'Languages',
    key: 'LANG',
    items: [
      { name: 'C', level: 85 },
      { name: 'C++', level: 88 },
      { name: 'Java', level: 82 },
      { name: 'Python', level: 85 },
      { name: 'PHP', level: 75 },
      { name: 'SQL', level: 80 },
      { name: 'JavaScript', level: 90 },
    ],
  },
  {
    category: 'Web & Cloud',
    key: 'WEB',
    items: [
      { name: 'React', level: 95 },
      { name: 'Node.js / Express', level: 88 },
      { name: 'MongoDB', level: 85 },
      { name: 'REST API', level: 85 },
      { name: 'Socket.IO', level: 80 },
      { name: 'AWS', level: 75 },
      { name: 'Render', level: 78 },
    ],
  },
  {
    category: 'AI & ML',
    key: 'AI/ML',
    items: [
      { name: 'Machine Learning', level: 80 },
      { name: 'Deep Learning', level: 78 },
      { name: 'MLOps', level: 80 },
      { name: 'LLM Integration', level: 88 },
      { name: 'RAG', level: 90 },
      { name: 'AI Agents', level: 70 },
      { name: 'Vector DBs', level: 70 },
    ],
  },
  {
    category: 'Tools',
    key: 'TOOLS',
    items: [
      { name: 'Git / GitHub', level: 95 },
      { name: 'Docker', level: 75 },
      { name: 'Postman', level: 90 },
      { name: 'VS Code', level: 95 },
      { name: 'Compass', level: 85 },
      { name: 'Firebase', level: 80 },
      { name: 'Linux / Shell', level: 80 },
    ],
  },
]

export const techStack = [
  'React', 'Next.js', 'Node.js', 'Python', 'LangGraph', 'RAG', 'Socket.IO',
  'MongoDB', 'PostgreSQL', 'Three.js', 'Docker', 'AWS', 'Qiskit', 'React Native',
]

// images live in /public/work. kind: 'desktop' | 'mobile'
const img = (name, kind = 'desktop') => ({ src: `/work/${name}.webp`, kind })

export const projects = [
  {
    slug: 'repomind-ai',
    title: 'RepoMind AI',
    short: 'Agentic AI that reads, fixes and ships your GitHub repo.',
    description:
      'An agentic generative-AI platform that works inside a GitHub repository. It finds faults and broken code, explains any piece of logic, maps the whole codebase into an ER diagram, writes code and README files, and can commit and push changes automatically, so developers spend less time on project upkeep.',
    highlights: [
      'Detects faults, bugs and error-prone code across a whole repo',
      'Auto-commits and pushes fixes back to GitHub',
      'Generates an ER / architecture diagram of the codebase',
      'Answers "where is this logic?" with codebase-aware RAG',
      'Generates code and README files on demand',
    ],
    category: 'AI/ML',
    platform: 'Web app',
    year: '2026',
    stack: ['Python', 'LangGraph', 'LangChain', 'RAG', 'Vector DB', 'MongoDB', 'React'],
    githubUrl: 'https://github.com/Anshuman0782/RepoMind-AI',
    images: [img('repomind-1'), img('repomind-2'), img('repomind-3'), img('repomind-4')],
    accent: '#F5A524',
    featured: true,
  },
  {
    slug: 'aalap',
    title: 'Aalap',
    short: 'Real-time chat, calls and multiplayer games in one app.',
    description:
      'A real-time social platform for live chat, voice and video calls, online multiplayer games and other entertainment. An admin dashboard lets the owner track app growth, manage users and moderate activity. The real-time layer runs on Socket.IO, built to handle many users at once.',
    highlights: [
      'Live one-to-one and group messaging',
      'Peer voice and video calling',
      'Built-in multiplayer games: Tic-Tac-Toe, Four-in-a-Row and more',
      'Owner dashboard for growth analytics and user management',
    ],
    category: 'Full Stack',
    platform: 'Web app',
    year: '2025',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind', 'Socket.IO'],
    liveUrl: 'https://aalap.vercel.app/',
    githubUrl: 'https://github.com/Anshuman0782/Aalap-Frontend',
    images: [img('aalap-1'), img('aalap-3'), img('aalap-5'), img('aalap-2', 'mobile'), img('aalap-4', 'mobile')],
    accent: '#E8615A',
    featured: true,
  },
  {
    slug: 'sundry',
    title: 'Sundry',
    short: 'Full-stack e-commerce store with a complete admin suite.',
    description:
      'A full-stack e-commerce website with a customer storefront and a separate admin panel. Shoppers browse collections, filter products and check out. Admins manage products, pricing, inventory and stock levels from one dashboard.',
    highlights: [
      'Editorial storefront with collections, filters and product pages',
      'Admin panel for products, pricing and inventory',
      'Inventory and stock tracking backed by MongoDB',
      'REST API built on Node.js and Express',
    ],
    category: 'Full Stack',
    platform: 'Web app',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind'],
    liveUrl: 'https://sundry-e-commerce.vercel.app',
    images: [img('sundry-1'), img('sundry-2'), img('sundry-3'), img('sundry-4'), img('sundry-5')],
    accent: '#C9B79C',
    featured: true,
  },
  {
    slug: 'hari-ghosh-ghee',
    title: 'Hari Ghosh Ghee',
    short: 'A cinematic 3D landing page for a heritage ghee brand.',
    description:
      'A premium landing page for a traditional desi ghee brand. A Three.js jar sits at the centre of a scroll-driven story about the product, its slow-cooked process and its range, ending in a product shelf with sizes and pricing.',
    highlights: [
      'Three.js product hero with a real-time 3D jar',
      'Scroll-led storytelling across the brand narrative',
      'Product range with sizes, pricing and add-to-bag',
      'Warm editorial art direction, fully responsive',
    ],
    category: 'Frontend',
    platform: 'Landing page',
    stack: ['React', 'Three.js', 'Tailwind'],
    images: [img('hari-ghosh-1'), img('hari-ghosh-2'), img('hari-ghosh-3'), img('hari-ghosh-4'), img('hari-ghosh-5')],
    accent: '#E0A43A',
    featured: true,
  },
  {
    slug: 'quantum-cryptanalysis-lab',
    title: 'Quantum Cryptanalysis Lab',
    short: "A working version of Shor's algorithm that breaks RSA.",
    description:
      "A practical lab for Shor's algorithm. It shows how quantum logic can factor an RSA modulus and break the key, step by step. The circuits run on IBM Qiskit through a Flask backend, and the React frontend walks through each phase of the attack.",
    highlights: [
      "Runs Shor's algorithm on real Qiskit circuits",
      'Step-by-step RSA attack report: factorisation to private key',
      'Interactive quantum-circuit visualisation',
      'Live progress streamed from the Python backend',
    ],
    category: 'Quantum',
    platform: 'Web app',
    year: '2026',
    stack: ['Python', 'IBM Qiskit', 'Flask', 'React', 'WebSockets'],
    liveUrl: 'https://quantumrsa.vercel.app/',
    githubUrl: 'https://github.com/Anshuman0782/Quantum-Shor-s-Algorithm-Frontend',
    images: [img('quantum-cryptanalysis-lab-1'), img('quantum-cryptanalysis-lab-2'), img('quantum-cryptanalysis-lab-3')],
    accent: '#7C8CFF',
    featured: true,
  },
  {
    slug: 'learnex',
    title: 'Learnex',
    short: 'A social network that uses AI to track how your skills grow.',
    description:
      'A social media app in the spirit of Facebook and Instagram, built around learning. Its AI tracks your progress in skills such as music, dance, spoken English and coding. It also has chat, voice and video calls, reels, leaderboards and a full admin system.',
    highlights: [
      'AI and ML models that measure progress per skill',
      'Feed, reels, chat, voice and video calls',
      'Skill leaderboards and rankings',
      'Complete admin management panel',
    ],
    category: 'Mobile',
    platform: 'Mobile app',
    stack: ['React Native', 'TypeScript', 'Next.js', 'PostgreSQL', 'Python', 'AI/ML'],
    images: [img('learnex-1', 'mobile'), img('learnex-2', 'mobile'), img('learnex-3', 'mobile'), img('learnex-4', 'mobile'), img('learnex-5', 'mobile')],
    accent: '#8B7CF6',
  },
  {
    slug: 'eepc-india',
    title: 'EEPC India',
    short: 'Government platform, web and app, with an AI chatbot.',
    description:
      'A full-stack government project covering both web and app. I handled the frontend, backend and database, plus the AI work, including a Gemini-powered chatbot. The platform includes management systems for events, exporters and participation analytics.',
    highlights: [
      'End-to-end ownership: frontend, backend and database',
      'Gemini-powered AI chatbot for visitors',
      'Exporter participation dashboard with analytics',
      'Companion mobile app experience',
    ],
    category: 'Full Stack',
    platform: 'Web + App',
    stack: ['React', 'PHP', 'SQL', 'HTML', 'CSS', 'Gemini'],
    liveUrl: 'https://www.eepcindia.org/',
    images: [img('eepc-1'), img('eepc-2'), img('eepc-3', 'mobile')],
    accent: '#3E8EDE',
  },
  {
    slug: 'qr-code-generator',
    title: 'QR Code Generator',
    short: 'Installable PWA that turns anything into a QR code.',
    description:
      'An installable PWA that makes QR codes from links, text, messages, images, documents and Wi-Fi credentials. It can pack several links into one QR code, with a live preview of what the person scanning will see.',
    highlights: [
      'Links, text, messages, images, documents and Wi-Fi',
      'Multiple links bundled into a single QR',
      'Live mobile preview while you design',
      'Installable PWA that works like a native app',
    ],
    category: 'Frontend',
    platform: 'PWA',
    stack: ['React', 'PWA'],
    liveUrl: 'https://qr-generator0782.vercel.app/',
    images: [img('qr-code-generator'), img('qr-code-generator-phone', 'mobile')],
    accent: '#4FB286',
  },
  {
    slug: 'pdf-to-html',
    title: 'PDF → HTML',
    short: 'Converts any PDF into a real website (HTML + CSS).',
    description:
      'A converter that turns any PDF, such as a magazine, report or brochure, into an editable website made of HTML and CSS. It includes a management system for uploads, recent jobs and in-browser editing of the converted pages.',
    highlights: [
      'PDF to structured HTML and CSS conversion',
      'Rich in-browser editor for converted pages',
      'Upload management and recent-work history',
      'Flask backend with MongoDB storage',
    ],
    category: 'Full Stack',
    platform: 'Web app',
    stack: ['Python', 'Flask', 'MongoDB', 'HTML', 'CSS'],
    liveUrl: 'https://andreal700-pdf-magazine-converter.hf.space',
    images: [img('pdf-to-html-1'), img('pdf-to-html-2')],
    accent: '#D8564A',
  },
  {
    slug: 'code2music',
    title: 'Code2Music',
    short: 'Universal compiler that turns your code into music.',
    description:
      'A web app that converts code into music. It includes a universal compiler that runs many programming languages and an AI-powered code generator, and it works across platforms.',
    highlights: [
      'Code-to-music engine with visual playback',
      'Universal compiler for multiple languages',
      'AI-powered automatic code generator',
      'Cross-platform site and app experience',
    ],
    category: 'Full Stack',
    platform: 'Web app',
    year: '2025',
    stack: ['React', 'JavaScript', 'Node.js', 'Express', 'Tailwind'],
    liveUrl: 'https://code2-music.vercel.app/',
    githubUrl: 'https://github.com/Anshuman0782/Code2Music',
    images: [img('code2music-1'), img('code2music-2'), img('code2music-3')],
    accent: '#F07A3A',
  },
  {
    slug: 'smart-attendance',
    title: 'Smart Attendance',
    short: 'Face-recognition attendance that works in any condition.',
    description:
      "An attendance system that records people by their face. A webcam scanner recognises each person even in difficult lighting or conditions, and an admin console tracks attendance across the organisation.",
    highlights: [
      'Real-time face recognition from a webcam feed',
      'Robust detection across lighting and conditions',
      'Admin console with attendance records',
      'Python and Flask ML pipeline',
    ],
    category: 'AI/ML',
    platform: 'Web app',
    stack: ['Python', 'Flask', 'AI/ML', 'Computer Vision'],
    liveUrl: 'https://anshuman0782-employee-attendance.hf.space',
    images: [img('attendance-system-1'), img('attendance-system-2')],
    accent: '#2EC4B6',
  },
  {
    slug: 'autopark-iq',
    title: 'AutoPark IQ',
    short: 'Computer vision that finds parking spaces automatically.',
    description:
      'An AI-based system that uses computer vision to detect free parking spaces and assist automated parking. A CNN reads camera frames to classify each spot, and a web dashboard presents the results.',
    highlights: [
      'CNN-based parking-space detection with OpenCV',
      'Web dashboard built with React, Node.js and MongoDB',
    ],
    category: 'AI/ML',
    platform: 'Web + CV',
    year: '2024',
    stack: ['Python', 'OpenCV', 'CNN', 'React', 'Node.js', 'MongoDB'],
    liveUrl: 'https://drive.google.com/drive/u/1/folders/1MscNXPt63ey16pDnM12VF10flUvZOMxK',
    images: [],
    accent: '#F97316',
    mono: 'AP',
  },
  {
    slug: 'secure-file-locker',
    title: 'Secure File Locker',
    short: 'In-browser file encryption with a password, nothing uploaded.',
    description:
      'A browser-based tool to lock and unlock files with password-based encryption. Everything runs locally through the Web Crypto API, so your files never leave your device.',
    highlights: [
      'Password-based encryption with the Web Crypto API',
      'Runs entirely in the browser; no uploads',
      'Lock and unlock any file type',
    ],
    category: 'Frontend',
    platform: 'Web tool',
    year: '2023',
    stack: ['HTML', 'CSS', 'JavaScript', 'Web Crypto API'],
    liveUrl: 'https://filehider.netlify.app/',
    images: [],
    accent: '#F43F5E',
    mono: 'SF',
  },
]

export const experience = [
<<<<<<< HEAD
  {
  company: "Andreal, Kolkata (On-site)",
  role: "Full Stack Developer",
  period: "2026 – Present",
  description: "Developed and maintained 10+ full-stack web applications, including the EEPC India government client project, ensuring 99% uptime. Automated PDF-to-webpage conversion using Python, reducing turnaround time from 10 days to under 1 day (90% faster). Built end-to-end web solutions for 20+ clients, reducing average delivery time by 20%. Developed an LLM- and Python-powered automated content extraction system to fetch structured product data from e-commerce websites.",
  tags: ["React", "Node.js", "Python", "MongoDB", "MySQL", "LLM", "Next.js"],
},
  
 {
  company: "Prodigy InfoTech",
  role: "Web Developer Intern",
  period: "Sept 2024",
  description: "Designed and implemented front-end and back-end features for 5+ web applications, collaborating with cross-functional teams and reducing future development time by 30%.",
  tags: ["React", "Node.js", "Express", "MongoDB"],
},
=======
>>>>>>> a874485 (update)
  {
    company: 'TATA Group × Forage',
    role: 'GenAI-Powered Data Analytics, Virtual Experience',
    period: 'Apr 2026',
    description:
      'Completed a virtual experience program focused on AI-driven data analytics, exploratory data analysis, predictive delinquency modelling and business reporting for collections strategy optimisation.',
    tags: ['Generative AI', 'Data Analytics', 'Predictive Modelling', 'BI'],
  },
  {
    company: 'ICDMAI Hackathon 2025',
    role: '3rd Position Winner',
    period: 'Nov 2025',
    description:
      'Secured 3rd position at ICDMAI Hackathon 2025 in Kolkata by building data-driven strategies to prevent customer attrition for home security solutions, using analytics and predictive insights.',
    tags: ['Data Analytics', 'Predictive Analysis', 'Teamwork'],
  },
  {
    company: 'Prodigy InfoTech',
    role: 'Web Developer Intern',
    period: 'Sept 2024',
    description:
      'Designed and implemented front-end and back-end features for 5+ web applications, collaborating with cross-functional teams and reducing future development time by 30%.',
    tags: ['React', 'Node.js', 'Express', 'MongoDB'],
  },
  {
    company: 'SkillCraft Technology',
    role: 'Web Developer Intern',
    period: 'Aug 2024',
    description:
      'Led project planning initiatives that streamlined workflows and improved team collaboration, delivering 10 major projects on schedule and increasing team productivity by 25%.',
    tags: ['React', 'JavaScript', 'Node.js', 'Planning'],
  },
]

export const education = [
  { school: 'University of Calcutta', degree: 'Master of Computer Science', period: '2024 — 2026' },
  { school: 'Asutosh College', degree: 'B.Sc. Computer Science', period: '2021 — 2024' },
]

<<<<<<< HEAD

export const PG = [
  {
    school: "University Of Calcutta",
    degree: "Master Of Computer Science",
    period: "2024 — 2026",
    details: "Focus on Systems & Human-Computer Interaction. Dean's List. Teaching Assistant for CS61B."
  }
=======
export const sections = [
  { id: 'about', label: 'About', n: '01' },
  { id: 'work', label: 'Work', n: '02' },
  { id: 'experience', label: 'Experience', n: '03' },
  { id: 'toolkit', label: 'Toolkit', n: '04' },
  { id: 'contact', label: 'Contact', n: '05' },
>>>>>>> a874485 (update)
]
