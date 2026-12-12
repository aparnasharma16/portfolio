import { SectionIntro } from '@/components/SectionIntro';
import { TestimonialList } from '@/components/Testimonials';
import type { Testimonial } from '@/lib/portfolio-data';

type Award = {
  title: string;
  org: string;
  date: string;
  note: string;
};

/** Other people vouching: certifications and awards, then words from colleagues (if any). */
export function Recognition({
  awards,
  testimonials,
}: {
  awards: readonly Award[];
  testimonials: readonly Testimonial[];
}) {
  return (
    <section id="recognition" aria-labelledby="recognition-title">
      <SectionIntro id="recognition-title" title="Recognition" />

      {/* A sub-label only earns its place when testimonials follow as a second group. */}
      {testimonials.length > 0 ? (
        <h3 className="mt-6 text-small font-semibold text-[var(--foreground)]">
          Certifications and awards
        </h3>
      ) : null}
      <ul className="mt-6 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {awards.map((award) => (
          <li
            key={`${award.title}-${award.date}`}
            className="grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:gap-6"
          >
            <div>
              <p className="text-subheading text-[var(--foreground)]">{award.title}</p>
              <p className="text-small font-medium text-[var(--muted-fg)]">{award.org}</p>
              <p className="mt-1 text-body text-[var(--muted-fg)]">{award.note}</p>
            </div>
            <p className="text-small text-[var(--muted-fg)] tabular-nums sm:pt-0.5 sm:text-right">
              {award.date}
            </p>
          </li>
        ))}
      </ul>

      {testimonials.length > 0 ? (
        <>
          <h3 id="testimonials" className="mt-10 text-small font-semibold text-[var(--foreground)]">
            Kind words
          </h3>
          <div className="mt-4">
            <TestimonialList items={testimonials} />
          </div>
        </>
      ) : null}
    </section>
  );
}
