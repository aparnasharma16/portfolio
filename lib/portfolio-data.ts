const experienceYears = '8+';
const headline = 'I design the system, write the code, and own it in production.';
const subhead = `${experienceYears} years across the whole stack, from React and Next.js to Node.js, NestJS, and Kafka. I’ve led engineering teams on payments, commerce, and internal platforms.`;

export const profile = {
  name: 'Aparna Sharma',
  title: 'Senior Software Engineer (Full Stack)',
  location: 'Bengaluru, India',
  /** Hero headline: the one bold line on the site. */
  headline,
  /** Supporting line under the headline. */
  subhead,
  /** Headline + subhead, for meta descriptions and link previews. */
  valueProposition: `${headline} ${subhead}`,
  metaDescription: `Senior Software Engineer at PayPal with ${experienceYears} years of leading web architecture, full-stack delivery, and engineering teams. Bengaluru.`,
  experienceYears,
  yearsExperience: `${experienceYears} years`,
  /** Title and line of the home page contact box. */
  contactHeadline: 'Want to talk engineering?',
  contactNote:
    'Frontend architecture, testing, or leading a team: I’m always happy to compare notes. Email is the quickest way to reach me.',
  /** The one personal line in the home hero; the book she's reading now follows it. */
  awayFromWork: 'Away from the keyboard I paint, go on long drives, and I’m reading',
  resumeLastUpdated: 'December 2026',
  links: {
    email: 'mailto:aparnasharma157@gmail.com',
    emailDisplay: 'aparnasharma157@gmail.com',
    linkedin: 'https://www.linkedin.com/in/aparna-sharma-97006b141/',
    github: 'https://github.com/aparnasharma16',
    twitter: 'https://x.com/aparna1697',
    instagram: 'https://www.instagram.com/aparnasharma1601',
  },
  resumePdfPath: '/Aparna_Sharma_FullStack_Developer.pdf',
  /** Picture of the PDF, shown where a PDF can't be embedded. Remake it when the PDF changes. */
  resumePreview: { src: '/resume-preview.png', width: 1240, height: 1605 },
  avatarPath: '/aparna-sharma.jpeg',
  siteUrl: 'https://www.aparna-sharma.in',
};

/** The one closing quote on the site, after the Hobbies page's content. */
export const closingQuote = {
  text: 'Yoga ends sorrow for one who is moderate in eating and recreation, balanced in work, and regulated in sleep and waking.',
  attribution: 'Bhagavad Gita, 6.17',
} as const;

/** The line under each inner page's title: specific to the page, not a restated title. */
export const pageIntros = {
  work: 'From PHP developer to technical lead at Dentsu, and now senior engineer at PayPal.',
  impact:
    'What changed because of the work: the results, the projects behind them, and how I lead.',
  hobbies: 'Painting, long drives, and a growing bookshelf: what I do away from the keyboard.',
} as const;

/** The box that ends the Work page, leading on to the case studies. */
export const workNextStep = {
  title: 'The stories behind these roles',
  note: 'A closer look at the projects: what was hard, what I did, and what changed.',
  action: 'Read the case studies',
  href: '/impact#case-studies',
} as const;

export type ExpertiseArea = {
  label: string;
  description: string;
  /** Optional supporting points shown under the description. */
  details?: readonly string[];
};

export const expertiseAreas: ExpertiseArea[] = [
  {
    label: 'Frontend architecture',
    description:
      'Set the frontend direction for large React and TypeScript apps: component systems, state architecture, performance, and accessibility standards the whole team builds on.',
  },
  {
    label: 'Backend and APIs',
    description:
      'Design Node.js services and APIs that hold up under load, with clear contracts, Redis caching, Kafka messaging, and a deliberate path from monolith to microservices.',
  },
  {
    label: 'Technical leadership',
    description:
      'Lead teams of up to 8 engineers: set technical direction, raise the bar through reviews and standards, and grow people into owners.',
    details: [
      'Set architecture and delivery plans for the team, and led release readiness.',
      'Mentored engineers on React, testing, and maintainable patterns, helping juniors grow into confident feature owners.',
      'Stayed hands-on in the code while setting direction, so technical decisions stayed grounded.',
    ],
  },
];

