'use client';

import { IconTooltip } from '@/components/IconTooltip';
import { CheckIcon, CloseIcon, CopyIcon } from '@/components/icons';
import { wardrobe } from '@/components/miniMeWardrobe';
import { socialLinks } from '@/components/SocialLinks';
import { showToast } from '@/components/Toast';
import { addLightDismissFallback } from '@/lib/dialog';
import {
  caseStudies,
  currentRole,
  experience,
  featuredWins,
  groupExperience,
  miniMe,
  profile,
  siteNav,
  stack,
} from '@/lib/portfolio-data';
import {
  changeOutfit,
  getMiniMeSize,
  isMiniMeHidden,
  miniMeSizes,
  requestHide,
  requestTrick,
  setMiniMeHidden,
  setMiniMeSize,
} from '@/lib/mini-me';
import { toggleTheme } from '@/lib/theme';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const USER = 'guest';
const HOST = profile.name.split(/\s+/)[0].toLowerCase();

/** Commands offered as one-tap suggestions (the welcome line and the phone chip row). */
const suggestions = ['about', 'experience', 'projects', 'impact', 'skills', 'contact'] as const;

type Entry = { id: number; input?: string; output: ReactNode };

type Context = {
  run: (line: string) => void;
  clear: () => void;
  close: () => void;
  navigate: (href: string) => void;
  history: readonly string[];
};

type CommandDef = {
  summary: string;
  aliases?: readonly string[];
  /** Completions for the first argument (`open`, `cat`). */
  args?: readonly string[];
  /** Left out of `help`: small extras people find by trying. */
  hidden?: boolean;
  run: (args: string[], context: Context) => ReactNode;
};

/* ---------- Output building blocks ---------- */

/** The prompt, coloured part by part like a real shell. */
function Prompt() {
  return (
    <span className="shrink-0 whitespace-pre select-none" aria-hidden>
      <span className="text-[var(--terminal-accent)]">{USER}</span>
      <span className="text-[var(--terminal-muted)]">@</span>
      <span className="text-[var(--terminal-accent)]">{HOST}</span>
      <span className="text-[var(--terminal-muted)]">:</span>
      <span className="text-[var(--terminal-heading)]">~</span>
      <span className="text-[var(--terminal-muted)]">$ </span>
    </span>
  );
}

/** A command name you can click to run, as it appears in output. */
function Cmd({ name, run }: { name: string; run: (line: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => run(name)}
      className="rounded-sm text-[var(--terminal-accent)] underline decoration-[var(--terminal-border)] underline-offset-4 transition-colors hover:decoration-[var(--terminal-accent)]"
    >
      {name}
    </button>
  );
}

function Out({ children }: { children: ReactNode }) {
  return <div className="space-y-3">{children}</div>;
}

function Muted({ children }: { children: ReactNode }) {
  return <span className="text-[var(--terminal-muted)]">{children}</span>;
}

function Strong({ children }: { children: ReactNode }) {
  return <span className="font-semibold text-[var(--terminal-strong)]">{children}</span>;
}

function Heading({ children }: { children: ReactNode }) {
  return <span className="font-semibold text-[var(--terminal-heading)]">{children}</span>;
}

function Metric({ children }: { children: ReactNode }) {
  return (
    <span className="font-semibold text-[var(--terminal-metric)] tabular-nums">{children}</span>
  );
}

