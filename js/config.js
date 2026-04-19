/* ═══════════════════════════════════════════════════════════
   PORTFOLIO — config.js  (v1.0.0)
   Centralized, easily configurable site settings.
   Edit values here — they propagate everywhere.
   ═══════════════════════════════════════════════════════════ */

const SiteConfig = Object.freeze({

  /* ─── SITE META ─── */
  version: '1.0.0',
  siteName: 'PudiIsh',
  author: 'ishwar',
  authorFull: 'ishwar swarnapudi',
  year: new Date().getFullYear(),

  /* ─── SOCIAL / CONTACT ─── */
  contact: {
    email: 'swarnapudiishwar@gmail.com',
    linkedin: 'https://www.linkedin.com/in/swarnapudi-ishwar-baa1411b0/',
    github: 'https://github.com/pudiish',
    githubUsername: 'pudiish',
  },

  /* ─── NAVIGATION ─── */
  nav: [
    { label: 'About',    href: 'index.html#about' },
    { label: 'Skills',   href: 'index.html#skills' },
    { label: 'Projects', href: 'index.html#projects' },
    { label: 'Arcade',   href: 'games.html' },
    { label: 'DesiTV',   href: 'desitv.html', accent: true },
    { label: 'Contact',  href: 'index.html#contact' },
  ],

  /* ─── HERO TYPEWRITER ─── */
  typewriterPhrases: [
    'Assoc Programmer Analyst @Moody\'s',
    'DevOps Engineer',
    'Software Developer',
  ],

  /* ─── DESITV ─── */
  desiTV: {
    url: 'https://desi-tv.vercel.app/tv',
    title: 'DesiTV',
    tagline: 'Nostalgic retro TV streaming — relive the 2000s Indian television experience, synced across all devices.',
    iframeTimeoutMs: 8000,
  },

  /* ─── RAWG API (Games) ─── */
  rawg: {
    base: 'https://api.rawg.io/api',
    key: '5f07ea4f75bc4e5ab7905d45f5106259',
  },

  /* ─── GITHUB API ─── */
  github: {
    reposEndpoint: 'https://api.github.com/users/pudiish/repos',
    maxRepos: 4,
    priorityLangs: ['JavaScript', 'TypeScript', 'Python'],
  },
});

/* Backward-compat alias so games.js keeps working without changes */
const RAWG_CONFIG = Object.freeze({
  BASE: SiteConfig.rawg.base,
  KEY: SiteConfig.rawg.key,
});
