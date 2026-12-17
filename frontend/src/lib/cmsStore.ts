import { z } from 'zod';

export type CmsCollectionName =
  | 'services'
  | 'blogs'
  | 'careers'
  | 'clients'
  | 'testimonials'
  | 'faqs'
  | 'teamMembers';

export interface TeamMemberItem {
  id: string;
  name: string;
  role: string;
  department: string;
  bio: string;
  avatarUrl?: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  logoUrl: string;
  heroBannerUrl: string;
  usps: string[];
  supportEmail: string;
  companyName: string;
  officeAddress: string;
  customerVideoTitle: string;
  customerVideoSubtitle: string;
  customerVideoUrl: string;
  customerVideoDuration: string;
  customerVideoHighlights: string[];
  updatedAt: string;
}

export interface AboutContent {
  mission: string;
  vision: string;
  story: string;
  achievements: string[];
  teamMembers: TeamMemberItem[];
}

export interface ServicePackageItem {
  id: string;
  kind: 'solution' | 'b2b_package';
  name: string;
  badge: string;
  price: string;
  billingCycle: string;
  summary: string;
  features: string[];
  ctaLabel: string;
}

export interface BlogPostItem {
  id: string;
  title: string;
  category: string;
  author: string;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  content: string;
  coverImageUrl?: string;
  isAnnouncement?: boolean;
}

export interface CareerRoleItem {
  id: string;
  title: string;
  department: string;
  type: string;
  location: string;
  compensation: string;
  summary: string;
  requirements: string[];
  isOpen: boolean;
}