function Ok({ children }: { children: ReactNode }) {
  return (
    <p>
      <span className="text-[var(--terminal-success)]">✓</span> {children}
    </p>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      className="text-[var(--terminal-accent)] underline decoration-[var(--terminal-border)] underline-offset-4 transition-colors hover:decoration-[var(--terminal-accent)]"
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

/** Label and value columns that stack on narrow screens. */
function Rows({
  rows,
  columns = 'sm:grid-cols-[minmax(0,1fr)_auto]',
}: {
  rows: readonly [ReactNode, ReactNode][];
  /** The grid template from `sm` up (a fixed label width, or label then right-aligned value). */
  columns?: string;
}) {
  return (
    <dl className={`grid gap-x-6 gap-y-1 ${columns}`}>
      {rows.map(([label, value], index) => (
        <div key={index} className="contents">
          <dt className="min-w-0">{label}</dt>
          <dd className="mb-1 min-w-0 text-[var(--terminal-muted)] sm:mb-0">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Commands (all content comes from portfolio-data) ---------- */

/** Look up typed text in a record, ignoring what every object inherits ("constructor"). */
function own<T>(record: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

const pageTargets: Record<string, string> = Object.fromEntries(
  siteNav.map((page) => [page.label.toLowerCase(), page.href])
);
const socialTargets: Record<string, string> = Object.fromEntries(
  socialLinks.map((link) => [link.key, link.href])
);
const openTargets = [...Object.keys(pageTargets), ...Object.keys(socialTargets), 'email'];
const role = currentRole ? `${profile.title} at ${currentRole.company}` : profile.title;
const labelColumn = 'sm:grid-cols-[7.5rem_minmax(0,1fr)]';

const commands: Record<string, CommandDef> = {
  help: {
    summary: 'List the commands',
    run: (_, { run }) => (
      <Out>
        <Rows
          columns="sm:grid-cols-[8rem_minmax(0,1fr)]"
          rows={Object.entries(commands)
            .filter(([, command]) => !command.hidden)
            .map(([name, command]) => [<Cmd key={name} name={name} run={run} />, command.summary])}
        />
        <p>
          <Muted>
            Tab or → accepts the grey suggestion, ↑ and ↓ step through history, Ctrl+L clears, Esc
            closes.
          </Muted>
        </p>
      </Out>
    ),
  },
  about: {
    summary: 'Who I am, at a glance',
    aliases: ['neofetch'],
    run: () => (
      <Out>
        <p>
          <span className="text-[var(--terminal-accent)]">{USER}</span>
          <Muted>@</Muted>
          <span className="text-[var(--terminal-accent)]">{HOST}</span>
          <br />
          <Muted>{'─'.repeat(USER.length + HOST.length + 1)}</Muted>
        </p>
        <Rows
          columns={labelColumn}
          rows={[
            [<Heading key="h">Name</Heading>, <Strong key="v">{profile.name}</Strong>],
            [<Heading key="h">Role</Heading>, role],
            [<Heading key="h">Location</Heading>, profile.location],
            [
              <Heading key="h">Experience</Heading>,
              <span key="v">
                <Metric>{profile.experienceYears}</Metric> years
              </span>,
            ],
            [
              <Heading key="h">Stack</Heading>,
              stack
                .find((group) => group.id === 'frontend')
                ?.items.slice(0, 4)
                .join(', '),
            ],
          ]}
        />
        <p>{profile.subhead}</p>
      </Out>
    ),
  },
  experience: {
    summary: 'Companies and roles',
    aliases: ['work'],
    run: () => (
      <Out>
        {groupExperience(experience).map((group) => (
          <div key={group.company}>
            <p>
              <Strong>{group.company}</Strong>
              {group.current ? (
                <span className="text-[var(--terminal-success)]"> ● current</span>
              ) : group.duration ? (
                <Muted> {group.duration}</Muted>
              ) : null}
            </p>
            <Rows
              rows={group.roles.map((item) => [
                item.role,
                <span key="p" className="tabular-nums">
                  {item.periodShort}
                </span>,
              ])}
            />
          </div>
        ))}
      </Out>
    ),
  },
  projects: {
    summary: 'Case studies',
    aliases: ['case-studies'],
    run: () => (
      <Out>
        {caseStudies.map((study) => (
          <div key={study.title}>
            <p>
              <Heading>{study.title}</Heading>
            </p>
            <p>
              <Muted>
                {study.company}, <span className="tabular-nums">{study.period}</span>
              </Muted>
            </p>
            <p className="mt-1">{study.outcome}</p>
          </div>
        ))}
      </Out>
    ),
  },
  impact: {
    summary: 'Results from team projects',
    aliases: ['results'],
    run: () => (
      <Out>
        {featuredWins.map((win) => (
          <div key={win.title} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3">
            <Metric>{win.metric}</Metric>
            <div>
              <Strong>{win.title}</Strong>
              <p>
                <Muted>{win.summary}</Muted>
              </p>
            </div>
          </div>
        ))}
      </Out>
    ),
  },
  skills: {
    summary: 'Expertise and tools',
    aliases: ['stack'],
    run: () => (
      <Out>
        {stack.map((group) => (
          <div key={group.id}>
            <p>
              <Heading>{group.title}</Heading>
            </p>
            <p>{group.items.join(', ')}</p>
          </div>
        ))}
      </Out>
    ),
  },
  contact: {
    summary: 'Email and profiles',
    run: () => (
      <Rows
        columns={labelColumn}
        rows={[
          [
            <Heading key="h">Email</Heading>,
            <ExternalLink key="v" href={profile.links.email}>
              {profile.links.emailDisplay}
            </ExternalLink>,
          ],
          ...socialLinks.map(
            (link) =>
              [
                <Heading key="h">{link.label}</Heading>,
                <ExternalLink key="v" href={link.href}>
                  {link.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                </ExternalLink>,
              ] as [ReactNode, ReactNode]
          ),
        ]}
      />
    ),
  },
  resume: {
    summary: 'Open the resume PDF',
    run: () => {
      window.open(profile.resumePdfPath, '_blank', 'noopener,noreferrer');
      return (
        <Ok>
          Opening the resume in a new tab.{' '}
          <Muted>
            Blocked? <ExternalLink href={profile.resumePdfPath}>Open it here</ExternalLink>.
          </Muted>
        </Ok>
      );
    },
  },
  open: {
    summary: 'Open a page or profile, e.g. open work',
    args: openTargets,
    run: ([target], { navigate }) => {
      const key = target?.toLowerCase() ?? '';
      const page = own(pageTargets, key);
      if (page) {
        navigate(page);
        return null;
      }
      if (key === 'email') {
        window.location.href = profile.links.email;
        return <Ok>Opening your mail app.</Ok>;
      }
      const social = own(socialTargets, key);
      if (social) {
        window.open(social, '_blank', 'noopener,noreferrer');
        return <Ok>Opening {key} in a new tab.</Ok>;
      }
      return (
        <p>
          <Muted>
            Usage: open {'<'}target{'>'}. Targets:{' '}
          </Muted>
          {openTargets.join(', ')}
        </p>
      );
    },
  },
  ls: {
    summary: 'List the sections',
    run: (_, { run }) => (
      <p className="flex flex-wrap gap-x-5 gap-y-1">
        {suggestions.map((name) => (
          <Cmd key={name} name={name} run={run} />
        ))}
        <Cmd name="resume" run={run} />
      </p>
    ),
  },
  cat: {
    summary: 'Same as running a section, e.g. cat about',
    args: [...suggestions, 'resume'],
    run: ([section], context) => {
      const command = section ? resolve(section.toLowerCase()) : undefined;
      if (command && command !== commands.cat) return command.run([], context);
      return (
        <Muted>
          Usage: cat {'<'}section{'>'}. Try ls.
        </Muted>
      );
    },
  },
  history: {
    summary: 'Commands you have run',
    run: (_, { history }) =>
      history.length ? (
        <ol className="grid grid-cols-[2.5rem_minmax(0,1fr)]">
          {history.map((line, index) => (
            <li key={index} className="contents">
              <Muted>{index + 1}</Muted>
              <span className="break-words">{line}</span>
            </li>
          ))}
        </ol>
      ) : (
        <Muted>No history yet.</Muted>
      ),
  },
  theme: {
    summary: 'Switch the site between light and dark',
    run: () => {
      toggleTheme();
      return <Ok>Site theme switched.</Ok>;
    },
  },
  outfit: {
    summary: 'Change Mini-me’s outfit (outfit list, or outfit <name>)',
    args: ['list', ...wardrobe.map((o) => o.name.toLowerCase())],
    run: (args) => {
      const query = args.join(' ').trim().toLowerCase();
      if (query === 'list' || query === 'ls') {
        return (
          <Out>
            {wardrobe.map((o) => (
              <div key={o.name}>{o.name.toLowerCase()}</div>
            ))}
          </Out>
        );
      }
      const index = query ? wardrobe.findIndex((o) => o.name.toLowerCase().includes(query)) : -1;
      if (query && index < 0) {
        return <Muted>No outfit called “{query}”. Try outfit list.</Muted>;
      }
      changeOutfit(query ? index : undefined);
      return (
        <Ok>
          {query ? `Changing into ${wardrobe[index].name.toLowerCase()}.` : 'Changing outfit.'}
        </Ok>
      );
    },
  },
  mini: {
    summary: `${miniMe.name}: mini trick, mini size <small|medium|large>, mini hide, mini show`,
    args: ['trick', 'size', 'hide', 'show'],
    run: (args) => {
      const [sub = '', value = ''] = args.map((arg) => arg.toLowerCase());
      if (sub === 'trick') {
        requestTrick();
        return <Ok>{miniMe.name} is doing a trick. Close the terminal to watch.</Ok>;
      }
      if (sub === 'hide') {
        if (isMiniMeHidden()) return <Muted>{miniMe.name} is already on a break.</Muted>;
        requestHide();
        return <Ok>{miniMe.name} waves goodbye.</Ok>;
      }
      if (sub === 'show') {
        setMiniMeHidden(false);
        return <Ok>{miniMe.name} is back.</Ok>;
      }
      if (sub === 'size') {
        const steps: Record<string, number> = { bigger: 1, larger: 1, smaller: -1 };
        const step = own(steps, value);
        const named = miniMeSizes.findIndex((size) => size.name === value);
        if (!value) {
          return <Out>{miniMeSizes[getMiniMeSize()].name}</Out>;
        }
        if (named < 0 && step === undefined) {
          return <Muted>Sizes: {miniMeSizes.map((size) => size.name).join(', ')}.</Muted>;
        }
        const name = setMiniMeSize(named >= 0 ? named : getMiniMeSize() + (step ?? 0));
        return (
          <Ok>
            {miniMe.name} is now {name}.
          </Ok>
        );
      }
      return (
        <Out>
          <div>mini trick: a random trick</div>
          <div>mini size [small | medium | large | bigger | smaller]</div>
          <div>mini hide / mini show</div>
          <div>outfit: change her outfit</div>
        </Out>
      );
    },
  },
  clear: {
    summary: 'Clear the screen',
    run: (_, { clear }) => {
      clear();
      return null;
    },
  },
  exit: {
    summary: 'Close the terminal',
    run: (_, { close }) => {
      close();
      return null;
    },
  },
  /* Small extras: not listed in `help`, found by trying. */
  hi: {
    summary: 'Say hello',
    aliases: ['hello', 'hey'],
    hidden: true,
    run: (_, { run }) => (
      <p>
        Hi, thanks for stopping by. Start with <Cmd name="about" run={run} />, or say hello for real
        with <Cmd name="contact" run={run} />.
      </p>
    ),
  },
  whoami: {
    summary: 'Print the current user',
    hidden: true,
    run: () => <p>{USER}</p>,
  },
  pwd: {
    summary: 'Print the working directory',
    hidden: true,
    run: () => <p>/home/{HOST}/portfolio</p>,
  },
  date: {
    summary: 'Print the date',
    hidden: true,
    run: () => <p className="tabular-nums">{new Date().toString().replace(/\s\(.*\)$/, '')}</p>,
  },
  echo: {
    summary: 'Print text',
    hidden: true,
    run: (args) => <p className="break-words">{args.join(' ')}</p>,
  },
  sudo: {
    summary: 'Run as admin',
    hidden: true,
    run: (_, { run }) => (
      <p>
        <span className="text-[var(--terminal-metric)]">{USER} is not in the sudoers file.</span>{' '}
        <Muted>Try</Muted> <Cmd name="contact" run={run} /> <Muted>instead.</Muted>
      </p>
    ),
  },
  banner: {
    summary: 'Show the welcome again',
    hidden: true,
    run: (_, { run }) => <Welcome run={run} />,
  },
};

const aliasMap = Object.fromEntries(
  Object.entries(commands).flatMap(([name, command]) =>
    (command.aliases ?? []).map((alias) => [alias, name])
  )
);

/** Names in the order completion and "did you mean" offer them: listed commands first. */
const completionOrder = [
  ...Object.keys(commands).filter((name) => !commands[name].hidden),
  ...Object.keys(commands).filter((name) => commands[name].hidden),
  ...Object.keys(aliasMap),
];

function resolve(name: string): CommandDef | undefined {
  return own(commands, own(aliasMap, name) ?? name);
}

/** Edit distance, for "did you mean". */
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const next = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = next;
    }
  }
  return row[b.length];
}

/** A close command name, or null. Short words allow one typo, longer ones two. */
function closest(name: string) {
  const limit = name.length <= 4 ? 1 : 2;
  let best: { candidate: string; d: number } | null = null;
  for (const candidate of completionOrder) {
    const d = distance(name, candidate);
    if (d <= limit && (!best || d < best.d)) best = { candidate, d };
  }
  return best?.candidate ?? null;
}

/** Longest shared start of `words`, for Tab completion. */
function sharedPrefix(words: readonly string[]) {
  return words.reduce((prefix, word) => {
    let i = 0;
    while (i < prefix.length && prefix[i] === word[i]) i++;
    return prefix.slice(0, i);
  });
}

/** The grey inline suggestion: the rest of the first matching command or argument. */
function ghostFor(value: string): string {
  if (!value) return '';
  const [name, ...rest] = value.split(' ');
  const lower = name.toLowerCase();
  if (rest.length === 0) {
    const match = completionOrder.find((candidate) => candidate.startsWith(lower));
    return match && match !== lower ? match.slice(name.length) : '';
  }
  const args = resolve(lower)?.args;
  if (!args || rest.length > 1 || !rest[0]) return '';
  const arg = rest[0].toLowerCase();
  const match = args.find((candidate) => candidate.startsWith(arg));
  return match && match !== arg ? match.slice(arg.length) : '';
}

/** "Sun Dec 6 08:26:45", like a shell's last-login line. */
function formatLogin(date: Date) {
  const day = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return `${day.replace(',', '')} ${date.toLocaleTimeString('en-US', { hour12: false })}`;
}

/* ---------- The terminal ---------- */

type TerminalProps = {
  open: boolean;
  onClose: () => void;
};

/**
 * The whole portfolio as a small terminal: a native modal `<dialog>` (Esc, focus trap and
 * focus return come from the browser), dark in both themes, with every command's output
 * built from `portfolio-data`. Opened by `TerminalLauncher`.
 */
export default function Terminal({ open, onClose }: TerminalProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const history = useRef<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [value, setValue] = useState('');
  const [entries, setEntries] = useState<Entry[]>([{ id: 0, output: null }]);
  // On from an unknown command until the prompt row's shake ends.
  const [shaking, setShaking] = useState(false);
  const [copied, setCopied] = useState(false);
  // Read when the terminal first opens. It only ever renders in the browser, after a click.
  const [openedAt] = useState(() => new Date());

  const ghost = ghostFor(value);
  const close = () => dialogRef.current?.close();

  function push(entry: Omit<Entry, 'id'>) {
    setEntries((list) => [...list, { ...entry, id: nextId.current++ }]);
  }

  function context(): Context {
    return {
      run: execute,
      clear: () => setEntries([]),
      close,
      navigate: (href) => {
        close();
        router.push(href);
      },
      history: history.current,
    };
  }

  function execute(raw: string) {
    const line = raw.trim();
    if (line) history.current = [...history.current.filter((item) => item !== line), line];
    setHistoryIndex(null);
    setValue('');
    if (!line) return push({ input: '', output: null });

    const [name, ...args] = line.split(/\s+/);
    const command = resolve(name.toLowerCase());
    if (!command) {
      setShaking(true);
      const guess = closest(name.toLowerCase());
      return push({
        input: line,
        output: (
          <p>
            <span className="text-[var(--terminal-error)]">command not found: {name}</span>{' '}
            {guess ? (
              <>
                <Muted>Did you mean</Muted> <Cmd name={guess} run={execute} />
                <Muted>?</Muted>
              </>
            ) : (
              <>
                <Muted>Try</Muted> <Cmd name="help" run={execute} />
                <Muted>.</Muted>
              </>
            )}
          </p>
        ),
      });
    }
    // `clear` empties the log itself, so it isn't echoed back.
    if (command === commands.clear) return command.run(args, context());
    push({ input: line, output: command.run(args, context()) });
  }

  function complete() {
    if (ghost) {
      setValue(value + ghost + (value.includes(' ') ? '' : ' '));
      return;
    }
    const [name, ...rest] = value.split(' ');
    if (rest.length === 0) {
      const matches = completionOrder.filter((candidate) =>
        candidate.startsWith(name.toLowerCase())
      );
      if (matches.length < 2) return;
      const prefix = sharedPrefix(matches);
      if (prefix.length > name.length) setValue(prefix);
      else push({ input: value, output: <Muted>{matches.join('  ')}</Muted> });
      return;
    }
    // "open " with nothing after it: list what it takes.
    const args = resolve(name.toLowerCase())?.args;
    if (args && rest.length === 1 && !rest[0]) {
      push({ input: value, output: <Muted>{args.join('  ')}</Muted> });
    }
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    // Mid-composition (IME), Enter and the arrows belong to the input method.
    if (event.nativeEvent.isComposing) return;
    const items = history.current;
    const atEnd = event.currentTarget.selectionStart === value.length;
    if (event.key === 'Enter') {
      event.preventDefault();
      execute(value);
    } else if (event.key === 'Tab' && !event.shiftKey) {
      // Shift+Tab still moves focus, so the keyboard can reach the rest of the window.
      event.preventDefault();
      complete();
    } else if (event.key === 'ArrowRight' && ghost && atEnd) {
      event.preventDefault();
      setValue(value + ghost);
    } else if (event.key === 'ArrowUp' && items.length > 0) {
      event.preventDefault();
      const index = historyIndex === null ? items.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(index);
      setValue(items[index]);
    } else if (event.key === 'ArrowDown' && historyIndex !== null) {
      event.preventDefault();
      const index = historyIndex + 1;
      setHistoryIndex(index >= items.length ? null : index);
      setValue(index >= items.length ? '' : items[index]);
    } else if (event.ctrlKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      setEntries([]);
    } else if (
      event.ctrlKey &&
      event.key.toLowerCase() === 'c' &&
      !window.getSelection()?.toString()
    ) {
      event.preventDefault();
      push({ input: `${value}^C`, output: null });
      setHistoryIndex(null);
      setValue('');
    }
  }

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(logRef.current?.innerText.trim() ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Copy failed. Select the text instead', 'error');
    }
  }

  // Show or hide as a native modal; focus goes to the prompt on every opening.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    return dialog ? addLightDismissFallback(dialog) : undefined;
  }, []);

  // Keep the newest output in view.
  useEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [entries]);

  /** Clicking empty space in the window puts the caret back in the prompt. */
  function focusPrompt(event: React.MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.closest('a, button, input') || window.getSelection()?.toString()) return;
    inputRef.current?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as object)}
      aria-label="Portfolio terminal"
      onClose={() => {
        // Closed mid-shake, the animation never ends, and would replay on the next opening.
        setShaking(false);
        onClose();
      }}
      className="command-dialog mx-auto mt-[min(10vh,5rem)] w-[calc(100%-1rem)] max-w-[56rem] overflow-hidden rounded-xl border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-0 font-mono text-small text-[var(--terminal-fg)] elevation-dialog sm:w-[calc(100%-3rem)]"
    >
      <div className="flex h-[min(38rem,calc(100dvh-4rem))] flex-col sm:h-[min(38rem,calc(100dvh-8rem))]">
        <div className="relative flex h-10 shrink-0 items-center justify-end gap-1 border-b border-[var(--terminal-border)] bg-[var(--terminal-chrome)] px-1.5">
          <span className="pointer-events-none absolute inset-x-0 truncate px-32 text-center text-caption text-[var(--terminal-muted)] select-none max-sm:pr-24 max-sm:pl-4 max-sm:text-left">
            {USER}@{HOST}: ~/portfolio
          </span>
          <button
            type="button"
            onClick={copyOutput}
            aria-label={copied ? 'Copied' : 'Copy terminal output'}
            className="touch-target flex h-7 items-center gap-1.5 rounded-md px-2 text-caption text-[var(--terminal-muted)] transition-colors hover:bg-[var(--terminal-raised)] hover:text-[var(--terminal-fg)]"
          >
            {copied ? (
              <CheckIcon className="h-3.5 w-3.5 text-[var(--terminal-success)]" />
            ) : (
              <CopyIcon className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy output'}</span>
          </button>
          <button
            type="button"
            onClick={close}
            aria-label="Close terminal"
            className="group touch-target flex h-7 w-7 items-center justify-center rounded-md text-[var(--terminal-muted)] transition-colors hover:bg-[var(--terminal-raised)] hover:text-[var(--terminal-fg)]"
          >
            <CloseIcon className="h-3.5 w-3.5" />
            <IconTooltip label="Close" hint="Esc" side="bottom" align="end" />
          </button>
        </div>

        <div
          ref={scrollRef}
          onClick={focusPrompt}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-3 leading-relaxed sm:px-5"
        >
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Terminal output"
            className="space-y-4"
          >
            {entries.map((entry) =>
              entry.id === 0 ? (
                <div key={0} className="space-y-3">
                  <p className="text-[var(--terminal-muted)] tabular-nums">
                    Last login: {formatLogin(openedAt)} on ttys001
                  </p>
                  <Welcome run={execute} />
                </div>
              ) : (
                <div key={entry.id} className="terminal-entry">
                  {entry.input !== undefined ? (
                    <p className="flex min-w-0">
                      <Prompt />
                      <span className="min-w-0 break-words text-[var(--terminal-strong)]">
                        {entry.input}
                      </span>
                    </p>
                  ) : null}
                  {entry.output ? <div className="mt-1.5">{entry.output}</div> : null}
                </div>
              )
            )}
          </div>

          <label
            onAnimationEnd={() => setShaking(false)}
            className={`mt-4 flex items-center ${shaking ? 'terminal-shake' : ''}`}
          >
            <Prompt />
            <span className="relative min-w-0 flex-1">
              {/* The grey completion sits behind the input: typed text (invisible), then the rest. */}
              <span
                className="pointer-events-none absolute inset-0 overflow-hidden text-base whitespace-pre sm:text-small"
                aria-hidden
              >
                <span className="invisible">{value}</span>
                <span className="text-[var(--terminal-muted)]">{ghost}</span>
              </span>
              <input
                ref={inputRef}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setHistoryIndex(null);
                }}
                onKeyDown={onKeyDown}
                aria-label="Terminal command"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="send"
                placeholder={entries.length <= 1 ? 'type a command, or click one above' : ''}
                // 16px on phones: anything smaller makes iOS Safari zoom the page on focus.
                className="relative w-full min-w-0 bg-transparent p-0 text-base text-[var(--terminal-strong)] caret-[var(--terminal-accent)] placeholder:text-[var(--terminal-muted)] focus-visible:outline-none sm:text-small"
              />
            </span>
          </label>
        </div>

        {/* Phones: one-tap commands, since typing on a phone keyboard is slow. */}
        <div className="flex shrink-0 [scrollbar-width:none] gap-1.5 overflow-x-auto border-t border-[var(--terminal-border)] bg-[var(--terminal-chrome)] px-3 py-2 pointer-fine:hidden [&::-webkit-scrollbar]:hidden">
          {[...suggestions, 'help'].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => execute(name)}
              className="h-9 shrink-0 rounded-lg border border-[var(--terminal-border)] px-3 text-caption text-[var(--terminal-fg)] active:bg-[var(--terminal-raised)]"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}

function Welcome({ run }: { run: (line: string) => void }) {
  return (
    <div className="space-y-2">
      <p className="text-body font-semibold text-[var(--terminal-strong)]">{profile.name}</p>
      <p className="text-[var(--terminal-muted)]">{role}. The portfolio, in a terminal.</p>
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        <Muted>Try</Muted>
        {suggestions.map((name) => (
          <Cmd key={name} name={name} run={run} />
        ))}
        <Muted>
          or <Cmd name="help" run={run} />
        </Muted>
      </p>
    </div>
  );
}