export type FeaturedWin = {
  metric: string;
  title: string;
  summary: string;
};

export const featuredWins: FeaturedWin[] = [
  {
    metric: '45%',
    title: 'Fewer production bugs',
    summary:
      'Brought in stronger testing standards and review habits while leading a team through a large platform migration.',
  },
  {
    metric: '30%',
    title: 'Less downtime',
    summary:
      'Led the move from a monolith to microservices with Kafka, so a failure in one part no longer took down the rest.',
  },
  {
    metric: '40%',
    title: 'Faster delivery',
    summary:
      'Built reusable component patterns for e-commerce teams, so new features took less time to ship.',
  },
  {
    metric: '95%',
    title: 'Regression coverage',
    summary:
      'Added Cypress tests across the critical shopping journeys, so regressions were caught before release.',
  },
];

export type StackGroupId =
  | 'frontend'
  | 'backend'
  | 'data'
  | 'testing'
  | 'commerce'
  | 'delivery'
  | 'architecture'
  | 'practice';

export type StackGroup = {
  id: StackGroupId;
  title: string;
  /** One-line answer to "what do you use this for?" */
  summary: string;
  /** `capability`: how I work (design, leadership), shown as plain text rather than tool chips. */
  kind?: 'capability';
  items: string[];
};

/**
 * Single source for every stack listing (home preview, impact breakdown). Ordered the way
 * a lead is read: how systems are designed and teams are led first, then the tools.
 * Within a group, the most senior items come first, since previews show only the first few.
 */
