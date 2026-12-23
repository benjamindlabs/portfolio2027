/* ────────────────────────────────────────────────────────────────────────────
   Every piece of portfolio data lives here. Components read from this file;
   nothing is hard-coded in JSX except labels of UI controls.
   Empty link fields are never rendered (no dead hrefs).
   ──────────────────────────────────────────────────────────────────────────── */

export interface Project {
  slug: string; // also the image file name: src/images/projects/<slug>.(webp|jpg|jpeg|png|avif)
  title: string;
  category: string;
  status: string;
  period: string;
  summary: string;
  stack: string[];
  liveUrl: string; // "" until the owner fills it
  codeUrl: string; // "" until the owner fills it
}

export interface Social {
  label: string;
  url: string; // empty = not rendered anywhere
}

export interface ExperienceEntry {
  period: string;
  title: string;
  place: string;
  note: string;
}

export interface SkillGroup {
  name: string;
  skills: string[];
}

/* ─── Site / identity ─────────────────────────────────────────────────────── */

export const SITE = {
  name: "Iboi Benjamin",
  fullName: "Iboi Oriaifo Benjamin",
  role: "Full-Stack Developer & AI Engineer",
  location: "Benin City, Edo State, Nigeria",
  email: "benjamindlabs@gmail.com",
  phone: "+234 901 399 7660",
  phoneHref: "tel:+2349013997660",
  availability: "Open to remote work worldwide",
  socials: [
    { label: "Instagram", url: "https://instagram.com/benjamindlabs" },
    { label: "TikTok", url: "https://tiktok.com/@benjamindlabs" },
    // TODO(owner): fill in
    { label: "GitHub", url: "" },
    // TODO(owner): fill in
    { label: "LinkedIn", url: "" },
  ] satisfies Social[],
};

/* ─── Featured projects (the slider, in this order) ────────────────────────── */

export const PROJECTS: Project[] = [
  {
    slug: "phomax",
    title: "Phomax",
    category: "E-commerce",
    status: "Commercial · Live",
    period: "Jan 2026 – Present",
    summary:
      "Full e-commerce platform for a smart eyewear brand, with prescription customisation per product, dual payments (Paystack for Nigerian customers, Stripe, Apple Pay and Google Pay internationally), Pancake CRM integration and role-based admin controls. Built solo, from design to deployment.",
    stack: ["Next.js", "React", "Supabase", "Paystack", "Stripe", "Pancake CRM", "Vercel"],
    liveUrl: "https://www.getphomax.com/",
    codeUrl: "",
  },
  {
    slug: "autovision",
    title: "AutoVision Initiative",
    category: "Government",
    status: "Commercial · Live",
    period: "Aug 2025 – Present",
    summary:
      "National web platform for Nigeria's smart glasses access programme, managing citizen applications, provider onboarding, appointment scheduling and eligibility verification at scale. Three user roles with RBAC, real-time monitoring and optimised SQL pipelines.",
    stack: ["Next.js", "React", "Supabase", "PostgreSQL", "RBAC", "Vercel"],
    liveUrl: "https://autovisioninitiative.org/",
    codeUrl: "",
  },
  {
    slug: "aximind",
    title: "Aximind",
    category: "AI",
    status: "AI · Live",
    period: "2025",
    summary:
      "AI-native CRM with a conversational interface, memory, automation, voice calling and analytics. Single-tenant SaaS with workspace isolation, deal pipelines, AI-assisted deal insights and email drafting, and background jobs for bulk email and long-running AI tasks.",
    stack: ["Next.js", "TypeScript", "Supabase", "Gemini", "Groq", "Voipi", "BullMQ", "Redis", "Recharts"],
    liveUrl: "https://aximind.vercel.app/",
    codeUrl: "https://github.com/benjamindlabs/Aximind",
  },
  {
    slug: "mind-fitness",
    title: "Mind Fitness",
    category: "Gym management",
    status: "Project",
    period: "2026",
    summary:
      "Gym operations platform covering member management, membership validation, attendance check-in and check-out, and live occupancy tracking, with billing, class scheduling, inventory, staff administration, reporting, permissions and audit activity.",
    stack: ["Next.js 16", "React 19", "TypeScript", "PostgreSQL", "Supabase", "Drizzle ORM"],
    liveUrl: "https://mind-fitness-public-view.vercel.app/",
    codeUrl: "https://github.com/benjamindlabs/Mind-fitness",
  },
  {
    slug: "ai-receptionist",
    title: "AI-Receptionist",
    category: "Voice AI",
    status: "Project",
    period: "2026",
    summary:
      "Voice AI application built on LiveKit Agents, with a conversational pipeline joining language models and text-to-speech, expressive speech, multilingual turn detection, noise cancellation, evaluation tooling and session observability. Prepared for web, mobile and telephony frontends.",
    stack: ["Node.js", "TypeScript", "LiveKit Agents", "LiveKit Cloud", "Docker"],
    liveUrl: "",
    codeUrl: "https://github.com/benjamindlabs/AI-Receptionist",
  },
  {
    slug: "blaze-autos",
    title: "Blaze Autos",
    category: "Luxury automotive",
    status: "Project",
    period: "2026",
    summary:
      "Luxury automotive landing page with cinematic scroll-driven frame sequences, an interactive bento-grid vehicle showcase, an animated logo marquee, magnetic cursor interactions and a private viewing modal.",
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "GSAP", "Lenis"],
    liveUrl: "https://blaze-autos.vercel.app/",
    codeUrl: "https://github.com/benjamindlabs/Blaze-autos",
  },
  {
    slug: "walkin-and-dine",
    title: "Walkin & Dine",
    category: "Restaurant",
    status: "Project",
    period: "2026",
    summary:
      "Editorial-style restaurant website with a scroll-driven image-sequence hero, full-bleed photography, signature-offering sections, an atmosphere gallery and an interactive reservation modal.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Lenis"],
    liveUrl: "https://walkin-and-dine.vercel.app/",
    codeUrl: "https://github.com/benjamindlabs/walkin-and-dine",
  },
  {
    slug: "c3os",
    title: "C³OS Cold Outreach Scraper",
    category: "AI automation",
    status: "AI · Live",
    period: "2025",
    summary:
      "Self-hosted lead generation engine that runs daily, scraping 1000+ prospects and sending personalised emails automatically. Modular architecture for adding data sources, proxies and AI models, built for high-volume outreach with minimal human effort.",
    stack: ["Python", "FastAPI", "Supabase", "Tavily AI", "Resend", "GitHub Actions", "BuiltWith API"],
    liveUrl: "https://c3os-scrapper.streamlit.app/",
    codeUrl: "https://github.com/benjamindlabs/c3so",
  },
];