export interface ClientPartnerItem {
  id: string;
  name: string;
  sector: string;
  integrationType: string;
  summary: string;
  badge: string;
  logoUrl?: string;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  role: string;
  company: string;
  rating: number;
  quote: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface LegalContent {
  privacyTitle: string;
  privacyUpdatedAt: string;
  privacyBody: string;
  termsTitle: string;
  termsUpdatedAt: string;
  termsBody: string;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'new' | 'reviewed' | 'resolved';
}

export interface CareerApplication {
  id: string;
  roleId: string;
  roleTitle: string;
  applicantName: string;
  email: string;
  portfolioUrl: string;
  experienceSummary: string;
  createdAt: string;
  status: 'received' | 'shortlisted' | 'hired' | 'archived';
}

export interface CmsState {
  siteSettings: SiteSettings;
  about: AboutContent;
  services: ServicePackageItem[];
  blogs: BlogPostItem[];
  careers: CareerRoleItem[];
  clients: ClientPartnerItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  legal: LegalContent;
  enquiries: ContactEnquiry[];
  applications: CareerApplication[];
}

export function sanitizeCmsText(input: string, maxLength = 4000): string {
  if (typeof input !== 'string') return '';
  return input
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, ' ')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Accepts only safe HTTPS links (or relative app routes) to eliminate
 * javascript:/data: XSS schemes in dynamic CMS links and video embeds.
 */
export function sanitizeSafeUrl(rawUrl: string): string {
  const cleaned = sanitizeCmsText(rawUrl, 500);
  if (!cleaned) return '';
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) return cleaned;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:') return parsed.toString();
    if (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')) {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function toEmbedVideoUrl(rawUrl: string): string {
  const safe = sanitizeSafeUrl(rawUrl);
  if (!safe) return '';
  try {
    const u = new URL(safe);
    if (u.hostname === 'youtu.be' && u.pathname.length > 1) {
      return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    }
    if ((u.hostname === 'www.youtube.com' || u.hostname === 'youtube.com') && u.searchParams.get('v')) {
      return `https://www.youtube-nocookie.com/embed/${u.searchParams.get('v')}`;
    }
    if (
      u.hostname === 'www.youtube.com' ||
      u.hostname === 'www.youtube-nocookie.com' ||
      u.hostname === 'player.vimeo.com'
    ) {
      return safe;
    }
    return '';
  } catch {
    return '';
  }
}

export const DEFAULT_CMS_STATE: CmsState = {
  siteSettings: {
    brandName: 'VeriSOP',
    tagline: 'Zero-Hallucination SOP Execution & Policy Intelligence',
    heroTitle: 'Turn Scattered Company Policies Into Verified, Step-by-Step Execution.',
    heroSubtitle:
      'VeriSOP unifies Notion, Google Drive, Confluence, and live team uploads with a deterministic Policy Conflict Engine and interactive execution checklists.',
    heroCtaLabel: 'Start Interactive Demo',
    logoUrl: '',
    heroBannerUrl: '',
    usps: [
      'Zero-Hallucination Hybrid RAG: 384-dim dense + BM25 sparse retrieval anchored in verified parent SOP sections.',
      'Policy Conflict Shield: Intercepts legacy v1.0 contradictions before operators execute outdated procedures.',
      'Full Dynamic Admin CMS + Edge PWA: Manage pages, media banners, logos, pricing, careers, and inbox in real time.'
    ],
    supportEmail: 'verisophq@gmail.com',
    companyName: 'FIRSTRICOZ PRIVATE LIMITED',
    officeAddress: 'Ricoz Innovation Technology Hub, Mysuru & Bengaluru, Karnataka, India',
    customerVideoTitle: 'VeriSOP 3-Minute Customer Onboarding & Live SOP Walkthrough',
    customerVideoSubtitle:
      'See how operations, engineering, and HR teams eliminate policy contradictions, verify prerequisite steps, and manage live documentation from one Admin CMS.',
    customerVideoUrl: '',
    customerVideoDuration: '02:45',
    customerVideoHighlights: [
      'Connect Notion, Google Drive & Confluence in under 90 seconds',
      'Catch legacy vs. active policy conflicts automatically before execution',
      'Enforce sequential onboarding, outage, finance & compliance checklists',
      'Manage all 10 company pages, pricing packages, blogs & careers from Admin CMS'
    ],
    updatedAt: '2026-12-17T00:00:00.000Z'
  },
  about: {
    mission:
      'Eliminate enterprise operational errors and compliance blind spots by transforming static, contradictory documentation into verifiable, interactive guidance.',
    vision:
      'Become the global standard Operating System for Standard Operating Procedures across engineering, operations, HR, and regulated B2B enterprises.',
    story:
      'Born as Catalog #86 inside FIRSTRICOZ PRIVATE LIMITED (RicoZ Innovation), VeriSOP was engineered to solve the $47B enterprise productivity loss caused when chatbots hallucinate deprecated rules or naive token chunking splits safety checklists in half.',
    achievements: [
      '95.6%+ Core Platform Completion — Gate G3 & G4 Production Architecture Passed',
      '384-Dim Normalized Hybrid RAG (Dense + BM25) with Policy Contradiction Guard',
      '100-Vector Security & Prompt Injection Audit Suite Passing Zero Critical Defects',
      '24/7 Edge Deployment on Cloudflare Global Network with Installable PWA Support'
    ],
    teamMembers: [
      {
        id: 'tm_1',
        name: 'Shashank J',
        role: 'Project Captain & Head of Technology',
        department: 'Technology & AI/RAG',
        bio: 'Full-stack lead architect of the Hierarchical RAG engine, Conflict Detector, and RBAC security layer.'
      },
      {
        id: 'tm_2',
        name: 'Yogita',
        role: 'Head of Design (UI/UX)',
        department: 'Product Design',
        bio: 'B.Des product designer crafting multi-device enterprise layouts, Figma systems, and visual identity.'
      },
      {
        id: 'tm_3',
        name: 'Mamta Rawat',
        role: 'Head of Marketing',
        department: 'Growth & GTM',
        bio: 'Digital marketing lead driving B2B customer acquisition, LinkedIn build-in-public strategy, and packaging.'
      },
      {
        id: 'tm_4',
        name: 'Zohra Khatoon',
        role: 'Head of People & Mobile Coordinator',
        department: 'People, Content & Android/Expo',
        bio: 'BE CSE engineer coordinating co-founder hiring pipelines, team operations, video decks, and mobile app delivery.'
      }
    ]
  },
  services: [
    {
      id: 'srv_rag',
      kind: 'solution',
      name: 'Hierarchical Parent-Child RAG Engine',
      badge: 'Core AI',
      price: 'Included',
      billingCycle: 'Platform Core',
      summary:
        'Preserves numbered SOP procedures cleanly using 1500-token parent sections linked to 180-token actionable step chunks.',
      features: [
        '384-dimensional normalized embeddings + BM25 sparse retrieval',
        'Zero procedural step fragmentation across long handbooks',
        'Multi-LLM support (Local Zero-Cost RAG, Gemini, GPT-4o, Claude, Groq)'
      ],
      ctaLabel: 'Test in Tutor Chat'
    },
    {
      id: 'srv_conflict',
      kind: 'solution',
      name: 'Policy Conflict & Freshness Governance',
      badge: 'Compliance',
      price: 'Included',
      billingCycle: 'Platform Core',
      summary:
        'Pre-screens retrieved sources by version and effective date to warn teams whenever deprecated SOPs contradict current standards.',
      features: [
        'Automatic v1.0 vs v2.0 discrepancy banner alerting',
        'Authoritative source citation drawer with URL traceability',
        'Prompt injection firewall & automated credential redaction'
      ],
      ctaLabel: 'Inspect Compliance Monitor'
    },
    {
      id: 'pkg_starter',
      kind: 'b2b_package',
      name: 'Starter Growth Pack',
      badge: 'B2B Launch Offer',
      price: '$49',
      billingCycle: 'per seat / month',
      summary: 'Built for 10–50 person startups unifying Notion & Google Drive playbooks into interactive checklists.',
      features: [
        'Up to 5 connected knowledge sources + Custom SOP Uploads',
        'Interactive SOP Stepper with blocker logging',
        'Full 10-page Admin CMS & PWA Mobile Install',
        'Standard RBAC & Audit Trail'
      ],
      ctaLabel: 'Book Starter Onboarding'
    },
    {
      id: 'pkg_growth',
      kind: 'b2b_package',
      name: 'Scale Operations Pack',
      badge: 'Most Popular',
      price: '$99',
      billingCycle: 'per seat / month',
      summary: 'Designed for fast-scaling SaaS, fintech, and operations teams enforcing cross-department compliance.',
      features: [
        'Unlimited Notion, Confluence & Google Drive connectors',
        'Automated Policy Conflict Detector & Escalation Alerts',
        'Multi-LLM key vault + Priority B2B support SLA',
        'Department-level analytics & prerequisite enforcement'
      ],
      ctaLabel: 'Start Scale Pilot'
    },
    {
      id: 'pkg_enterprise',
      kind: 'b2b_package',
      name: 'Enterprise Sovereign Pack',
      badge: 'VPC / Dedicated',
      price: '$149',
      billingCycle: 'per seat / month',
      summary: 'Dedicated MongoDB Atlas vector isolation, custom SSO, and air-gapped local RAG deployment.',
      features: [
        'Multi-tenant organization isolation & custom RBAC policies',
        'Dedicated Express + MongoDB VPC cluster deployment',
        '100-vector SecOps audit certification & DPDP compliance',
        '24/7 Co-Founder engineering onboarding support'
      ],
      ctaLabel: 'Request Enterprise Demo'
    }
  ],
  blogs: [
    {
      id: 'blog_1',
      title: 'Why Naive RAG Breaks Multi-Step SOPs (And How Parent-Child Chunking Fixes It)',
      category: 'AI Architecture',
      author: 'Shashank J',
      publishedAt: '2026-12-10',
      readTime: '4 min read',
      excerpt:
        'Splitting technical runbooks every 500 tokens destroys prerequisites. Here is how hierarchical linking guarantees deterministic checklist execution.',
      content:
        'When an engineering team responds to a Sev-1 outage, missing Step 2 because a naive vector chunker split a Notion doc can prolong downtime. VeriSOP splits docs into granular ~180-token actionable children anchored to ~1500-token parent contexts so every prerequisite and escalation contact stays intact.'
    },
    {
      id: 'blog_2',
      title: 'Eliminating the "Contradicted Claim" Problem Across Legacy Drives',
      category: 'Compliance',
      author: 'Shashank J & VeriSOP Core',
      publishedAt: '2026-12-14',
      readTime: '3 min read',
      excerpt:
        'Old PDFs and outdated wiki pages poison enterprise chatbots. Version-aware freshness scoring solves policy drift before execution.',
      content:
        'Organizations routinely change cloud vendors, expense thresholds, or database mandates while old files linger in shared folders. VeriSOP intercepts conflicting candidate chunks prior to synthesis and surfaces explicit discrepancy alerts citing both the superseded and active policies.'
    },
    {
      id: 'blog_3',
      title: 'Launching Dynamic Admin CMS + Installable PWA Ahead of B2B Rollout',
      category: 'Product Release',
      author: 'VeriSOP Product Team',
      publishedAt: '2026-12-17',
      readTime: '3 min read',
      isAnnouncement: true,
      excerpt:
        'Every public page, pricing package, blog post, FAQ, and career opening on VeriSOP is now dynamically controllable from the RBAC Admin Console.',
      content:
        'Non-engineering teams should never wait on developer deploys to update pricing, customer stories, or career listings. Our unified CMS layer empowers Admin and Operations leads to ship real-time site updates while keeping mobile users connected via zero-store PWA installation.'
    }
  ],
  careers: [
    {
      id: 'car_cofounder',
      title: 'Co-Founder with Investment (GTM / Commercial Growth)',
      department: 'Executive Leadership',
      type: 'Co-Founder · Equity + Revenue Share',
      location: 'Remote / Hybrid (India / Global)',
      compensation: 'Co-Founder Equity + Strategic Partner Allocation',
      summary:
        'Lead B2B enterprise sales, pilot customer acquisition (500-customer rollout), and Seed fundraising alongside our founding engineering core.',
      requirements: [
        'Proven track record in B2B SaaS sales, enterprise partnerships, or angel/VC investing',
        'Ability to pitch CXOs and close initial mid-market operational pilots',
        'Commitment to scale VeriSOP from MVP traction to Series A readiness'
      ],
      isOpen: true
    },
    {
      id: 'car_mobile',
      title: 'React Native / Expo Mobile Engineer',
      department: 'Engineering',
      type: 'Full-Time / Internship',
      location: 'Remote',
      compensation: 'Performance Stipend + Vested ESOP Eligibility',
      summary:
        'Build and polish our Android/iOS companion app connected to VeriSOP REST APIs, offline checklist sync, and push incident alerts.',
      requirements: [
        'Experience with React Native, Expo, TypeScript, and REST API integration',
        'Understanding of mobile responsive UX and secure JWT token storage'
      ],
      isOpen: true
    },
    {
      id: 'car_ops',
      title: 'Head of Operations (Enterprise Onboarding & QA)',
      department: 'Operations',
      type: 'Core Leadership Role',
      location: 'Remote',
      compensation: 'Performance Stipend + ESOP Eligibility',
      summary:
        'Own client onboarding SOPs, vendor coordination, platform QA testing, daily KPI tracking, and Admin Console catalog hygiene.',
      requirements: [
        'Structured operational mindset with strong documentation and process discipline',
        'Experience coordinating across tech, design, marketing, and customer support'
      ],
      isOpen: true
    }
  ],
  clients: [
    {
      id: 'cli_1',
      name: 'RicoZ Innovation (FIRSTRICOZ PRIVATE LIMITED)',
      sector: 'Enterprise Software & Venture Studio',
      integrationType: 'Founding Design Partner & Incubator',
      summary: 'Standardized internal playbooks, developer onboarding, and 30-day execution SOPs across engineering tracks.',
      badge: 'Founding Partner'
    },
    {
      id: 'cli_2',
      name: 'Notion Enterprise Workspaces',
      sector: 'Knowledge Infrastructure',
      integrationType: 'Native Block & Markdown Ingestion',
      summary: 'Continuous delta synchronization normalizing Notion engineering and HR pages with version tracking.',
      badge: 'Connector Live'
    },
    {
      id: 'cli_3',
      name: 'Atlassian Confluence & Google Drive',
      sector: 'Documentation & Cloud Storage',
      integrationType: 'Multi-Source Adapter Suite',
      summary: 'Extracts HTML/XHTML specs and shared Drive policy PDFs into verified parent-child RAG vectors.',
      badge: 'Connector Live'
    },
    {
      id: 'cli_4',
      name: 'Cloudflare Edge & MongoDB Atlas',
      sector: 'Cloud & Vector Infrastructure',
      integrationType: '24/7 Edge Delivery + Multi-Tenant DB',
      summary: 'Powering sub-100ms global frontend distribution, PWA caching, and isolated tenant data storage.',
      badge: 'Infrastructure Partner'
    }
  ],
  testimonials: [
    {
      id: 'tst_1',
      authorName: 'Aarav Patel',
      role: 'Department Lead, DevOps & SRE',
      company: 'Enterprise Design Partner',
      rating: 5,
      quote:
        'VeriSOP immediately caught a conflicting database standard between an older wiki page and our active v2.0 policy before our sprint team deployed the wrong schema.'
    },
    {
      id: 'tst_2',
      authorName: 'Ananya Rao',
      role: 'Operations Lead',
      company: 'RicoZ Operational Pilot',
      rating: 5,
      quote:
        'Turning 40-page onboarding PDFs into a prerequisite-gated checklist cut repetitive Slack questions across new hires within the first week.'
    },
    {
      id: 'tst_3',
      authorName: 'Priya Sharma',
      role: 'People & HR Specialist',
      company: 'Multi-Tenant Pilot',
      rating: 5,
      quote:
        'Updating FAQs, policies, and open roles straight from the Admin Console without waiting on engineering releases saves us hours every single week.'
    }
  ],
  faqs: [
    {
      id: 'faq_1',
      category: 'Product & AI',
      question: 'How does VeriSOP prevent AI hallucinations on critical company SOPs?',
      answer:
        'Every query passes through our deterministic Policy Contradiction & Freshness Detector and Prompt Injection Guard before synthesis. Answers are strictly grounded in cited chunks with exact document versions and URLs.'
    },
    {
      id: 'faq_2',
      category: 'Admin CMS',
      question: 'Can non-technical Admin or Operations staff update website pages and pricing?',
      answer:
        'Yes. Sign in with an Org Admin or Department Lead account, open Admin Console -> Website CMS Manager, and add, edit, or remove services, blogs, careers, clients, testimonials, FAQs, or legal policies. Changes reflect immediately across the site.'
    },
    {
      id: 'faq_3',
      category: 'Installation',
      question: 'Do employees need the Google Play Store to install VeriSOP on mobile?',
      answer:
        'No. VeriSOP supports Progressive Web App (PWA) installation directly from the "Install App" button in the top header for one-tap home-screen access.'
    },
    {
      id: 'faq_4',
      category: 'Security',
      question: 'How are API keys, credentials, and user passwords protected?',
      answer:
        'Passwords use PBKDF2 hashing with SHA-512, sessions verify HMAC-SHA256 tokens, outgoing payloads pass automatic secret/token redaction, and edge responses enforce strict CSP, HSTS, and X-Frame-Options headers.'
    }
  ],
  legal: {
    privacyTitle: 'Privacy Policy (DPDP Act 2023 Compliant)',
    privacyUpdatedAt: '2026-12-17',
    privacyBody:
      'VeriSOP (operated by FIRSTRICOZ PRIVATE LIMITED) collects only the information strictly necessary for organizational authentication, SOP execution audit logging, career applications, and B2B enquiries. User passwords are stored as salted cryptographic hashes, API credentials are redacted from logs, and personal data is never sold or shared with unauthorized third parties. You may request export or deletion of your personal records by emailing verisophq@gmail.com.',
    termsTitle: 'Terms of Service',
    termsUpdatedAt: '2026-12-17',
    termsBody:
      'By accessing VeriSOP, organizations agree to ingest only authorized company policies and maintain accurate role-based access permissions. Automated SOP guidance assists operational compliance but does not substitute certified legal, medical, or regulatory sign-off where mandated by law. Service availability is provided on an SLA basis per your active B2B tier.'
  },
  enquiries: [],
  applications: []
};

const UpsertCollectionSchema = z.enum([
  'services',
  'blogs',
  'careers',
  'clients',
  'testimonials',
  'faqs',
  'teamMembers'
]);

export const CmsMutationSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('update_settings'),
    data: z.object({
      brandName: z.string().min(2).max(80).optional(),
      tagline: z.string().min(2).max(160).optional(),
      heroTitle: z.string().min(4).max(200).optional(),
      heroSubtitle: z.string().min(4).max(500).optional(),
      heroCtaLabel: z.string().min(2).max(60).optional(),
      logoUrl: z.string().max(500).optional(),
      heroBannerUrl: z.string().max(500).optional(),
      usps: z.array(z.string().max(240)).max(6).optional(),
      supportEmail: z.string().email().max(120).optional(),
      companyName: z.string().min(2).max(120).optional(),
      officeAddress: z.string().min(4).max(200).optional(),
      customerVideoTitle: z.string().min(2).max(160).optional(),
      customerVideoSubtitle: z.string().max(400).optional(),
      customerVideoUrl: z.string().max(400).optional(),
      customerVideoDuration: z.string().max(24).optional(),
      customerVideoHighlights: z.array(z.string().max(200)).max(10).optional()
    })
  }),
  z.object({
    action: z.literal('update_about'),
    data: z.object({
      mission: z.string().min(4).max(600).optional(),
      vision: z.string().min(4).max(600).optional(),
      story: z.string().min(4).max(1200).optional(),
      achievements: z.array(z.string().max(240)).max(12).optional()
    })
  }),
  z.object({
    action: z.literal('upsert_item'),
    collection: UpsertCollectionSchema,
    item: z.record(z.string(), z.unknown())
  }),
  z.object({
    action: z.literal('delete_item'),
    collection: UpsertCollectionSchema,
    id: z.string().min(1).max(100)
  }),
  z.object({
    action: z.literal('update_legal'),
    data: z.object({
      privacyTitle: z.string().min(2).max(120).optional(),
      privacyBody: z.string().min(10).max(5000).optional(),
      termsTitle: z.string().min(2).max(120).optional(),
      termsBody: z.string().min(10).max(5000).optional()
    })
  }),
  z.object({
    action: z.literal('submit_contact'),
    data: z.object({
      name: z.string().min(2).max(100),
      email: z.string().email().max(120),
      company: z.string().max(120).optional().default(''),
      subject: z.string().min(2).max(150),
      message: z.string().min(5).max(2000)
    })
  }),
  z.object({
    action: z.literal('submit_career'),
    data: z.object({
      roleId: z.string().min(1).max(80),
      roleTitle: z.string().min(2).max(120),
      applicantName: z.string().min(2).max(100),
      email: z.string().email().max(120),
      portfolioUrl: z.string().max(300).optional().default(''),
      experienceSummary: z.string().min(10).max(2000)
    })
  }),
  z.object({
    action: z.literal('update_submission_status'),
    target: z.enum(['enquiries', 'applications']),
    id: z.string().min(1).max(100),
    status: z.enum(['new', 'reviewed', 'resolved', 'received', 'shortlisted', 'hired', 'archived'])
  }),
  z.object({
    action: z.literal('delete_submission'),
    target: z.enum(['enquiries', 'applications']),
    id: z.string().min(1).max(100)
  }),
  z.object({
    action: z.literal('reset_defaults')
  })
]);

