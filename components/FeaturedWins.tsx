import { RuledCell, RuledGrid } from '@/components/RuledGrid';
import { SectionHeading } from '@/components/SectionHeading';
import { SectionIntro } from '@/components/SectionIntro';
import type { FeaturedWin } from '@/lib/portfolio-data';

/** Home page teaser: just the numbers and what they measure; the stories are on /impact. */
export function ResultsPreview({ wins }: { wins: readonly FeaturedWin[] }) {
  return (
    <section aria-labelledby="results-preview">
      <SectionHeading
        id="results-preview"
        title="Results"
        action={{ href: '/impact#results', subject: 'results', label: 'See how' }}
      />
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 border-y border-[var(--border)] py-5 sm:grid-cols-4">
        {wins.map((win) => (
          // Reversed so the number reads first on screen while the markup stays term, then value.
          <div key={win.title} className="flex flex-col-reverse justify-end gap-1.5">
            <dt className="text-small text-[var(--muted-fg)]">{win.title}</dt>
            <dd className="text-metric text-[var(--foreground)] tabular-nums">{win.metric}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Headline outcomes: number first, then what it means. */
export function ResultsGrid({ wins }: { wins: readonly FeaturedWin[] }) {
  return (
    <section id="results" aria-labelledby="results-title">
      <SectionIntro
        id="results-title"
        title="Results"
        description="Outcomes from team projects I led or contributed to."
      />
      <div className="mt-6">
        <RuledGrid>
          {wins.map((win) => (
            <RuledCell key={win.title}>
              <p className="text-metric text-[var(--foreground)] tabular-nums">{win.metric}</p>
              <h3 className="mt-2 text-subheading text-[var(--foreground)]">{win.title}</h3>
              <p className="mt-1 text-body text-[var(--muted-fg)]">{win.summary}</p>
            </RuledCell>
          ))}
        </RuledGrid>
      </div>
    </section>
  );
}