/* ─── More work (six compact cards) ───────────────────────────────────────── */

export const MORE_WORK: Project[] = [
  {
    slug: "fakedar",
    title: "Fakedar",
    category: "AI",
    status: "In development",
    period: "2025",
    summary:
      "AI-assisted authenticity detection for documents and images, flagging manipulation, forgery and AI-generated content for HR, legal, finance and government verification.",
    stack: ["Next.js", "Gemini SDK", "Supabase"],
    liveUrl: "",
    codeUrl: "",
  },
  {
    slug: "artmint",
    title: "ArtMint NFT Marketplace",
    category: "Web3",
    status: "Project",
    period: "2025",
    summary:
      "Decentralised NFT marketplace with minting, trading and MetaMask wallet integration, with metadata stored on Supabase and IPFS.",
    stack: ["Solidity", "Ethers.js", "IPFS", "Hardhat", "Supabase"],
    liveUrl: "https://art-mint.vercel.app/",
    codeUrl: "https://github.com/benjamindlabs/ArtMint",
  },
  {
    slug: "nairalend",
    title: "Starlite Financial Platform",
    category: "Fintech",
    status: "Project",
    period: "2023",
    summary:
      "Loan management platform with authentication, repayment tracking and role-based financial dashboards using Supabase Row Level Security.",
    stack: ["React", "TypeScript", "Supabase", "Zod"],
    liveUrl: "https://nairalend.vercel.app/",
    codeUrl: "https://github.com/benjamindlabs/nairalend",
  },
  {
    slug: "edlivky-hospital",
    title: "Edlivky Hospital Management System",
    category: "Healthcare",
    status: "Project",
    period: "2024",
    summary:
      "Hospital management platform with scheduling, secure role-based access and analytics dashboards.",
    stack: ["PHP", "MySQL", "Tailwind CSS", "Chart.js"],
    liveUrl: "",
    codeUrl: "https://github.com/benjamindlabs/edlivkyhospital",
  },
  {
    slug: "rare-decor",
    title: "Rare Decor E-commerce",
    category: "E-commerce",
    status: "Project",
    period: "2024",
    summary:
      "Home-decor shop with secure login, shopping cart and checkout, built with shadcn/ui and validated forms.",
    stack: ["React", "Supabase", "Tailwind CSS", "shadcn/ui"],
    liveUrl: "https://rare-decor.vercel.app/",
    codeUrl: "https://github.com/benjamindlabs/rare-decor",
  },
  {
    slug: "edlivky-academy",
    title: "Edlivky Coding Academy Platform",
    category: "Education",
    status: "Project",
    period: "2023",
    summary:
      "Learning platform with carousel experiences, theming and a reusable UI component system.",
    stack: ["React", "TypeScript", "Vite", "TanStack Query"],
    liveUrl: "https://edlivkycodingschool.vercel.app/",
    codeUrl: "https://github.com/benjamindlabs/edlivkycodingschool",
  },
];

