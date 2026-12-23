import { CompanyLogo } from '@/components/CompanyLogo';
import { ChevronRightIcon } from '@/components/icons';
import {
  ChevronIndicator,
  DisclosureGroup,
  DisclosurePanel,
  DisclosureTrigger,
} from '@/components/Disclosure';
import { SectionHeading } from '@/components/SectionHeading';
import { StatusBadge } from '@/components/StatusDot';
import { TechChipList } from '@/components/TechChip';
import { roleAnchor } from '@/lib/anchors';
import type { GroupedExperience } from '@/lib/portfolio-data';
import { IntentLink } from '@/components/IntentLink';

type Education = {
  readonly degree: string;
  readonly school: string;
  readonly logo: string;
  readonly years: string;
};

/** Highlights shown per role; the rest are a link away on /work. */
const PREVIEW_POINTS = 2;

type Props = {
  /** Roles already grouped by company (`groupExperience`), done on the server. */
  groups: GroupedExperience[];
  education?: Education;
};

export function HomeExperiencePreview({ groups: grouped, education }: Props) {
  const keys = grouped.map((group) => roleAnchor(group.roles[0]));

  return (
    // One row open at a time; the latest role starts open.
    <DisclosureGroup keys={keys} initiallyOpen={keys.slice(0, 1)} exclusive>
      <section aria-labelledby="home-experience">
        <SectionHeading
          id="home-experience"
          title="Experience"
          action={{ href: '/work', subject: 'experience', label: 'View full timeline' }}
        />

        <ol className="relative mt-5">
          {/* timeline rail */}
          <li className="absolute top-4 bottom-4 left-4 w-px bg-[var(--border)]" aria-hidden />
          {grouped.map((group, i) => {
            const key = keys[i];
            const latest = group.roles[0];
            // Promotions share one row; say so, since the dates span every role.
            const earlier = group.roles.length - 1;
            const hasMore = latest.highlights.length > PREVIEW_POINTS;
            return (
              <li key={`${group.company}-${group.period}`} className="relative">
                <DisclosureTrigger
                  itemKey={key}
                  className="flex w-full items-start gap-4 rounded-xl py-3 text-left"
                >
                  <span className="relative z-[1] rounded-lg bg-[var(--background)]">
                    <CompanyLogo src={group.logo} name={group.company} size="sm" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-subheading text-[var(--foreground)] underline-offset-4 group-hover/disclosure:underline">
                        {group.company}
                      </span>
                      {group.current ? <StatusBadge>Current</StatusBadge> : null}
                    </span>
                    <span className="mt-0.5 block text-small text-[var(--muted-fg)]">
                      {latest.role}
                      {earlier > 0
                        ? `, after ${earlier} earlier role${earlier > 1 ? 's' : ''}`
                        : null}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 pt-0.5">
                    <span className="hidden text-small text-[var(--muted-fg)] tabular-nums sm:inline">
                      {group.periodShort}
                    </span>
                    <ChevronIndicator />
                  </span>
                </DisclosureTrigger>

                <DisclosurePanel itemKey={key}>
                  <div className="pb-4 pl-12">
                    <p className="text-small text-[var(--muted-fg)] tabular-nums sm:hidden">
                      {group.periodShort}, {group.location}
                    </p>
                    <ul className="mt-1 space-y-1.5 text-body text-[var(--muted-fg)]">
                      {latest.highlights.slice(0, PREVIEW_POINTS).map((h) => (
                        <li key={h} className="relative pl-3.5">
                          <span
                            className="absolute top-[0.65rem] left-0 h-1 w-1 rounded-full bg-[var(--subtle)]"
                            aria-hidden
                          />
                          {h}
                        </li>
                      ))}
                    </ul>
                    {hasMore ? (
                      <IntentLink
                        href={`/work#${roleAnchor(latest)}`}
                        className="group touch-target mt-1.5 -ml-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-small font-medium text-[var(--muted-fg)] tabular-nums transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)] print:hidden"
                      >
                        See all {latest.highlights.length} points
                        <span className="sr-only"> for {group.company}</span>
                        <ChevronRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                      </IntentLink>
                    ) : null}
                    <TechChipList items={latest.tech.slice(0, 6)} size="sm" className="mt-3" />
                  </div>
                </DisclosurePanel>
              </li>
            );
          })}

          {education ? (
            <li className="relative flex items-start gap-4 py-3">
              <span className="relative z-[1] rounded-lg bg-[var(--background)]">
                <CompanyLogo src={education.logo} name={education.school} size="sm" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-subheading text-[var(--foreground)]">
                  {education.school}
                </span>
                <span className="mt-0.5 block text-small text-[var(--muted-fg)]">
                  {education.degree}
                  <span className="sm:hidden">
                    , <span className="whitespace-nowrap tabular-nums">{education.years}</span>
                  </span>
                </span>
              </span>
              <span className="hidden shrink-0 pt-0.5 pr-6 text-small text-[var(--muted-fg)] tabular-nums sm:inline">
                {education.years}
              </span>
            </li>
          ) : null}
        </ol>
      </section>
    </DisclosureGroup>
  );
}