export type CmsMutation = z.infer<typeof CmsMutationSchema>;

function cloneDefaultCmsState(): CmsState {
  return JSON.parse(JSON.stringify(DEFAULT_CMS_STATE)) as CmsState;
}

function sanitizeArrayStrings(arr: unknown, fallback: string[], maxItems = 12): string[] {
  if (!Array.isArray(arr)) return fallback;
  return arr
    .map(v => sanitizeCmsText(String(v ?? ''), 240))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeCollectionItem(collection: CmsCollectionName, raw: Record<string, unknown>): Record<string, unknown> {
  const id = sanitizeCmsText(String(raw.id || ''), 80) || `${collection}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  switch (collection) {
    case 'services':
      return {
        id,
        kind: raw.kind === 'solution' ? 'solution' : 'b2b_package',
        name: sanitizeCmsText(String(raw.name || 'Untitled Service'), 120),
        badge: sanitizeCmsText(String(raw.badge || 'Package'), 40),
        price: sanitizeCmsText(String(raw.price || 'Custom'), 40),
        billingCycle: sanitizeCmsText(String(raw.billingCycle || 'per month'), 60),
        summary: sanitizeCmsText(String(raw.summary || ''), 400),
        features: sanitizeArrayStrings(raw.features, [], 10),
        ctaLabel: sanitizeCmsText(String(raw.ctaLabel || 'Get Started'), 60)
      };
    case 'blogs':
      return {
        id,
        title: sanitizeCmsText(String(raw.title || 'Untitled Insight'), 160),
        category: sanitizeCmsText(String(raw.category || 'Engineering'), 60),
        author: sanitizeCmsText(String(raw.author || 'VeriSOP Team'), 80),
        publishedAt: sanitizeCmsText(String(raw.publishedAt || new Date().toISOString().slice(0, 10)), 24),
        readTime: sanitizeCmsText(String(raw.readTime || '3 min read'), 30),
        excerpt: sanitizeCmsText(String(raw.excerpt || ''), 400),
        content: sanitizeCmsText(String(raw.content || ''), 5000),
        coverImageUrl: sanitizeSafeUrl(String(raw.coverImageUrl || '')),
        isAnnouncement: raw.isAnnouncement === true
      };
    case 'careers':
      return {
        id,
        title: sanitizeCmsText(String(raw.title || 'Open Role'), 120),
        department: sanitizeCmsText(String(raw.department || 'Technology'), 60),
        type: sanitizeCmsText(String(raw.type || 'Full-Time'), 60),
        location: sanitizeCmsText(String(raw.location || 'Remote'), 80),
        compensation: sanitizeCmsText(String(raw.compensation || 'Performance + ESOP'), 100),
        summary: sanitizeCmsText(String(raw.summary || ''), 500),
        requirements: sanitizeArrayStrings(raw.requirements, [], 10),
        isOpen: raw.isOpen !== false
      };
    case 'clients':
      return {
        id,
        name: sanitizeCmsText(String(raw.name || 'Partner Name'), 120),
        sector: sanitizeCmsText(String(raw.sector || 'Enterprise'), 80),
        integrationType: sanitizeCmsText(String(raw.integrationType || 'Partner'), 80),
        summary: sanitizeCmsText(String(raw.summary || ''), 400),
        badge: sanitizeCmsText(String(raw.badge || 'Verified Partner'), 40),
        logoUrl: sanitizeSafeUrl(String(raw.logoUrl || ''))
      };
    case 'testimonials': {
      const ratingNum = Number(raw.rating);
      return {
        id,
        authorName: sanitizeCmsText(String(raw.authorName || 'Customer'), 80),
        role: sanitizeCmsText(String(raw.role || 'Team Lead'), 80),
        company: sanitizeCmsText(String(raw.company || 'Enterprise Client'), 100),
        rating: Number.isFinite(ratingNum) ? Math.min(5, Math.max(1, Math.round(ratingNum))) : 5,
        quote: sanitizeCmsText(String(raw.quote || ''), 600)
      };
    }
    case 'faqs':
      return {
        id,
        category: sanitizeCmsText(String(raw.category || 'General'), 60),
        question: sanitizeCmsText(String(raw.question || ''), 240),
        answer: sanitizeCmsText(String(raw.answer || ''), 1200)
      };
    case 'teamMembers':
      return {
        id,
        name: sanitizeCmsText(String(raw.name || ''), 80),
        role: sanitizeCmsText(String(raw.role || ''), 80),
        department: sanitizeCmsText(String(raw.department || ''), 80),
        bio: sanitizeCmsText(String(raw.bio || ''), 400),
        avatarUrl: sanitizeSafeUrl(String(raw.avatarUrl || ''))
      };
  }
}

/**
 * Pure, uniform state reducer used across server API and client CMS persistence.
 */
export function applyCmsMutation(state: CmsState, mutation: CmsMutation): CmsState {
  const next: CmsState = JSON.parse(JSON.stringify(state)) as CmsState;

  switch (mutation.action) {
    case 'reset_defaults':
      return cloneDefaultCmsState();

    case 'update_settings': {
      const d = mutation.data;
      next.siteSettings = {
        ...next.siteSettings,
        ...(d.brandName !== undefined ? { brandName: sanitizeCmsText(d.brandName, 80) } : {}),
        ...(d.tagline !== undefined ? { tagline: sanitizeCmsText(d.tagline, 160) } : {}),
        ...(d.heroTitle !== undefined ? { heroTitle: sanitizeCmsText(d.heroTitle, 200) } : {}),
        ...(d.heroSubtitle !== undefined ? { heroSubtitle: sanitizeCmsText(d.heroSubtitle, 500) } : {}),
        ...(d.heroCtaLabel !== undefined ? { heroCtaLabel: sanitizeCmsText(d.heroCtaLabel, 60) } : {}),
        ...(d.logoUrl !== undefined ? { logoUrl: sanitizeSafeUrl(d.logoUrl) } : {}),
        ...(d.heroBannerUrl !== undefined ? { heroBannerUrl: sanitizeSafeUrl(d.heroBannerUrl) } : {}),
        ...(d.usps !== undefined ? { usps: sanitizeArrayStrings(d.usps, next.siteSettings.usps, 6) } : {}),
        ...(d.supportEmail !== undefined ? { supportEmail: sanitizeCmsText(d.supportEmail, 120) } : {}),
        ...(d.companyName !== undefined ? { companyName: sanitizeCmsText(d.companyName, 120) } : {}),
        ...(d.officeAddress !== undefined ? { officeAddress: sanitizeCmsText(d.officeAddress, 200) } : {}),
        ...(d.customerVideoTitle !== undefined ? { customerVideoTitle: sanitizeCmsText(d.customerVideoTitle, 160) } : {}),
        ...(d.customerVideoSubtitle !== undefined ? { customerVideoSubtitle: sanitizeCmsText(d.customerVideoSubtitle, 400) } : {}),
        ...(d.customerVideoUrl !== undefined ? { customerVideoUrl: sanitizeSafeUrl(d.customerVideoUrl) } : {}),
        ...(d.customerVideoDuration !== undefined ? { customerVideoDuration: sanitizeCmsText(d.customerVideoDuration, 24) } : {}),
        ...(d.customerVideoHighlights !== undefined
          ? { customerVideoHighlights: sanitizeArrayStrings(d.customerVideoHighlights, next.siteSettings.customerVideoHighlights, 10) }
          : {}),
        updatedAt: new Date().toISOString()
      };
      return next;
    }

    case 'update_about': {
      const d = mutation.data;
      next.about = {
        ...next.about,
        ...(d.mission !== undefined ? { mission: sanitizeCmsText(d.mission, 600) } : {}),
        ...(d.vision !== undefined ? { vision: sanitizeCmsText(d.vision, 600) } : {}),
        ...(d.story !== undefined ? { story: sanitizeCmsText(d.story, 1200) } : {}),
        ...(d.achievements !== undefined
          ? { achievements: sanitizeArrayStrings(d.achievements, next.about.achievements, 12) }
          : {})
      };
      return next;
    }

    case 'update_legal': {
      const d = mutation.data;
      const today = new Date().toISOString().slice(0, 10);
      next.legal = {
        ...next.legal,
        ...(d.privacyTitle !== undefined ? { privacyTitle: sanitizeCmsText(d.privacyTitle, 120) } : {}),
        ...(d.privacyBody !== undefined ? { privacyBody: sanitizeCmsText(d.privacyBody, 5000), privacyUpdatedAt: today } : {}),
        ...(d.termsTitle !== undefined ? { termsTitle: sanitizeCmsText(d.termsTitle, 120) } : {}),
        ...(d.termsBody !== undefined ? { termsBody: sanitizeCmsText(d.termsBody, 5000), termsUpdatedAt: today } : {})
      };
      return next;
    }

    case 'upsert_item': {
      const cleanItem = sanitizeCollectionItem(mutation.collection, mutation.item);
      const list = (mutation.collection === 'teamMembers' ? next.about.teamMembers : next[mutation.collection]) as Array<{ id: string }>;
      const idx = list.findIndex(entry => entry.id === cleanItem.id);
      if (idx >= 0) {
        list[idx] = cleanItem as { id: string };
      } else {
        list.unshift(cleanItem as { id: string });
      }
      return next;
    }

    case 'delete_item': {
      if (mutation.collection === 'teamMembers') {
        next.about.teamMembers = next.about.teamMembers.filter(m => m.id !== mutation.id);
      } else {
        const filtered = (next[mutation.collection] as Array<{ id: string }>).filter(item => item.id !== mutation.id);
        (next[mutation.collection] as Array<{ id: string }>) = filtered;
      }
      return next;
    }

    case 'submit_contact': {
      const entry: ContactEnquiry = {
        id: `enq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: sanitizeCmsText(mutation.data.name, 100),
        email: sanitizeCmsText(mutation.data.email, 120),
        company: sanitizeCmsText(mutation.data.company || '', 120),
        subject: sanitizeCmsText(mutation.data.subject, 150),
        message: sanitizeCmsText(mutation.data.message, 2000),
        createdAt: new Date().toISOString(),
        status: 'new'
      };
      next.enquiries.unshift(entry);
      if (next.enquiries.length > 100) next.enquiries.pop();
      return next;
    }

    case 'submit_career': {
      const app: CareerApplication = {
        id: `app_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        roleId: sanitizeCmsText(mutation.data.roleId, 80),
        roleTitle: sanitizeCmsText(mutation.data.roleTitle, 120),
        applicantName: sanitizeCmsText(mutation.data.applicantName, 100),
        email: sanitizeCmsText(mutation.data.email, 120),
        portfolioUrl: sanitizeSafeUrl(mutation.data.portfolioUrl || ''),
        experienceSummary: sanitizeCmsText(mutation.data.experienceSummary, 2000),
        createdAt: new Date().toISOString(),
        status: 'received'
      };
      next.applications.unshift(app);
      if (next.applications.length > 100) next.applications.pop();
      return next;
    }

    case 'update_submission_status': {
      if (mutation.target === 'enquiries') {
        const status: ContactEnquiry['status'] =
          mutation.status === 'reviewed' || mutation.status === 'resolved' ? mutation.status : 'new';
        next.enquiries = next.enquiries.map(item =>
          item.id === mutation.id ? { ...item, status } : item
        );
      } else {
        const status: CareerApplication['status'] =
          mutation.status === 'shortlisted' || mutation.status === 'hired' || mutation.status === 'archived'
            ? mutation.status
            : 'received';
        next.applications = next.applications.map(item =>
          item.id === mutation.id ? { ...item, status } : item
        );
      }
      return next;
    }

    case 'delete_submission': {
      if (mutation.target === 'enquiries') {
        next.enquiries = next.enquiries.filter(item => item.id !== mutation.id);
      } else {
        next.applications = next.applications.filter(item => item.id !== mutation.id);
      }
      return next;
    }
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __VERISOP_CMS_STORE__: CmsState | undefined;
}

export function getServerCmsState(): CmsState {
  if (!globalThis.__VERISOP_CMS_STORE__) {
    globalThis.__VERISOP_CMS_STORE__ = cloneDefaultCmsState();
  }
  return globalThis.__VERISOP_CMS_STORE__;
}

export function mutateServerCmsState(mutation: CmsMutation): CmsState {
  const updated = applyCmsMutation(getServerCmsState(), mutation);
  globalThis.__VERISOP_CMS_STORE__ = updated;
  return updated;
}
