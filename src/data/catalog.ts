/* Single source for the games and projects listed on the home page and in the launcher. */

export type Tone = 'lime' | 'violet' | 'orange';

export type CatalogItem = {
  to: string;
  name: string;
  icon: string;
  tone: Tone;
  description: string;
  short: string;
  stack?: string;
};

export const games: CatalogItem[] = [
  {
    to: '/games/snake',
    name: 'Snake',
    icon: 'fas fa-dragon',
    tone: 'lime',
    short: 'Eat, grow, don’t bite yourself',
    description: 'The classic — eat the fruit, grow longer and speed up every 50 points.',
  },
  {
    to: '/games/tictactoe',
    name: 'Tic Tac Toe',
    icon: 'fas fa-th',
    tone: 'violet',
    short: 'Beat the computer in 3 levels',
    description: 'You against a minimax AI on Easy, Medium or Hard.',
  },
  {
    to: '/games/runner',
    name: 'Stick Runner',
    icon: 'fas fa-running',
    tone: 'orange',
    short: 'Jump crates, duck drones',
    description: 'An endless runner with a stick figure — the pace picks up as you survive.',
  },
];

export const tools: CatalogItem[] = [
  {
    to: '/projects/qrcode',
    name: 'QR Code Generator',
    icon: 'fas fa-qrcode',
    tone: 'violet',
    short: 'Link → QR code, PNG or SVG',
    description: 'Paste a link and get a QR code instantly. Pick colors, size and error correction, then download it as PNG or SVG.',
    stack: 'React · TypeScript · qrcode',
  },
  {
    to: '/projects/documents',
    name: 'CPF, CNPJ & CEP Generator',
    icon: 'fas fa-id-card',
    tone: 'lime',
    short: 'Valid test data with check digits',
    description: 'Valid-format Brazilian test data with real check digits — handy for filling forms and seeding test databases.',
    stack: 'React · TypeScript · Mod 11 check digits',
  },
  {
    to: '/projects/password',
    name: 'Password Generator',
    icon: 'fas fa-key',
    tone: 'orange',
    short: 'Strong random passwords',
    description: 'Strong random passwords from the browser’s cryptographic generator, with length, character sets and a strength meter.',
    stack: 'React · TypeScript · Web Crypto API',
  },
];

export type PastProject = {
  title: string;
  art: Tone;
  live: boolean;
  description: string;
  stack: string;
};

export const pastProjects: PastProject[] = [
  {
    title: 'DevSampaio',
    art: 'violet',
    live: true,
    description:
      'My portfolio, built from scratch: responsive, mobile-first layout, a custom CSS design system, browser minigames and the tools above.',
    stack: 'React · TypeScript · SCSS · Firebase Hosting',
  },
  {
    title: 'Learning',
    art: 'lime',
    live: false,
    description:
      'Full-stack platform to organize undergraduate courses, classes and study materials, with OAuth authentication and a relational database on AWS. Designed, built and deployed solo; discontinued due to low active usage.',
    stack: 'React · Node.js · AWS EC2 · PostgreSQL · Firebase Auth',
  },
  {
    title: 'StoneProd',
    art: 'orange',
    live: false,
    description:
      'Production management system built for a marble workshop to digitize its workflow. Fully serverless architecture on Firebase — API on Cloud Functions, data in Firestore. Discontinued due to low active usage.',
    stack: 'React · Node.js · Firebase Functions · Firestore · Firebase Hosting',
  },
];
