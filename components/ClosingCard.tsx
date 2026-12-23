import type { ReactNode } from 'react';

type ClosingCardProps = {
  /** Heading id, for the section's `aria-labelledby`. */
  id: string;
  title: string;
  note: string;
  /** What to do next: one or two `ButtonLink`s or pills, full width on phones. */
  children: ReactNode;
};

/** The box a page ends on, so nobody reaches the footer without a next step. */
export function ClosingCard({ id, title, note, children }: ClosingCardProps) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-xl bg-[var(--secondary)] px-5 py-6 sm:px-6 print:hidden"
    >
      <h2 id={id} className="text-heading text-[var(--foreground)]">
        {title}
      </h2>
      <p className="mt-2 max-w-lg text-body text-pretty text-[var(--muted-fg)]">{note}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">{children}</div>
    </section>
  );
}
