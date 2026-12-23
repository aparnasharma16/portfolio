# Agent and contributor guide

Read this whole file before changing anything. It applies to people and AI agents alike.

## Confidentiality (required reading for every contributor and AI agent)

This portfolio is a public website. Any content about current or past employers, or their
clients, must follow the confidentiality policy below. Read it before editing portfolio content,
including `lib/portfolio-data.ts`, the resume PDF and its preview picture, blog posts, testimonials, page metadata, and
anything else rendered publicly.

### Employer confidentiality policy

This is the standard most employers and agencies expect. If an employer has its own written
policy or contract terms, those win wherever they are stricter.

Do not publicly share or upload confidential or non-public employer or client information on
LinkedIn, resumes, portfolios, personal websites, GitHub, presentations, or any other public
platform.

This includes, but is not limited to:

- Client names or client relationships that have not been approved for public disclosure
- Internal product names, codenames, or projects that have not been publicly announced
- Client-specific projects, initiatives, requirements, deliverables, or business information
- Project documents, reports, presentations, screenshots, designs, or other work artifacts
- Technical architecture, data sources, workflows, configurations, or implementation details
- Non-public business numbers: revenue, traffic, transaction volumes, user counts, error rates
- Confidential or proprietary information received from clients or other third parties

You may describe your role, skills, and experience at a high level, provided this does not
disclose confidential or non-public information.

If unsure whether something can be shared, check with the employer (manager or HR) before
publishing.

### Checklist for editing portfolio content

- **No client or internal product names.** A public employer name is fine (it is on LinkedIn);
  the internal tool or client you worked on there usually is not.
- **No domain-specific module or feature names.** Describe features generically, for example
  "multi-step approval workflow", "product listing page", or "internal operations dashboard".
  Standard industry terms that reveal nothing about the business (RBAC, caching, version history,
  rollback, mini cart, checkout) are fine.
- **No architecture, endpoint, database table, configuration, infrastructure, or token-mechanics
  details.**
- **No screenshots, designs, documents, or other artifacts** from work.
- **Numbers: relative, not absolute.** "Cut response time by about 40%" is fine;
  "50K transactions/day" is not, unless the company has published it.
- **Describe skills, responsibilities, and impact at a high level.**
- **Team work is team work.** Never claim "sole developer", "single developer", or "owned end to
  end" for a team project. Use "led", "built", "contributed to", or "delivered" for the specific
  part you did.
- **Testimonials must be real and approved.** If a quote names a client or internal product,
  replace it with a generic phrase ("the platform", "the client project") before it goes in the
  repo. Placeholder quotes must be marked `PLACEHOLDER` in the data and replaced before launch.
- **When in doubt, leave it out**, and ask the site owner to check with their employer.

## Code conventions

- **Content lives in `lib/portfolio-data.ts`.** Pages and components never hardcode profile facts,
  company names, stack items, or nav links. Derive values from the data (for example
  `currentRole`, `stack`, `siteNav`) instead of repeating them.
- **Reuse shared building blocks before writing new ones:**
  - Icons: `components/icons.tsx` (no one-off inline SVG components in pages).
  - Section headings with a "View all" link: `SectionHeading` + `ViewAllLink`.
  - Tech and skill pills: `TechChip` / `TechChipList`. Add missing brand glyphs there.
  - Expandable rows: `Disclosure` inside a `DisclosureGroup` (with `ExpandAllButton`); custom rows
    compose `DisclosureTrigger` + `DisclosurePanel`. Bullets: `BulletList`.
  - Page chrome (header, footer, dock, toast): `SiteShell`. Theme state: `lib/theme.ts` (`useIsDark`,
    `toggleTheme`); style per theme with the `dark:` variant, never a JS-applied class.
  - Dialogs: copy `SearchPalette` (native `<dialog>`, `addLightDismissFallback` from
    `lib/dialog.ts`), and load it on demand with `lazyDialog`, so a failed download shows a toast
    instead of breaking the page. The terminal (`Terminal`) opens from the header `TerminalButton`, `openTerminal()`, or the `` ` `` key
    and builds every command from `lib/portfolio-data.ts`; add new content there, not in it.
  - Confirmations: `showToast()` from `components/Toast.tsx` (one shared region; never render a second one).
  - Hover labels on icon-only controls: `IconTooltip` (optional `hint`, `side`, `align`); never the
    native `title` attribute. Overlays: native `<dialog>` / `popover`.
  - Social links: `SocialLinks`. Logos: `CompanyLogo` (has a monogram fallback).
  - Status dot and badge: `StatusDot` / `StatusBadge`.
  - Internal links: `IntentLink` (prefetches on hover, focus, or touch, not on scroll into
    view). Use it instead of importing `next/link` directly.
  - The box a page ends on: `ClosingCard` (`ContactCard` for contact details).
  - Buttons: `ButtonLink`. Page intros: `PageHeader`. Section titles: `SectionIntro` (full
    sections) or `SectionHeading` (previews with a "View all").
  - Motion: `components/SubtleMotion.tsx`. Every animation must respect reduced motion.
- **Colors come from CSS variables** in `app/globals.css` (`--foreground`, `--muted-fg`,
  `--border`, `--status`, …). Do not hardcode hex colors in components; add a token instead.
- **Accessibility:** decorative visuals get `aria-hidden`; icon-only links need `aria-label`;
  interactive disclosure uses `aria-expanded` and `aria-controls`.
- **Keep `'use client'` at the leaves.** Lists, rows, and cards stay server components; pass
  server-rendered content into small client parts as children, and style open/active states
  from attributes (`aria-expanded`, `has-[…]`) rather than client state. Prefer `getImageProps`
  - `<img>` over `next/image`'s `<Image>`, and plain elements over `next/script` and `next/dynamic`.
- **Delete dead code** when replacing a component. No unused exports or files.
- Before finishing: `npm run format`, `npm run lint`, `npx tsc --noEmit`, and `npm run build`
  must all pass.

## Design rules

- **No gradients and no glassmorphism** (no `backdrop-blur`, no translucent surfaces). Surfaces
  are solid; elevation comes from a hairline border, or a small shadow only for floating UI
  (dock, toast, search dialog), using the `elevation-*` utilities in `app/globals.css` rather
  than Tailwind's `shadow-*` / `ring-*`. Buttons and button-like controls (header controls,
  pills you press, "View all", "Expand all") are the one exception: they take the tactile
  `elevation-button` (outline) or `elevation-button-solid` (primary) utility, which presses in
  while held. Plain text links, rows, and static chips stay flat.
- **Cursor:** everything clickable shows the pointer. `globals.css` sets it for buttons,
  `summary`, and button roles; never override it back to the default arrow.
- **One bold element per page.** On home it is the headline. Everything else stays quiet: rows,
  hairlines, and plain text before boxes. Use a box only for something you act on.
- **Radius scale:** controls `rounded-lg`, containers `rounded-xl`, pills `rounded-full`.
- **Color:** neutral tokens plus one accent, `--accent-ink`, used for focus rings and link
  states only. Green `--status` means "current / available" and nothing else.
- **Type:** Hanken Grotesk only (the terminal extra is the one monospace surface). Sentence case everywhere; no all-caps labels, no eyebrow text
  above headings, no `→` glued onto link text, no "A · B · C" meta strings. Numbers that compare
  (dates, metrics) use `tabular-nums`.
- **Motion answers the user** (expand, toast, dock tab, the page cross-fade on navigation). The only automatic motion is the home
  hero fading in on load. Never animate every section on scroll. Respect reduced motion.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
