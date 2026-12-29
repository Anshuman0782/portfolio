// ============================================================
//  Single source of truth for every piece of portfolio content.
//  Edit text here — the UI reads everything from this file.
// ============================================================

export const personalInfo = {
  name: 'Anshuman Sarkar',
  firstName: 'Anshuman',
  lastName: 'Sarkar',
  headline: 'AI/ML Engineer & Full-Stack MERN Developer',
  roles: ['AI/ML Engineer', 'Full-Stack Developer', 'RAG & Agent Builder'],
  tagline: 'AI/ML engineer and full-stack developer building GenAI apps, RAG pipelines and fast, modern web platforms.',
  bio: 'AI/ML and full-stack developer pursuing an M.Sc. in Computer Science, with hands-on experience in GenAI applications, RAG pipelines, LangChain, LangGraph and MERN development. I build scalable AI-powered apps, REST APIs and modern web platforms with Python, JavaScript, React, Node.js and vector databases. I care about software engineering, LLM systems and intelligent automation.',
  location: 'Kolkata, West Bengal, India',
  city: 'Kolkata',
  timezone: 'Asia/Kolkata',
  email: 'anshumansarkar700@gmail.com',
  phone: '+91 7047586637',
  resumeUrl: '/resume.pdf',
  availability: 'Open to opportunities',
  avatarUrl: '/avatar.png',
  // Contact form delivery (FormSubmit, no backend needed). The first message triggers a
  // one-time confirmation email to this address; click it once and the form is live.
  formEndpoint: 'https://formsubmit.co/ajax/anshumansarkar700@gmail.com',
}

export const socialLinks = [
  { label: 'GitHub', handle: '@Anshuman0782', url: 'https://github.com/Anshuman0782' },
  { label: 'LinkedIn', handle: 'anshuman-sarkar', url: 'https://www.linkedin.com/in/anshuman-sarkar-906994307/' },
  { label: 'X / Twitter', handle: '@sarkar97711', url: 'https://x.com/sarkar97711' },
]

// Each category becomes one row of keys on the 3D keyboard (7 keys per row).
// `more` lists the rest of the toolkit shown underneath.
export const skills = [
  {
    category: 'Languages',
    key: 'LANG',
    items: ['Python', 'JavaScript', 'Java', 'C++', 'C', 'SQL', 'PHP'],
    more: [],
  },
  {
    category: 'AI/ML & GenAI',
    key: 'AI/ML',
    items: ['LLMs', 'RAG', 'LangChain', 'LangGraph', 'Vector DBs', 'Hugging Face', 'Deep Learning'],
    more: ['NLP', 'Prompt Engineering', 'Transformers', 'ChromaDB', 'Pinecone', 'FastAPI', 'Pydantic'],
  },
  {
    category: 'Web Development',
    key: 'WEB',
    items: ['React.js', 'Next.js', 'Node.js', 'Express.js', 'REST APIs', 'Tailwind CSS', 'WebSockets'],
    more: ['HTML5 / CSS3', 'Three.js'],
  },
  {
    category: 'Data, Cloud & Tools',
    key: 'OPS',
    items: ['MongoDB', 'MySQL', 'Docker', 'AWS', 'Vercel', 'Git / GitHub', 'Postman'],
    more: ['Render', 'CI/CD', 'VS Code', 'Jupyter'],
  },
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
      'Semantic code search, automated review and bug detection: 45% less manual review on repos with 1,000+ files',
      'Multilingual ChromaDB pipelines with sub-second query latency, 60% faster than keyword search',
      'Auto-commits and pushes fixes back to GitHub',
      'Generates an ER / architecture diagram of the codebase',
      'Generates code and README files on demand',
    ],
    category: 'AI/ML',
    platform: 'Web app',
    year: '2026',
    stack: ['Python', 'LangGraph', 'LangChain', 'RAG', 'ChromaDB', 'Next.js', 'MongoDB'],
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
    liveUrl: 'https://hari-gosh-ghee.vercel.app/',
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
      'Three modular attack simulations; React on Vercel, Node.js + Python API on Render with CI/CD',
    ],
    category: 'Quantum',
    platform: 'Web app',
    year: '2026',
    stack: ['React', 'Node.js', 'Python', 'IBM Qiskit', 'Flask'],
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
      'CNN model with 88% prediction accuracy for real-time parking availability',
      'REST API serving predictions in under 200 ms',
      'Web dashboard built with React, Node.js and MongoDB',
    ],
    category: 'AI/ML',
    platform: 'Web + CV',
    year: '2024',
    stack: ['Python', 'OpenCV', 'CNN', 'React', 'Node.js', 'MongoDB'],
    liveUrl: 'https://drive.google.com/drive/u/1/folders/1MscNXPt63ey16pDnM12VF10flUvZOMxK',
    images: [img('autopark-iq-1'), img('autopark-iq-2')],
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
    images: [img('secure-file-locker-1')],
    accent: '#F43F5E',
    mono: 'SF',
  },
]

export const experience = [
  {
    company: 'Andreal',
    location: 'Kolkata · On-site',
    role: 'AI Full Stack Developer',
    period: '2026 — Present',
    points: [
      'Automated PDF-to-webpage conversion with Python, cutting turnaround from 10 days to under 1 day (90% faster).',
      'Built a Zoho CRM automation pipeline that pulls large-scale CRM data and triggers context-based email dispatch.',
      'Maintain the EEPC India government client project with AI-assisted workflows, at 99% uptime.',
    ],
    tags: ['Python', 'React', 'Node.js', 'LLMs', 'Zoho CRM', 'MySQL'],
  },
  {
    company: 'Prodigy InfoTech',
    location: 'Mumbai · Remote',
    role: 'Web Developer Intern',
    period: 'Sep 2024',
    points: [
      'Built a reusable React + Node.js component library used across 5 web apps, cutting feature time by 30% and UI bugs by 20%.',
      'Developed and integrated 8+ REST APIs with Express and MongoDB for auth and CRUD.',
    ],
    tags: ['React', 'Node.js', 'Express', 'MongoDB'],
  },
  {
    company: 'SkillCraft Technology',
    location: 'Remote',
    role: 'Web Developer Intern',
    period: 'Aug 2024',
    points: ['Led project planning that streamlined team workflows and helped deliver 10 projects on schedule.'],
    tags: ['React', 'JavaScript', 'Node.js'],
  },
]

export const achievements = [
  { title: 'WB JECA 2025', detail: 'All-state rank 121', year: '2025' },
  { title: 'ICDMAI Hackathon 2025', detail: '3rd position: ML-based predictive analytics for customer attrition', year: '2025' },
  { title: 'TATA Group × Forage', detail: 'GenAI-powered data analytics virtual experience', year: '2026' },
  { title: 'Quantum in Biology', detail: 'Workshop at Ramakrishna Mission Vidyamandira', year: '' },
]

export const education = [
  { school: 'University of Calcutta', degree: 'M.Sc. in Computer Science', period: '2024 — 2026' },
  { school: 'Asutosh College, University of Calcutta', degree: 'B.Sc. in Computer Science', period: '2021 — 2024' },
]

export const sections = [
  { id: 'about', label: 'About', n: '01' },
  { id: 'work', label: 'Work', n: '02' },
  { id: 'experience', label: 'Experience', n: '03' },
  { id: 'toolkit', label: 'Toolkit', n: '04' },
  { id: 'contact', label: 'Contact', n: '05' },
]
