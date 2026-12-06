import { ChevronRightIcon } from '@/components/icons';

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-2 text-body text-[var(--muted-fg)]">
      {items.map((item) => (
        <li key={item} className="relative pl-4">
          <span
            className="absolute top-[0.65rem] left-0 h-1 w-1 rounded-full bg-[var(--subtle)]"
            aria-hidden
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

/**
 * Muted bullet list for highlights inside rows and panels. With `visible`, a long list shows
 * its first few items and tucks the rest behind a native "Show N more" toggle (no script;
 * print shows everything). A list only one item over the limit is shown whole.
 */
export function BulletList({ items, visible }: { items: readonly string[]; visible?: number }) {
  if (!visible || items.length <= visible + 1) return <Bullets items={items} />;

  const rest = items.slice(visible);
  return (
    <div>
      <Bullets items={items.slice(0, visible)} />
      {/* The toggle's text lines up with the bullet text, so its hover fill sits in the bullet
          indent and isn't clipped by the panel. Once open, it moves below the revealed items. */}
      <details className="group/more flex flex-col">
        <summary className="touch-target order-last mt-2 ml-2 inline-flex list-none items-center gap-1 self-start rounded-lg px-2 py-1 text-small font-medium text-[var(--muted-fg)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)] print:hidden [&::-webkit-details-marker]:hidden">
          <span className="group-open/more:hidden">Show {rest.length} more</span>
          <span className="hidden group-open/more:inline">Show fewer</span>
          <ChevronRightIcon className="h-3.5 w-3.5 rotate-90 transition-transform duration-200 group-open/more:-rotate-90 motion-reduce:transition-none" />
        </summary>
        <div className="mt-2">
          <Bullets items={rest} />
        </div>
      </details>
    </div>
  );
}
