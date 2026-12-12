import { CompanyLogo } from '@/components/CompanyLogo';
import { Disclosure, DisclosureGroup, ExpandAllButton } from '@/components/Disclosure';
import { ChevronRightIcon } from '@/components/icons';
import { IntentLink } from '@/components/IntentLink';
import { SectionHeading } from '@/components/SectionHeading';
import { SectionIntro } from '@/components/SectionIntro';
import { TechChipList } from '@/components/TechChip';
import { studyAnchor } from '@/lib/anchors';
import type { CaseStudy } from '@/lib/portfolio-data';

/** The story once opened; the outcome is shown in the summary (clamped until opened). */
const storySteps = [
  { key: 'context', label: 'Context' },
  { key: 'problem', label: 'Problem' },
  { key: 'ownership', label: 'What I did' },
] as const satisfies readonly { key: keyof CaseStudy; label: string }[];

/** Company-safe case studies: title and outcome up front, the full story on demand. */
export function CaseStudiesList({ studies }: { studies: readonly CaseStudy[] }) {
  const keys = studies.map(studyAnchor);

  return (
    // Keys are the anchors, so an `/impact#<study>` link opens that case study.
    <DisclosureGroup keys={keys} openFromHash>
      <section id="case-studies" aria-labelledby="case-studies-title">
        <div className="flex items-end justify-between gap-4">
          <SectionIntro
            id="case-studies-title"
            title="Case studies"
            description="Real team projects, described without confidential details. Open one for the full story."
          />
          <ExpandAllButton />
        </div>

        <ol className="mt-6 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {studies.map((study) => {
            const key = studyAnchor(study);
            return (
              <li key={key} id={key}>
                <Disclosure itemKey={key} heading summary={<StudySummary study={study} />}>
                  <dl className="space-y-4 border-t border-[var(--border)] pt-4 sm:pl-11">
                    {storySteps.map((step) => (
                      <div key={step.key}>
                        <dt className="text-small font-semibold text-[var(--foreground)]">
                          {step.label}
                        </dt>
                        <dd className="mt-1 text-body text-[var(--muted-fg)]">{study[step.key]}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="sm:pl-11">
                    <TechChipList items={study.tech} size="sm" className="mt-5" />
                    {study.artifacts ? <Artifacts groups={study.artifacts} /> : null}
                  </div>
                </Disclosure>
              </li>
            );
          })}
        </ol>
      </section>
    </DisclosureGroup>
  );
}

function StudySummary({ study }: { study: CaseStudy }) {
  return (
    <span className="flex items-start gap-3">
      <CompanyLogo src={study.logo} name={study.company} size="sm" />
      <StudyText study={study} clamp />
    </span>
  );
}

/**
 * Title and period on one line (the period never wraps), the company under it, then the
 * outcome. Shared by the Impact list and the Home preview so both rows read the same.
 */
function StudyText({ study, clamp = false }: { study: CaseStudy; clamp?: boolean }) {
  return (
    <span className="min-w-0 flex-1">
      {/* The period sits on the title line from `sm` up; on phones it moves down beside the
          company, so a long title gets the full width. Only one copy is ever displayed. */}
      <span className="flex items-baseline justify-between gap-4">
        <span className="text-subheading text-pretty text-[var(--foreground)] underline-offset-4 group-hover/study:underline">
          {study.title}
        </span>
        <span className="hidden shrink-0 text-small whitespace-nowrap text-[var(--muted-fg)] tabular-nums sm:inline">
          {study.period}
        </span>
      </span>
      <span className="flex items-baseline justify-between gap-4 text-small text-[var(--muted-fg)]">
        <span className="font-medium">{study.company}</span>
        <span className="shrink-0 whitespace-nowrap tabular-nums sm:hidden">{study.period}</span>
      </span>
      <span
        className={`mt-2 text-body text-pretty text-[var(--muted-fg)] ${
          // Clamped until the row opens (its trigger's `aria-expanded`). `line-clamp` sets its
          // own display, so `block` is only for the unclamped row.
          clamp
            ? 'line-clamp-2 group-aria-expanded/disclosure:line-clamp-none print:line-clamp-none'
            : 'block'
        }`}
      >
        {study.outcome}
      </span>
    </span>
  );
}

/** Long lists (e.g. a component library) stay folded until asked for, grouped. No JS needed. */
function Artifacts({ groups }: { groups: NonNullable<CaseStudy['artifacts']> }) {
  const count = groups.reduce((total, group) => total + group.items.length, 0);
  return (
    <details className="group mt-5">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--chip-bg)] px-3 py-1.5 text-small font-medium text-[var(--foreground)] elevation-button transition-colors hover:bg-[var(--secondary)] [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Show the {count} components</span>
        <span className="hidden group-open:inline">Hide components</span>
      </summary>
      <dl className="mt-4 space-y-3">
        {groups.map((group) => (
          <div key={group.label}>
            <dt className="text-small font-medium text-[var(--foreground)]">{group.label}</dt>
            <dd>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-md bg-[var(--secondary)] px-2 py-0.5 text-caption text-[var(--muted-fg)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

/** Home page teaser: a few case studies as quiet rows, each opening its full story on /impact. */
export function CaseStudiesPreview({
  studies,
  total,
}: {
  studies: readonly CaseStudy[];
  total: number;
}) {
  return (
    <section aria-labelledby="work-preview">
      <SectionHeading
        id="work-preview"
        title="Selected work"
        action={{ href: '/impact#case-studies', subject: 'case studies', count: total }}
      />
      <ul className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {studies.map((study) => (
          <li key={studyAnchor(study)}>
            <IntentLink
              href={`/impact#${studyAnchor(study)}`}
              className="group/study -mx-3 flex items-start gap-3 rounded-lg px-3 py-4 transition-colors hover:bg-[var(--secondary)]"
            >
              <CompanyLogo src={study.logo} name={study.company} size="sm" />
              <StudyText study={study} />
              {/* Same end-of-row chevron as the experience rows: this opens more. */}
              <span className="flex h-6 items-center" aria-hidden>
                <ChevronRightIcon className="h-4 w-4 text-[var(--subtle)] transition-[color,translate] group-hover/study:translate-x-0.5 group-hover/study:text-[var(--foreground)] motion-reduce:transition-none" />
              </span>
            </IntentLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