export const stack: StackGroup[] = [
  {
    id: 'architecture',
    title: 'Architecture & design',
    summary: 'Thinking a system through, and writing it down, before it is built.',
    kind: 'capability',
    items: [
      'System design',
      'Micro-frontends',
      'API contract design',
      'Technical design docs',
      'High-level design (HLD)',
      'Low-level design (LLD)',
      'Microservices',
      'Event-driven architecture',
    ],
  },
  {
    id: 'practice',
    title: 'Leadership & practice',
    summary: 'How I lead a team, not just a codebase.',
    kind: 'capability',
    items: [
      'Technical direction',
      'Design reviews',
      'Code review standards',
      'Mentoring',
      'Release planning',
      'Accessibility',
      'Core Web Vitals',
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend',
    summary: 'Interfaces that stay fast as data and teams grow.',
    items: [
      'Next.js',
      'React',
      'TypeScript',
      'JavaScript',
      'Redux',
      'RTK Query',
      'Design systems',
      'Tailwind CSS',
      'Formik',
      'HTML',
      'CSS',
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    summary: 'The APIs and services behind the screens.',
    items: ['Express', 'NestJS', 'Node.js', 'GraphQL', 'REST APIs', 'Kafka', 'Swagger', 'PHP'],
  },
  {
    id: 'testing',
    title: 'Quality & testing',
    summary: 'A test strategy and release gates, from unit tests to full user journeys.',
    items: ['Testing strategy', 'CI quality gates', 'Jest', 'Cypress', 'Playwright', 'Storybook'],
  },
  {
    id: 'data',
    title: 'Data & caching',
    summary: 'Storage and caching for high-traffic workflows.',
    items: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis'],
  },
  {
    id: 'commerce',
    title: 'Commerce & payments',
    summary: 'Checkout, storefront and search platforms.',
    items: ['PayPal', 'Shopify', 'SFCC', 'WooCommerce', 'Algolia'],
  },
  {
    id: 'delivery',
    title: 'Cloud & delivery',
    summary: 'Getting changes to production safely.',
    items: ['CI/CD', 'AWS', 'Git'],
  },
];

export type CaseStudy = {
  title: string;
  company: string;
  logo?: string;
  period: string;
  context: string;
  problem: string;
  ownership: string;
  outcome: string;
  tech: string[];
  /** A long list (e.g. a component library), grouped and folded until asked for. */
  artifacts?: { label: string; items: string[] }[];
};

export const caseStudies: CaseStudy[] = [
  {
    title: 'Designing a shared frontend module',
    company: 'PayPal',
    logo: '/logos/paypal.svg',
    period: '2025 – Present',
    context: 'A shared piece of interface that more than one team can build on.',
    problem:
      'It had to stay clear for people when something went wrong, and be easy for other teams to adopt.',
    ownership:
      'Led the frontend design, wrote the design documents, and led the build with the team while working through open questions with partner teams.',
    outcome:
      'Other teams can use it without owning its logic, success and error cases are easy to test, and slow or failed steps end in a clear outcome instead of a dead end.',
    tech: ['React', 'TypeScript', 'GraphQL', 'Node.js', 'Jest'],
  },
  {
    title: 'Improving an internal operations dashboard',
    company: 'PayPal',
    logo: '/logos/paypal.svg',
    period: '2025 – Present',
    context: 'An internal dashboard that teams use in their day-to-day work.',
    problem: 'It had to apply the right access rules and stay fast as data grew.',
    ownership:
      'Wrote the high- and low-level designs, led features from design to release, and designed a multi-step approval workflow. Set the frontend test strategy and made code quality a release gate.',
    outcome:
      'Approvals stay fast as volume grows, bad data is caught before it is saved, and access rules are enforced consistently.',
    tech: ['React', 'TypeScript', 'Node.js', 'REST', 'Jest', 'Cypress'],
  },
  {
    title: 'Moving a monolith to microservices',
    company: 'Dentsu (Merkle)',
    logo: '/logos/dentsu.jpg',
    period: '2024 – 2025',
    context:
      'A team of 8 building MERN applications on a platform that had outgrown its single codebase.',
    problem:
      'One failing part could take the whole system down, every release felt risky, and bugs were reaching production faster than the team could close them.',
    ownership:
      'Led the team through the migration: guided which pieces to split out and when, moved services to talk over Kafka, set the Jest and Cypress standards, and tightened code review and release steps.',
    outcome:
      'A failure in one service stays in that service, fewer bugs make it to production, and the review and release habits outlasted the migration.',
    tech: ['MongoDB', 'Express', 'React', 'Node.js', 'Kafka', 'Jest', 'Cypress', 'MySQL'],
  },
  {
    title: 'Shared building blocks for commerce storefronts',
    company: 'Dentsu (Merkle)',
    logo: '/logos/dentsu.jpg',
    period: '2021 – 2024',
    context:
      'Several product teams building storefronts for different markets on the same commerce platforms.',
    problem:
      'Each team rebuilt the same pieces its own way. Features were slow to ship, the storefronts drifted apart, and broken shopping flows were often found by customers first.',
    ownership:
      'Built component patterns the teams could share, customised the commerce frontends, added Cypress tests across the main shopping journeys, and mentored junior engineers on React.',
    outcome:
      'New features start from parts that already work, regressions in the shopping journeys get caught before release, and the storefronts load noticeably faster.',
    tech: ['React', 'TypeScript', 'Redux', 'Shopify', 'GraphQL', 'Tailwind CSS', 'Cypress'],
  },
  {
    title: 'An internal component library teams install',
    company: 'Dentsu (Merkle)',
    logo: '/logos/dentsu.jpg',
    period: '2024 – 2025',
    context:
      'Frontend teams across the company kept building the same UI from scratch, and each project came out a little different from the last.',
    problem:
      'There was nothing shared to start from, so every team rebuilt its own modals, tables, and form fields, each with its own bugs and its own look.',
    ownership:
      'Led the build of a library of 50+ React components, shipped as an internal package teams add like any other dependency, and wrote its Storybook docs with three teammates.',
    outcome:
      'Teams install one package instead of rebuilding the basics, new screens start from tested parts, and products across teams look and behave the same way.',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Storybook', 'Jest'],
    artifacts: [
      {
        label: 'Actions and menus',
        items: [
          'Button',
          'Button group',
          'Toggle button',
          'Toggle button group',
          'Dropdown menu',
          'Context menu',
          'Command menu',
          'Menu bar',
        ],
      },
      {
        label: 'Forms',
        items: [
          'Form field',
          'Label',
          'Text input',
          'Input with addons',
          'Text area',
          'Select',
          'Combobox',
          'Checkbox',
          'Radio group',
          'Toggle switch',
          'Slider',
          'Date picker',
          'Calendar',
          'One-time code input',
        ],
      },
      {
        label: 'Overlays',
        items: [
          'Modal',
          'Confirm dialog',
          'Drawer',
          'Side panel',
          'Popover',
          'Tooltip',
          'Hover preview',
        ],
      },
      {
        label: 'Navigation',
        items: ['Navigation menu', 'Breadcrumbs', 'Tabs', 'Pagination', 'Sidebar'],
      },
      {
        label: 'Data display',
        items: [
          'Table',
          'Data table',
          'Card',
          'List item',
          'Avatar',
          'Badge',
          'Chart',
          'Carousel',
          'Keyboard shortcut hint',
        ],
      },
      {
        label: 'Feedback',
        items: [
          'Alert banner',
          'Toast',
          'Progress bar',
          'Spinner',
          'Loading skeleton',
          'Empty state',
        ],
      },
      {
        label: 'Layout',
        items: [
          'Accordion',
          'Expandable section',
          'Divider',
          'Scroll container',
          'Resizable panels',
          'Responsive media',
          'Text styles',
        ],
      },
    ],
  },
];

export type ExperienceEntry = {
  role: string;
  company: string;
  logo?: string;
  location: string;
  workType: string;
  period: string;
  periodShort: string;
  current?: boolean;
  tech: string[];
  highlights: string[];
  group?: string;
};

export const experience: ExperienceEntry[] = [
  {
    role: 'Senior Software Engineer (Full Stack)',
    company: 'PayPal',
    logo: '/logos/paypal.svg',
    location: 'Bengaluru, India',
    workType: 'On-Site',
    period: 'October 2025 – Present',
    periodShort: 'Oct 2025 – Present',
    current: true,
    tech: ['React', 'TypeScript', 'Node', 'REST', 'GraphQL', 'Jest', 'Cypress'],
    highlights: [
      'Led the frontend design of a shared module used by more than one team, from the first design documents through the build.',
      'Kept it self-contained, so other teams can adopt it without taking on its logic.',
      'Planned for failure from the start, so every error or slow step ends in a clear outcome, and made each case easy to test.',
      'Wrote the high- and low-level designs for an internal operations dashboard, and led features from design to release, including a multi-step approval workflow.',
      "Reviewed partner teams' changes against the design, turned gaps into clear asks, and unblocked cross-team issues.",
      'Made code quality a release gate, set the testing strategy, fixed critical production issues at the root, and mentored engineers through code reviews.',
    ],
  },
  {
    role: 'Technical Lead (Full Stack)',
    company: 'Dentsu (Merkle)',
    logo: '/logos/dentsu.jpg',
    location: 'Bengaluru, India',
    workType: 'On-Site',
    period: 'November 2024 – October 2025',
    periodShort: 'Nov 2024 – Oct 2025',
    group: 'dentsu',
    tech: ['MongoDB', 'Express', 'React', 'Node', 'TypeScript', 'Kafka', 'Redis', 'MySQL'],
    highlights: [
      'Led a team of 8 engineers building MERN applications: set the technical direction, planned releases, and stayed hands-on in the code.',
      'Wrote HLD and LLD documents for new services and features, and ran design reviews with product, QA, and partner engineering teams before any build started.',
      'Led the move from a monolith to microservices with Kafka, cutting downtime by 30%.',
      'Raised the testing bar with Jest and Cypress standards and stricter code reviews, cutting production bugs by 45%.',
      'Led the build of a shared library of 50+ React components with Storybook docs, now used across internal frontends.',
      'Introduced Redis caching and tuned the Node.js services behind our main applications.',
      'Standardized API contracts with Swagger so frontend and backend teams could build in parallel.',
      'Mentored engineers across teams on React, testing, and system design, and set up the code review process the team still follows.',
    ],
  },
  {
    role: 'Senior Software Developer (Full Stack)',
    company: 'Dentsu (Merkle)',
    logo: '/logos/dentsu.jpg',
    location: 'Bengaluru, India',
    workType: 'On-Site',
    period: 'April 2023 – October 2024',
    periodShort: 'Apr 2023 – Oct 2024',
    group: 'dentsu',
    tech: ['React', 'Redux', 'TypeScript', 'GraphQL', 'Node', 'Formik', 'RTK Query'],
    highlights: [
      'Led frontend architecture for enterprise e-commerce apps: wrote the design docs, set the state management patterns, and reviewed every major change.',
      'Built reusable UI patterns shared across product teams, speeding up feature delivery by 40%.',
      'Designed the state layer with Redux, RTK Query, and Formik, which removed duplicate API calls and made complex forms easier to maintain.',
      'Improved Core Web Vitals on multi-market storefronts, cutting page load time by about 2 seconds.',
      'Set up Cypress coverage for the critical shopping journeys, reaching 95% regression coverage.',
      'Worked with backend teams on GraphQL and Node.js API design, and wrote the LLD for the frontend side of each integration.',
      'Mentored junior engineers on React, TypeScript, and testing.',
    ],
  },
  {
    role: 'Frontend Developer',
    company: 'Dentsu (Merkle)',
    logo: '/logos/dentsu.jpg',
    location: 'Bengaluru, India',
    workType: 'On-Site',
    period: 'August 2021 – March 2023',
    periodShort: 'Aug 2021 – Mar 2023',
    group: 'dentsu',
    tech: ['React', 'JavaScript', 'Node', 'Algolia', 'HTML', 'CSS'],
    highlights: [
      'Led frontend for multi-region e-commerce storefronts.',
      'Built dashboards and improved UX with Algolia search.',
      'Collaborated on Node.js APIs and improved accessibility standards.',
    ],
  },
  {
    role: 'PHP Developer',
    company: 'ONS Tech',
    location: 'Chandigarh, India',
    workType: 'On-Site',
    period: 'August 2018 – July 2021',
    periodShort: 'Aug 2018 – Jul 2021',
    group: 'onstech',
    tech: ['PHP', 'MySQL', 'Redis', 'JavaScript', 'CMS'],
    highlights: [
      'Developed web solutions using PHP and CMS platforms.',
      'Implemented Redis caching, improving performance by 40%.',
      'Built internal tools and automated workflows for CRM systems.',
    ],
  },
  {
    role: 'Trainee',
    company: 'ONS Tech',
    location: 'Chandigarh, India',
    workType: 'On-Site',
    period: 'January 2018 – July 2018',
    periodShort: 'Jan 2018 – Jul 2018',
    group: 'onstech',
    tech: ['PHP', 'MySQL', 'JavaScript'],
    highlights: ['Developed a project management system with reporting and database design.'],
  },
];

export const currentRole = experience.find((job) => job.current);

/** What a role shows inside its company group. The rest lives on the group itself. */
export type GroupedRole = Pick<
  ExperienceEntry,
  'role' | 'company' | 'periodShort' | 'tech' | 'highlights'
>;

const toGroupedRole = ({ role, company, periodShort, tech, highlights }: ExperienceEntry) => ({
  role,
  company,
  periodShort,
  tech,
  highlights,
});

export type GroupedExperience = {
  company: string;
  logo?: string;
  location: string;
  workType: string;
  period: string;
  periodShort: string;
  /** Time spent at a past company, counted like LinkedIn ("4 yrs 3 mos"); '' while current. */
  duration: string;
  current?: boolean;
  /** Only the fields a role row needs, so client components aren't sent the rest. */
  roles: GroupedRole[];
};

/** Start and end of a "Mon YYYY – Mon YYYY" range; a single date is both ends. */
function periodBounds(period: string) {
  const [start, end = start] = period.split(/\s+[–—-]\s+/);
  return { start, end };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Mon YYYY" as a month count. */
function monthIndex(date: string) {
  const [month, year] = date.split(/\s+/);
  return Number(year) * 12 + MONTHS.indexOf(month);
}

/**
 * Length of a finished "Mon YYYY – Mon YYYY" range, both months included: "4 yrs 3 mos".
 * Ongoing ranges ("– Present") return '': the pages are prerendered, so a count up to
 * today would freeze at build time (and Cache Components rejects `new Date()` there).
 */
function duration(period: string) {
  const { start, end } = periodBounds(period);
  if (/present/i.test(end)) return '';
  const months = monthIndex(end) - monthIndex(start) + 1;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [
    years ? `${years} ${years === 1 ? 'yr' : 'yrs'}` : '',
    rest ? `${rest} ${rest === 1 ? 'mo' : 'mos'}` : '',
  ];
  return parts.filter(Boolean).join(' ');
}

export function groupExperience(jobs: ExperienceEntry[]): GroupedExperience[] {
  const result: GroupedExperience[] = [];
  let i = 0;
  while (i < jobs.length) {
    const job = jobs[i];
    if (job.group) {
      const groupJobs: ExperienceEntry[] = [];
      while (i < jobs.length && jobs[i].group === job.group) {
        groupJobs.push(jobs[i]);
        i++;
      }
      const first = groupJobs[0];
      const last = groupJobs[groupJobs.length - 1];
      const span = `${periodBounds(last.periodShort).start} – ${periodBounds(first.periodShort).end}`;
      result.push({
        company: first.company,
        logo: first.logo,
        location: first.location,
        workType: first.workType,
        period: span,
        periodShort: span,
        duration: duration(span),
        current: first.current,
        roles: groupJobs.map(toGroupedRole),
      });
    } else {
      result.push({
        company: job.company,
        logo: job.logo,
        location: job.location,
        workType: job.workType,
        period: job.period,
        periodShort: job.periodShort,
        duration: duration(job.periodShort),
        current: job.current,
        roles: [toGroupedRole(job)],
      });
      i++;
    }
  }
  return result;
}

/** Logos that are a whole coloured tile, so they fill the frame instead of sitting inside it. */
export const tileLogos: readonly string[] = ['/logos/dentsu.jpg', '/logos/chitkara.svg'];

export const education = {
  degree: 'B.E., Computer Science & Engineering',
  school: 'Chitkara Institute of Engineering & Technology',
  logo: '/logos/chitkara.svg',
  years: '2014 – 2018',
} as const;

export const accomplishments = [
  {
    title: 'Certified AI Associate',
    org: 'Salesforce',
    date: 'Oct 17, 2024',
    note: 'Validated applied AI fundamentals and practical product understanding.',
  },
  {
    title: 'Q4 Make It Real Award',
    org: 'Dentsu (Merkle)',
    date: '2023',
    note: 'Recognized for delivery impact and contribution to product execution.',
  },
  {
    title: 'Certified JavaScript Developer I',
    org: 'Salesforce',
    date: 'Jul 10, 2023',
    note: 'Demonstrated strong JavaScript foundation across modern application work.',
  },
  {
    title: 'Q3 Trail Blazer Award',
    org: 'Dentsu (Merkle)',
    date: '2022',
    note: 'Recognized for initiative, ownership, and engineering contribution.',
  },
] as const;

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
};

export const blogPosts: BlogPost[] = [];

export type UpcomingBlogTopic = {
  title: string;
  hint: string;
};

export const upcomingBlogTopics: UpcomingBlogTopic[] = [
  {
    title: 'How I improve frontend quality at scale',
    hint: 'Patterns, reviews, and testing culture',
  },
  {
    title: 'What I learned leading teams in commerce projects',
    hint: 'People, process, and delivery ownership',
  },
  {
    title: 'A practical testing strategy with Jest, Cypress, and Playwright',
    hint: 'Layered testing from unit to E2E',
  },
];

export type HobbyIconKey =
  'painting' | 'drives' | 'music' | 'coffee' | 'reading' | 'cooking' | 'travel';

export type Hobby = {
  label: string;
  icon: HobbyIconKey;
};

export const hobbies: Hobby[] = [
  { label: 'Painting', icon: 'painting' },
  { label: 'Long drives', icon: 'drives' },
  { label: 'Music', icon: 'music' },
  { label: 'Trying out coffees', icon: 'coffee' },
  { label: 'Reading books', icon: 'reading' },
  { label: 'Cooking', icon: 'cooking' },
  { label: 'Travel', icon: 'travel' },
];

/**
 * What the mini avatar (`MiniMe`) says. Tapping her shows the next line: a page line first,
 * then the tips. While idle she does one of her hobbies (those listed in `hobbies` that she
 * has an animation for) and says the matching line when tapped mid-hobby. Her outfits and
 * what she says when changing live in `components/miniMeWardrobe.ts`.
 */
export const miniMe = {
  greeting: `Hi, I’m ${profile.name.split(' ')[0]}!`,
  /** The ⌘K action that changes her outfit. */
  changeOutfit: {
    title: `Change Mini ${profile.name.split(' ')[0]}’s outfit`,
    description: 'She twirls into the next look',
  },
  /** The other ⌘K actions and the terminal's `mini` command. */
  name: `Mini ${profile.name.split(' ')[0]}`,
  /** Her accessible name, with the keys she answers to once focused. */
  keyboardLabel: `Mini ${profile.name.split(' ')[0]}. Enter says hi, T does a trick, arrow keys walk and hop, plus and minus resize her.`,
  trick: { title: `Ask Mini ${profile.name.split(' ')[0]} for a trick`, description: 'Shortcut T' },
  resize: {
    title: `Resize Mini ${profile.name.split(' ')[0]}`,
    description: 'Small, medium, or large',
  },
  hide: {
    title: `Hide Mini ${profile.name.split(' ')[0]}`,
    description: 'She’ll wave goodbye',
    bye: 'Bye for now!',
    toast: `Mini ${profile.name.split(' ')[0]} is taking a break. Bring her back from search.`,
  },
  show: {
    title: `Bring back Mini ${profile.name.split(' ')[0]}`,
    description: 'She’s on a break',
    hello: 'I’m back!',
  },
  /** What she says about her new size. */
  sizes: { small: 'Fun size!', medium: 'Just right.', large: 'Now you can see me!' },
  /** Said with the first greeting, by the visitor's time of day. */
  timeOfDay: {
    morning: 'Good morning!',
    afternoon: 'Good afternoon!',
    evening: 'Good evening!',
    night: 'Up late? Me too.',
  },
  /** Hovering a link to these: she says what's behind it. */
  links: [
    { match: profile.links.email, line: 'My inbox is open.' },
    { match: profile.links.linkedin, line: 'Let’s connect!' },
    { match: profile.links.github, line: 'My side projects live here.' },
    { match: profile.links.twitter, line: 'I post here now and then.' },
    { match: profile.links.instagram, line: 'Life away from the keyboard.' },
    { match: profile.resumePdfPath, line: 'All of me on one page.' },
    { match: '/resume', line: 'All of me on one page.' },
  ],
  /** Landing somewhere new: a card, a button, a chip. */
  landed: ['Nice view from here.', 'Comfy.', 'This’ll do.'],
  /** What she says when you arrive on each page. */
  pages: {
    '/': 'Home sweet home. Have a look around!',
    '/work': 'Hey, this is my work experience!',
    '/impact': 'Here’s the impact I’ve made.',
    '/hobbies': 'My hobbies! My favourite page, honestly.',
    '/resume': 'My resume. Grab a copy!',
    '/blog': 'My notes and write-ups.',
  } as Record<string, string>,
  tips: [
    'Drag me onto anything: cards, buttons, headings.',
    'Press and hold me for a trick.',
    'Tap me three times for a new outfit.',
    'Press ` to open my terminal.',
    'Swipe past me fast. I dare you.',
    'Throw me up to the top bar. I’ll hang on.',
  ],
  /** Hanging from the header's bottom line. */
  hang: {
    grab: ['Got it!', 'Hanging around.', 'Wheee!'],
    tired: 'My arms are tired.',
    /** Said while she's dragged close enough to the header to grab it. */
    hint: 'Let go here, I’ll hang from the header!',
  },
  /** Moves she does when left alone, besides her hobbies. */
  moves: {
    dance: 'Nobody’s watching, right?',
    stretch: 'Big stretch.',
    yoga: 'Tree pose. Very zen.',
    squats: 'Leg day!',
    jacks: 'Gotta keep moving!',
  },
  /** Reactions to what the visitor does on the site. */
  reactions: {
    dark: 'Who turned off the lights?',
    light: 'Too bright!',
    back: 'Oh, you’re back!',
  },
  /** When a fast swipe of the cursor knocks her over. */
  pushed: ['Hey!', 'Whoa!', 'Rude.', 'I was standing here!'],
  activities: {
    coffee: 'Coffee break.',
    music: 'Good song, this one.',
    painting: 'Just a little painting.',
    reading: 'One more chapter.',
    cooking: 'Something’s cooking.',
    travel: 'Say cheese!',
    drives: 'Road trip!',
  } satisfies Partial<Record<HobbyIconKey, string>>,
} as const;

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company: string;
  /** Drafts are kept out of the site until replaced with a real, approved quote. */
  placeholder?: boolean;
};

// PLACEHOLDER: swap these for real quotes (with permission), then delete `placeholder: true`.
export const testimonials: Testimonial[] = [
  {
    quote:
      'Aparna is who I’d give the messy project to. She breaks it down, keeps everyone in the loop, and ships it without drama. Her code reviews made the whole team sharper.',
    name: 'Engineering Manager',
    role: 'Managed Aparna',
    company: 'Dentsu (Merkle)',
    placeholder: true,
  },
  {
    quote:
      'When something broke in checkout, Aparna was usually the one who found the root cause, fixed it, and added the test so it stayed fixed. She takes real ownership of her work.',
    name: 'Senior Engineer',
    role: 'Worked on the same team',
    company: 'Dentsu (Merkle)',
    placeholder: true,
  },
  {
    quote:
      'She asks the right questions early, which saves weeks later. Calm under deadlines, and great at explaining technical trade-offs to people who aren’t engineers.',
    name: 'Product Manager',
    role: 'Cross-team partner',
    company: 'PayPal',
    placeholder: true,
  },
];

/** Only real, approved quotes reach the site. */
export const publishedTestimonials = testimonials.filter((item) => !item.placeholder);

export type Book = {
  title: string;
  author: string;
  category: string;
  status: 'reading' | 'finished' | 'want-to-read';
  note?: string;
};

export const readingList: Book[] = [
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Engineering',
    status: 'finished',
    note: 'Shaped how I think about naming, functions, and code clarity.',
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Self-improvement',
    status: 'finished',
    note: 'Small systems beat big goals. True for code, and for life.',
  },
  {
    title: 'System Design Interview',
    author: 'Alex Xu',
    category: 'Engineering',
    status: 'finished',
    note: 'Practical patterns for thinking about scale and trade-offs.',
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'David Thomas & Andrew Hunt',
    category: 'Engineering',
    status: 'reading',
    note: 'Timeless advice on craftsmanship and professional growth.',
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    category: 'Engineering',
    status: 'want-to-read',
  },
];

