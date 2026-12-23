'use client';

import { CollapseAllIcon, ExpandAllIcon } from '@/components/icons';
import { usePrefersReducedMotion } from '@/lib/reduced-motion';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';

/**
 * The interactive half of the disclosure building block: open state, the trigger button,
 * and the collapsible panel. Everything a row shows (titles, logos, chips, bullets) is
 * rendered on the server and passed in as children, so it never ships as client code.
 * Compose rows with `Disclosure` (components/Disclosure.tsx).
 */
type DisclosureState = {
  isOpen: (key: string) => boolean;
  toggle: (key: string) => void;
  show: (key: string) => void;
  allOpen: boolean;
  toggleAll: () => void;
  /** Stable id for a row's panel, for `aria-controls`. */
  panelId: (key: string) => string;
};

const DisclosureContext = createContext<DisclosureState | null>(null);

function useDisclosureContext() {
  const context = use(DisclosureContext);
  if (!context) throw new Error('Disclosure parts must sit inside a <DisclosureGroup>.');
  return context;
}

type DisclosureGroupProps = {
  /** Every row's key, in order. Used by "Expand all". */
  keys: readonly string[];
  initiallyOpen?: readonly string[];
  /** Accordion: opening a row closes the others. */
  exclusive?: boolean;
  /**
   * Keys are element ids on the page: open the row a URL hash points at
   * (e.g. `/work#dentsu-merkle-frontend-developer` from search), on load and on hash change.
   */
  openFromHash?: boolean;
  children: ReactNode;
};

/** Open/closed state for a list of disclosures, with "expand all" support. */
export function DisclosureGroup({
  keys,
  initiallyOpen = [],
  exclusive = false,
  openFromHash = false,
  children,
}: DisclosureGroupProps) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(initiallyOpen));
  const baseId = useId();

  const toggle = useCallback(
    (key: string) => {
      setOpen((current) => {
        if (exclusive) return new Set(current.has(key) ? [] : [key]);
        const next = new Set(current);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      });
    },
    [exclusive]
  );

  const show = useCallback(
    (key: string) => {
      setOpen((current) => {
        if (current.has(key)) return current;
        return exclusive ? new Set([key]) : new Set(current).add(key);
      });
    },
    [exclusive]
  );

  const allOpen = keys.length > 0 && keys.every((key) => open.has(key));
  const toggleAll = useCallback(() => setOpen(new Set(allOpen ? [] : keys)), [allOpen, keys]);

  useOpenFromHash(openFromHash ? keys : null, show);

  const state: DisclosureState = {
    isOpen: (key) => open.has(key),
    toggle,
    show,
    allOpen,
    toggleAll,
    panelId: (key) => `${baseId}-${key}`,
  };

  return <DisclosureContext value={state}>{children}</DisclosureContext>;
}

/**
 * The button that opens and closes one row. It is a `group/disclosure`, so anything inside
 * can style itself on `aria-expanded` (`group-aria-expanded/disclosure:`) without script.
 */
export function DisclosureTrigger({
  itemKey,
  className,
  children,
}: {
  itemKey: string;
  className: string;
  children: ReactNode;
}) {
  const { isOpen, toggle, panelId } = useDisclosureContext();
  return (
    <button
      type="button"
      onClick={() => toggle(itemKey)}
      aria-expanded={isOpen(itemKey)}
      aria-controls={panelId(itemKey)}
      className={`group/disclosure ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * The collapsible body of a disclosure. It stays in the DOM while closed, marked
 * `hidden="until-found"`, so find-in-page can still match its text and open it.
 * Height eases with a CSS grid-rows transition (skipped for reduced motion).
 */
export function DisclosurePanel({ itemKey, children }: { itemKey: string; children: ReactNode }) {
  const { isOpen, show, panelId } = useDisclosureContext();
  const open = isOpen(itemKey);
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  // True once the panel is fully collapsed (closing transition finished).
  const [collapsed, setCollapsed] = useState(!open);
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    setCollapsed(!open && reduceMotion);
  }

  // Find-in-page (Ctrl/⌘ F) matched text in the closed panel: open it.
  const reveal = useEffectEvent(() => {
    if (ref.current) openWithoutTransition(ref.current, () => show(itemKey));
  });

  useEffect(() => {
    const panel = ref.current;
    panel?.addEventListener('beforematch', reveal);
    return () => panel?.removeEventListener('beforematch', reveal);
  }, []);

  // Set by hand: React renders any `hidden` value as the boolean form, which would
  // remove the text from find-in-page. Until this runs, the closed grid row already
  // collapses the panel visually.
  const hide = collapsed && !open;
  useLayoutEffect(() => {
    if (hide) ref.current?.setAttribute('hidden', 'until-found');
    else ref.current?.removeAttribute('hidden');
  }, [hide]);

  return (
    <div
      ref={ref}
      id={panelId(itemKey)}
      data-disclosure-panel=""
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && !open) setCollapsed(true);
      }}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/**
 * The small "Expand all / Collapse all" control that sits above a disclosure list. Text only
 * on phones, so it fits on one line with what it sits beside.
 */
export function ExpandAllButton() {
  const { allOpen, toggleAll } = useDisclosureContext();
  return (
    <button
      type="button"
      onClick={toggleAll}
      className="touch-target inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--chip-bg)] px-2.5 text-small font-medium whitespace-nowrap text-[var(--muted-fg)] elevation-button transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)] sm:px-3 print:hidden"
    >
      {allOpen ? (
        <CollapseAllIcon className="hidden h-3.5 w-3.5 sm:block" />
      ) : (
        <ExpandAllIcon className="hidden h-3.5 w-3.5 sm:block" />
      )}
      {allOpen ? 'Collapse all' : 'Expand all'}
    </button>
  );
}

/**
 * Applies `open` to a panel with its transition switched off for a frame, so the panel
 * is full height straight away and the browser can scroll to what's inside it.
 */
function openWithoutTransition(panel: HTMLElement, open: () => void) {
  panel.style.transition = 'none';
  flushSync(open);
  requestAnimationFrame(() => requestAnimationFrame(() => (panel.style.transition = '')));
}

/** The URL's fragment, decoded; '' when it isn't valid encoding (a mangled link). */
function hashAnchor() {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return '';
  }
}

/**
 * Opens the disclosure a URL hash points at, on load and whenever the hash changes, then
 * brings it into view. `keys` are the rows' element ids; `null` turns this off.
 */
function useOpenFromHash(keys: readonly string[] | null, show: (key: string) => void) {
  const openFromHash = useEffectEvent(() => {
    if (!keys) return;
    const anchor = hashAnchor();
    const target = anchor && keys.includes(anchor) ? document.getElementById(anchor) : null;
    const panel = target?.querySelector<HTMLElement>('[data-disclosure-panel]');
    if (!target || !panel) return;
    // Open at full height first; scrolling during the height animation would stop short
    // for rows near the bottom of the page.
    openWithoutTransition(panel, () => show(anchor));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  });

  const enabled = keys !== null;
  useEffect(() => {
    if (!enabled) return;
    // Next frame: opening uses flushSync, which can't run inside an effect.
    const frame = requestAnimationFrame(openFromHash);
    window.addEventListener('hashchange', openFromHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', openFromHash);
    };
  }, [enabled]);
}
