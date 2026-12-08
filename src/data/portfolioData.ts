import type { DisciplineCategory, SiteContent } from '../types/siteContent';

export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Me' },
  { id: 'world', label: 'My World' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'cyber-lab', label: 'Cyber Lab' },
] as const;

export const DISCIPLINE_FILTERS: { id: DisciplineCategory; label: string }[] = [
  { id: 'all', label: 'All Disciplines' },
  { id: 'application', label: 'Application' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'investigation', label: 'Investigation' },
];

export const PINTEREST_LINKS = [
  { label: 'Pinterest Board 01', url: 'https://pin.it/45qWiKRje' },
  { label: 'Pinterest Board 02', url: 'https://pin.it/2z0pN3DvV' },
] as const;

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandWordmark: 'ATHIF',
  globalBackgroundVideo:
    '/assets/aistudio/f53387c6bc151fb8f4d8966e9ea7f40c_0f72c270.mp4',
  hero: {
    kicker: 'Personal Universe · Cyber Realm',
    firstName: 'ATHIF',
    lastName: 'ABDUL AZEEZ',
    taglineLead: 'A mind full of dreams.',
    taglineHighlight: 'A world of possibilities.',
    primaryCta: 'Discover',
    secondaryCta: 'Get in Touch',
    profileImage: '/assets/aistudio/unnamed__4__5b37343d.jpg',
  },
  about: {
    eyebrowNumber: '01',
    eyebrowLabel: 'About Me',
    headingLead: 'HACKING',
    headingAccent: 'UNLEASHED',
    subtitle: 'Think smart. Explore deep. Hack ethically.',
    disciplines: [
      {
        id: '01',
        title: 'Mobile Hacking',
        lead: 'Hacking the digital world',
        quote: '“Every line hides a secret. Every system tells a story.”',
        focusTitle: 'Android & iOS Security',
        focusDetail: 'Studying Android and iOS application security.',
        category: 'application',
        studyTopics: [
          'Static & dynamic binary analysis',
          'Mobile API traffic inspection',
          'Secure local storage & auth flows',
        ],
      },
      {
        id: '02',
        title: 'Web Hacking',
        lead: 'Where curiosity meets cybersecurity.',
        focusTitle: 'Web Defense & Audits',
        focusDetail: 'Studying website security, vulnerabilities, and protection.',
        category: 'application',
        studyTopics: [
          'Authentication & session hardening',
          'OWASP Top 10 defensive audits',
          'Content security & request integrity',
        ],
      },
      {
        id: '03',
        title: 'Cloud Hacking',
        lead: 'Decode the unknown.',
        quote: 'Master the digital world.',
        focusTitle: 'Cloud Defense',
        focusDetail: 'Learning to identify and prevent security weaknesses in cloud systems.',
        category: 'infrastructure',
        studyTopics: [
          'Identity & least-privilege IAM',
          'Container & serverless boundaries',
          'Misconfiguration detection & hardening',
        ],
      },
      {
        id: '04',
        title: 'Ethical Hacking',
        lead: 'Your gateway to code, security, and cyber knowledge.',
        focusTitle: 'Responsible Craft',
        focusDetail: 'Building security awareness through disciplined, authorized testing.',
        category: 'investigation',
        studyTopics: [
          'Responsible disclosure methodology',
          'Threat modeling & risk clarity',
          'Security-by-design fundamentals',
        ],
      },
      {
        id: '05',
        title: 'Forensic Hacking',
        lead: 'Behind the code.',
        quote: 'Beyond the ordinary.',
        focusTitle: 'Digital Forensics',
        focusDetail: 'Investigating digital evidence and understanding cyber incidents.',
        category: 'investigation',
        studyTopics: [
          'Log timeline reconstruction',
          'Memory & artifact preservation',
          'Root-cause incident tracing',
        ],
      },
      {
        id: '06',
        title: 'Network Hacking',
        lead: 'Exploring network security and how devices communicate.',
        focusTitle: 'Protocol Architecture',
        focusDetail: 'Understanding packet flow, perimeter defense, and encrypted channels.',
        category: 'infrastructure',
        studyTopics: [
          'Packet inspection & traffic patterns',
          'Zero-trust segmentation basics',
          'TLS & transport security',
        ],
      },
    ],
  },
  world: {
    eyebrowNumber: '02',
    eyebrowLabel: 'My World',
    headingLead: 'Welcome to the world of',
    headingAccent: 'hacking',
    subtitle:
      'A digital universe where curiosity meets code, secrets become knowledge, and every challenge is an opportunity to learn.',
    mindsetTitle: "The Hacker's Mindset",
    mindsetDescription: 'Think differently. Explore deeply. Understand the unknown.',
    discoveriesTitle: "What You'll Discover",
    discoveries: [
      {
        index: '01',
        title: 'Ethical Hacking',
        description: 'Discover weaknesses and learn how to protect systems.',
      },
      {
        index: '02',
        title: 'Cyber Secrets',
        description: 'Explore code, networks, and digital security.',
      },
      {
        index: '03',
        title: 'Think Like a Hacker',
        description: 'Solve puzzles, analyze problems, and sharpen your logic.',
      },
    ],
    quote: '“HACK THE PROBLEM. NOT THE PEOPLE.”',
    quoteCaption: 'Curiosity · Discipline · Ethical Craft',
  },
  gallery: {
    eyebrowNumber: '03',
    eyebrowLabel: 'Gallery',
    headingLead: 'Frames of',
    headingAccent: 'a life.',
    helperText: 'Select any frame to inspect',
    frames: [
      {
        id: 'binary-awakening',
        src: '/assets/aistudio/download__2__da27f0af.jpg',
        alt: 'Hooded binary silhouette emerging from green digital code',
        title: 'Binary Awakening',
        location: 'Matrix Core',
        cameraMeta: 'Digital Render · Phosphor Green',
        story: 'Stepping inside the stream of ones and zeros where logic shapes reality.',
        gridClass: 'md:row-span-2',
      },
      {
        id: 'global-control-grid',
        src: '/assets/aistudio/version_2_67d5db5a.jpg',
        alt: 'Wireframe cyber hand orchestrating global network nodes',
        title: 'Global Control Grid',
        location: '0x3F2A Node',
        cameraMeta: 'Telemetry Diagram · Vector Mesh',
        story: 'Mapping invisible connections across global infrastructure and human systems.',
        gridClass: '',
      },
      {
        id: 'command-terminal',
        src: '/assets/aistudio/download_927d9ebf.jpg',
        alt: 'Multi-screen cyber operations desk glowing in dark studio',
        title: 'Command Terminal',
        location: 'Operations Lab',
        cameraMeta: '35mm · Low-Light Studio',
        story: 'A nocturnal workstation built for deep system analysis and defensive engineering.',
        gridClass: '',
      },
      {
        id: 'code-shadow',
        src: '/assets/aistudio/____e6efffa3.jpg',
        alt: 'Masked researcher analyzing streaming green terminal code',
        title: 'Anonymous Signal',
        location: 'Night Watch',
        cameraMeta: 'Editorial Frame · CRT Glow',
        story: 'Focused inquiry behind the visor—studying every line before it runs.',
        gridClass: '',
      },
      {
        id: 'binary-rain',
        src: '/assets/aistudio/download__1__88e4ae11.jpg',
        alt: 'Cascading luminous binary data matrix stream',
        title: 'Binary Cascade',
        location: 'Packet Stream',
        cameraMeta: 'High-Contrast Matrix · 01',
        story: 'Raw information flowing continuously through encrypted digital channels.',
        gridClass: '',
      },
    ],
  },
  achievements: {
    eyebrowNumber: '04',
    eyebrowLabel: 'Achievements',
    headingLead: 'Milestones',
    headingAccent: 'earned.',
    items: [
      {
        year: '2025',
        title: 'Ethical Hacking Fundamentals',
        description:
          'Mastered core security principles, reconnaissance, and defensive methodology.',
        context: 'Security Foundations · Authorized Practice',
      },
      {
        year: '2025',
        title: 'Linux & Kali Linux',
        description:
          'Built fluency in Linux system internals, shell scripting, and Kali security toolchains.',
        context: 'Operating Systems · CLI Mastery',
      },
      {
        year: '2026',
        title: 'CTF Challenge Completion',
        description:
          'Solved Capture The Flag challenges across web exploitation, forensics, and cryptography.',
        context: 'Problem Solving · Competitive Security',
      },
      {
        year: '2026',
        title: 'Cybersecurity Research',
        description:
          'Investigated modern attack vectors, vulnerability patterns, and resilient architecture.',
        context: 'Threat Analysis · Deep Exploration',
      },
      {
        year: '2026',
        title: 'Bug Bounty Participation',
        description:
          'Tested live scope targets responsibly and documented actionable security findings.',
        context: 'Responsible Disclosure · Real-World Audits',
      },
    ],
  },
  contact: {
    eyebrowNumber: '05',
    eyebrowLabel: 'Contact',
    headingLead: "Let's create",
    headingAccent: 'something iconic.',
    email: 'athifeeeafkp@gmail.com',
    phone: '8113014526',
    location: 'India · Kerala · Kondotty',
    socialChannels: [
      {
        name: 'Pinterest I',
        handle: 'pin.it/45qWiKRje',
        url: 'https://pin.it/45qWiKRje',
      },
      {
        name: 'Pinterest II',
        handle: 'pin.it/2z0pN3DvV',
        url: 'https://pin.it/2z0pN3DvV',
      },
      { name: 'Instagram', handle: '@athifabdulazeez' },
      { name: 'LinkedIn', handle: 'in/athifabdulazeez' },
      { name: 'X', handle: '@athifabdulazeez' },
    ],
  },
  footerText: '© 2026 ATHIF ABDUL AZEEZ — A mind full of dreams. A world of possibilities.',
};