/* ─── Skills (grouped) ────────────────────────────────────────────────────── */

export const SKILL_GROUPS: SkillGroup[] = [
  {
    name: "Frontend",
    skills: [
      "React",
      "Next.js",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "GSAP",
      "Lenis",
      "Recharts",
    ],
  },
  {
    name: "UI libraries",
    skills: ["shadcn/ui", "Radix UI", "Headless UI", "Flowbite"],
  },
  {
    name: "Backend & data",
    skills: [
      "Node.js",
      "PHP",
      "Python",
      "FastAPI",
      "Supabase",
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Drizzle ORM",
      "REST APIs",
      "Redis",
      "BullMQ",
    ],
  },
  {
    name: "AI & voice",
    skills: [
      "Claude",
      "OpenAI GPT",
      "Google Gemini",
      "Groq",
      "LiveKit Agents",
      "LLM integration",
      "Prompt engineering",
      "n8n",
      "AI video generation",
      "AI image generation",
    ],
  },
  {
    name: "Auth & security",
    skills: [
      "Supabase Auth",
      "RBAC",
      "JWT",
      "Row Level Security",
      "Cookie sessions",
    ],
  },
  {
    name: "Payments & CRM",
    skills: ["Paystack", "Stripe", "Pancake CRM"],
  },
  { name: "Web3", skills: ["Solidity", "Ethers.js", "Hardhat", "IPFS"] },
  {
    name: "Tools",
    skills: [
      "Git",
      "GitHub",
      "Vercel",
      "Docker",
      "Postman",
      "Figma",
      "Cursor",
      "Windsurf",
    ],
  },
];

/**
 * Which skill groups go in each marquee row.
 * Row 0 (moves left)  — Frontend, UI libraries, Backend & data
 * Row 1 (moves right) — AI & voice, Web3, Payments & CRM, Tools
 * The names must match SKILL_GROUPS[n].name exactly.
 */
export const MARQUEE_ROWS: [string[], string[]] = [
  ["Frontend", "UI libraries", "Backend & data"],
  ["AI & voice", "Web3", "Payments & CRM", "Tools"],
];

/* ─── Experience (timeline) ───────────────────────────────────────────────── */

export const EXPERIENCE: ExperienceEntry[] = [
  {
    period: "Jan 2026 – Present",
    title: "Full-Stack Developer (Contract)",
    place: "Phomax",
    note: "Built the full e-commerce platform from scratch: dual payment infrastructure, CRM integration, prescription flows, role-based admin and PostgreSQL architecture.",
  },
  {
    period: "Aug 2025 – Present",
    title: "Full-Stack Developer (Contract)",
    place: "AutoVision National Initiative",
    note: "Built a national platform for citizen applications and provider onboarding, with RBAC for three user roles and optimised SQL for real-time monitoring.",
  },
  {
    period: "2023 – Present",
    title: "AI Content Creator & Brand Strategist",
    place: "Independent / client work",
    note: "AI-assisted content workflows and creative campaigns for personal and client brands, using generative video and image tools with Claude, GPT and Gemini for ideation and copywriting.",
  },
  {
    period: "2025",
    title: "Backend Development Certificate",
    place: "Edlivky Coding Academy",
    note: "PHP OOP, Supabase, MySQL, REST APIs, database design.",
  },
  {
    period: "2024",
    title: "Frontend Development Certificate",
    place: "Edlivky Coding Academy",
    note: "React, TypeScript, Tailwind CSS, Vite, shadcn/ui.",
  },
  {
    period: "2023 – Present",
    title: "AI & Automation (self-directed)",
    place: "Independent learning",
    note: "n8n, ManyChat, Runway ML, Midjourney, Cursor, v0.dev.",
  },
  {
    period: "2019 – 2022",
    title: "Customer Service Representative",
    place: "UAE",
    note: "International customer service in high-volume environments, building cross-cultural communication and client-management skills.",
  },
];

/* ─── About paragraphs ────────────────────────────────────────────────────── */

export const ABOUT_PARAGRAPHS = [
  "I'm Iboi Benjamin, a full-stack developer and AI engineer based in Benin City, Nigeria, building web applications and AI-powered tools for clients across industries. My work spans fintech, e-commerce, healthcare, government platforms and Web3, with a focus on clean architecture, real database design and products that ship and work in production.",
  "What sets me apart is that I also work deeply with AI systems: integrating LLM APIs, building generative content pipelines and engineering AI-powered features directly into products. I build solo, end to end. Faster delivery, direct communication, no handoff gaps.",
  "I also create AI-assisted brand content and campaigns for personal and client brands (@benjamindlabs on Instagram and TikTok).",
  "Based in Nigeria. Available for remote work globally, including the US, UK, Canada, Australia and beyond.",
];

// TODO(owner): add verified metrics if desired (none are in the current CV)
