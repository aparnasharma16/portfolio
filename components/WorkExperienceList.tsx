import { BulletList } from '@/components/BulletList';
import { CompanyLogo } from '@/components/CompanyLogo';
import { Disclosure, DisclosureGroup, ExpandAllButton } from '@/components/Disclosure';
import { StatusBadge } from '@/components/StatusDot';
import { TechChipList } from '@/components/TechChip';
import { educationAnchor, roleAnchor } from '@/lib/anchors';
import type { education as educationData, GroupedExperience } from '@/lib/portfolio-data';
import type { ReactNode } from 'react';

/** Width of the rail column; matches the `md` company logo so dots centre under it. */
const RAIL = 'grid grid-cols-[2.75rem_1fr] gap-x-4';

/**
 * Career path, no cards. Each company is a node on a thin rail (its logo); each role
 * is a dot on that rail with its own dates, so promotions read as a line going up.
 * Dates live only on roles, never repeated on the company. Role details open inline.
 */
export function WorkExperienceList({
  groups,
  education,
  summary,
}: {
  groups: readonly GroupedExperience[];
  /** Where the path starts: the last node on the timeline. */
  education: typeof educationData;
  /** Shown on the left of the toolbar row, sharing it with Expand all (e.g. the stats). */
  summary?: ReactNode;
}) {
  const allKeys = groups.flatMap((group) => group.roles.map(roleAnchor));

  return (
    // Keys are the anchors, so a `/work#<role>` link opens that role.
    <DisclosureGroup keys={allKeys} initiallyOpen={allKeys.slice(0, 1)} openFromHash>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3 border-b border-[var(--border)] pb-4">
          {summary}
          <div className="ml-auto">
            <ExpandAllButton />
          </div>
        </div>

        <ol className="mt-8 space-y-10">
          {groups.map((group) => (
            <li key={`${group.company}-${group.period}`}>
              <div className={RAIL}>
                {/* The rail picks up under the logo, however many lines the text beside it takes. */}
                <div className="flex flex-col items-center" aria-hidden>
                  <CompanyLogo src={group.logo} name={group.company} size="md" />
                  <span className="mt-1.5 -mb-1 w-px flex-1 bg-[var(--border-strong)]" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-subheading text-[var(--foreground)]">{group.company}</h2>
                    {group.current ? <StatusBadge>Current</StatusBadge> : null}
                  </div>
                  <p className="text-small text-[var(--muted-fg)] sm:flex sm:justify-between sm:gap-4">
                    <span className="block">
                      {group.location}, {group.workType.toLowerCase()}
                    </span>
                    {/* Total time here; each role below carries its own dates. The padding lines it
                        up with those dates, which stop short of the row's chevron. */}
                    <span className="block tabular-nums sm:pr-7">
                      {[group.duration, group.roles.length > 1 ? `${group.roles.length} roles` : '']
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  </p>
                </div>
              </div>

              <ol className="mt-1">
                {group.roles.map((role, index) => {
                  const key = roleAnchor(role);
                  const isLast = index === group.roles.length - 1;
                  return (
                    <li key={key} id={key} className={`${RAIL} group/role`}>
                      <RailNode continues={!isLast} />
                      <div className="min-w-0">
                        <Disclosure
                          itemKey={key}
                          variant="plain"
                          heading
                          summary={
                            <span className="sm:flex sm:items-baseline sm:justify-between sm:gap-4">
                              <span className="block text-body font-medium text-[var(--foreground)]">
                                {role.role}
                              </span>
                              <span className="block text-small text-[var(--muted-fg)] tabular-nums">
                                {role.periodShort}
                              </span>
                            </span>
                          }
                        >
                          <BulletList items={role.highlights} visible={4} />
                          <TechChipList items={role.tech} size="sm" className="mt-4" />
                        </Disclosure>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}

          <li id={educationAnchor} className={RAIL}>
            <CompanyLogo src={education.logo} name={education.school} size="md" />
            <div className="min-w-0">
              <h2 className="text-subheading text-[var(--foreground)]">{education.school}</h2>
              <p className="text-small text-[var(--muted-fg)] sm:flex sm:justify-between sm:gap-4">
                <span className="block">{education.degree}</span>
                <span className="block tabular-nums sm:pr-7">{education.years}</span>
              </p>
            </div>
          </li>
        </ol>
      </div>
    </DisclosureGroup>
  );
}

/**
 * One role's piece of the rail: a line in from above (from the logo or previous role),
 * the dot, and a line on down only if another role follows. The dot fills while the
 * role is open, read from its row's trigger (`aria-expanded`), so it needs no script.
 */
function RailNode({ continues }: { continues: boolean }) {
  return (
    <span className="relative flex justify-center" aria-hidden>
      <span className="absolute top-0 h-[1.1rem] w-px bg-[var(--border-strong)]" />
      {continues ? (
        <span className="absolute top-[1.1rem] bottom-0 w-px bg-[var(--border-strong)]" />
      ) : null}
      <span className="relative mt-[0.95rem] h-2.5 w-2.5 rounded-full border-2 border-[var(--border-strong)] bg-[var(--background)] transition-colors group-hover/role:border-[var(--muted-fg)] group-has-[[aria-expanded=true]]/role:border-[var(--foreground)] group-has-[[aria-expanded=true]]/role:bg-[var(--foreground)]" />
    </span>
  );
}