/**
 * Primary navigation: header, mobile dock, footer, and search all read from here.
 * The blog is hidden from navigation until it has posts (the page and its data remain).
 */
export const siteNav = [
  {
    href: '/',
    label: 'Home',
    description: 'Start here',
    keywords: ['home', 'landing', 'index'],
    shortcut: 'H',
  },
  {
    href: '/work',
    label: 'Work',
    description: 'Roles, companies, and what I did there',
    keywords: ['work', 'experience', 'career', 'jobs'],
    shortcut: 'W',
  },
  {
    href: '/impact',
    label: 'Impact',
    description: 'Results, case studies, how I work, and expertise',
    keywords: ['impact', 'case studies', 'results', 'expertise', 'stack', 'skills', 'awards'],
    shortcut: 'I',
  },
  {
    href: '/hobbies',
    label: 'Hobbies',
    description: 'Life beyond work, and what I’m reading',
    keywords: ['hobbies', 'interests', 'personal', 'painting', 'music', 'coffee', 'books'],
    shortcut: 'Y',
  },
  {
    href: '/resume',
    label: 'Resume',
    description: 'View or download my resume',
    keywords: ['resume', 'cv', 'pdf', 'download'],
    shortcut: 'R',
  },
] as const;

export type SiteNavHref = (typeof siteNav)[number]['href'];

export type NavLink = { href: SiteNavHref; label: string };

/** Just what the header and dock render; search keywords stay out of the page payload. */
export const primaryNav: readonly NavLink[] = siteNav.map(({ href, label }) => ({ href, label }));
