import { DisclosurePanel, DisclosureTrigger } from '@/components/DisclosureGroup';
import { ChevronRightIcon } from '@/components/icons';
import type { ReactNode } from 'react';

export {
  DisclosureGroup,
  DisclosurePanel,
  DisclosureTrigger,
  ExpandAllButton,
} from '@/components/DisclosureGroup';

type DisclosureProps = {
  /** The row's key in its `DisclosureGroup`. */
  itemKey: string;
  /** Always-visible row content (title, dates, one-line summary). */
  summary: ReactNode;
  children: ReactNode;
  /** `row`: a row in a hairline-divided list. `plain`: a tighter row, for nested lists. */
  variant?: keyof typeof variants;
  /** Wrap the trigger in an `<h3>` so each row shows up in the page's heading outline. */
  heading?: boolean;
};

const variants = {
  row: {
    button: '-mx-3 w-[calc(100%+1.5rem)] rounded-lg px-3 py-4 hover:bg-[var(--secondary)]',
    panel: 'pb-6',
  },
  plain: {
    button: '-mx-3 w-[calc(100%+1.5rem)] rounded-lg px-3 py-2.5 hover:bg-[var(--secondary)]',
    panel: 'pt-1 pb-5',
  },
} as const;

/**
 * Accessible expandable row (work roles, case studies). Rendered on the server; only the
 * trigger and panel are client code, and they read their state from the enclosing
 * `DisclosureGroup`, which also powers `ExpandAllButton`.
 */
export function Disclosure({
  itemKey,
  summary,
  children,
  variant = 'row',
  heading = false,
}: DisclosureProps) {
  const trigger = (
    <DisclosureTrigger
      itemKey={itemKey}
      className={`flex items-start gap-3 text-left transition-colors ${variants[variant].button}`}
    >
      <span className="min-w-0 flex-1">{summary}</span>
      {/* One title line tall, so the chevron stays on the title however long the row grows. */}
      <span className="flex h-6 items-center">
        <ChevronIndicator />
      </span>
    </DisclosureTrigger>
  );
  return (
    <>
      {heading ? <h3>{trigger}</h3> : trigger}

      <DisclosurePanel itemKey={itemKey}>
        <div className={variants[variant].panel}>{children}</div>
      </DisclosurePanel>
    </>
  );
}

/**
 * The chevron every disclosure row ends with; turns to point down when open. Place it
 * inside a `DisclosureTrigger`, whose `aria-expanded` drives the rotation.
 */
export function ChevronIndicator() {
  return (
    <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--subtle)] transition-[rotate,translate,color] duration-200 group-hover/disclosure:text-[var(--foreground)] group-aria-expanded/disclosure:rotate-90 motion-reduce:transition-none" />
  );
}
