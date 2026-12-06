'use client';

import { IconTooltip } from '@/components/IconTooltip';
import { CloseIcon } from '@/components/icons';
import { socialLinks } from '@/components/SocialLinks';
import { addLightDismissFallback } from '@/lib/dialog';
import {
  caseStudies,
  currentRole,
  experience,
  featuredWins,
  groupExperience,
  profile,
  siteNav,
  stack,
} from '@/lib/portfolio-data';
import { toggleTheme } from '@/lib/theme';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const host = profile.name.split(/\s+/)[0].toLowerCase();
const PROMPT = `guest@${host}:~$`;

/** Commands offered as one-tap suggestions (the welcome line and the phone chip row). */
const suggestions = ['about', 'experience', 'projects', 'impact', 'skills', 'contact'] as const;

type Entry = { id: number; input?: string; output: ReactNode };

type Context = {
  run: (line: string) => void;
  clear: () => void;
  close: () => void;
  navigate: (href: string) => void;
};

type CommandDef = {
  summary: string;
  aliases?: readonly string[];
  /** Completions for the first argument (`open`, `cat`). */
  args?: readonly string[];
  run: (args: string[], context: Context) => ReactNode;
};

/* ---------- Output building blocks ---------- */

/** A command name you can click to run, as it appears in output. */
function Cmd({ name, run }: { name: string; run: (line: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => run(name)}
      className="rounded-sm text-[var(--terminal-accent)] underline decoration-[var(--terminal-border)] underline-offset-4 hover:decoration-[var(--terminal-accent)]"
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
  return <span className="font-semibold text-[var(--terminal-fg)]">{children}</span>;
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      className="text-[var(--terminal-accent)] underline decoration-[var(--terminal-border)] underline-offset-4 hover:decoration-[var(--terminal-accent)]"
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

/** Two columns that wrap to one on narrow screens: a label and its value. */
function Rows({ rows }: { rows: readonly [ReactNode, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[minmax(0,1fr)_auto]">
      {rows.map(([label, value], index) => (
        <div key={index} className="contents">
          <dt className="min-w-0">{label}</dt>
          <dd className="mb-1 text-[var(--terminal-muted)] tabular-nums sm:mb-0">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Commands (all content comes from portfolio-data) ---------- */

const pageTargets = Object.fromEntries(
  siteNav.map((page) => [page.label.toLowerCase(), page.href])
);
const socialTargets = Object.fromEntries(socialLinks.map((link) => [link.key, link.href]));
const openTargets = [...Object.keys(pageTargets), ...Object.keys(socialTargets), 'email'];

const commands: Record<string, CommandDef> = {
  help: {
    summary: 'List the commands',
    run: (_, { run }) => (
      <Out>
        <Rows
          rows={Object.entries(commands).map(([name, command]) => [
            <Cmd key={name} name={name} run={run} />,
            command.summary,
          ])}
        />
        <p>
          <Muted>Tab completes, ↑ and ↓ step through history, Ctrl+L clears, Esc closes.</Muted>
        </p>
      </Out>
    ),
  },
  about: {
    summary: 'Who I am',
    aliases: ['whoami'],
    run: () => (
      <Out>
        <p>
          <Strong>{profile.name}</Strong>
          <br />
          <Muted>
            {profile.title}
            {currentRole ? ` at ${currentRole.company}` : null}, {profile.location}
          </Muted>
        </p>
        <p>{profile.subhead}</p>
        <p>
          <Muted>{profile.availabilityNote}</Muted>
        </p>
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
              {group.current ? <Muted> (current)</Muted> : null}
            </p>
            <Rows rows={group.roles.map((role) => [role.role, role.periodShort])} />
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
              <Strong>{study.title}</Strong>
            </p>
            <p>
              <Muted>
                {study.company}, {study.period}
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
          <div key={win.title}>
            <p>
              <Strong>{win.metric}</Strong> {win.title.toLowerCase()}
            </p>
            <p>
              <Muted>{win.summary}</Muted>
            </p>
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
              <Strong>{group.title}</Strong>
            </p>
            <p>
              <Muted>{group.items.join(', ')}</Muted>
            </p>
          </div>
        ))}
      </Out>
    ),
  },
  contact: {
    summary: 'Email and profiles',
    run: () => (
      <Rows
        rows={[
          [
            'Email',
            <ExternalLink key="email" href={profile.links.email}>
              {profile.links.emailDisplay}
            </ExternalLink>,
          ],
          ...socialLinks.map(
            (link) =>
              [
                link.label,
                <ExternalLink key={link.key} href={link.href}>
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
        <p>
          Opening the resume in a new tab.{' '}
          <Muted>
            Blocked? <ExternalLink href={profile.resumePdfPath}>Open it here</ExternalLink>.
          </Muted>
        </p>
      );
    },
  },
  open: {
    summary: 'Open a page or profile, e.g. open work',
    args: openTargets,
    run: ([target], { navigate }) => {
      const key = target?.toLowerCase();
      if (key && key in pageTargets) {
        navigate(pageTargets[key]);
        return null;
      }
      if (key === 'email') {
        window.location.href = profile.links.email;
        return <p>Opening your mail app.</p>;
      }
      if (key && key in socialTargets) {
        window.open(socialTargets[key], '_blank', 'noopener,noreferrer');
        return <p>Opening {key} in a new tab.</p>;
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
    run: ([section], { run }) => {
      if (section && section !== 'cat' && resolve(section)) {
        run(section);
        return null;
      }
      return (
        <Muted>
          Usage: cat {'<'}section{'>'}. Try ls.
        </Muted>
      );
    },
  },
  theme: {
    summary: 'Switch light and dark',
    run: () => {
      toggleTheme();
      return <Muted>Theme switched.</Muted>;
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
};

const aliasMap = Object.fromEntries(
  Object.entries(commands).flatMap(([name, command]) =>
    (command.aliases ?? []).map((alias) => [alias, name])
  )
);
const allNames = [...Object.keys(commands), ...Object.keys(aliasMap)];

function resolve(name: string): CommandDef | undefined {
  return commands[name] ?? commands[aliasMap[name]];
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

function closest(name: string) {
  const ranked = allNames
    .map((candidate) => ({ candidate, d: distance(name, candidate) }))
    .sort((x, y) => x.d - y.d);
  return ranked[0] && ranked[0].d <= 2 ? ranked[0].candidate : null;
}

/** Longest shared start of `words`, for Tab completion. */
function sharedPrefix(words: readonly string[]) {
  return words.reduce((prefix, word) => {
    let i = 0;
    while (i < prefix.length && prefix[i] === word[i]) i++;
    return prefix.slice(0, i);
  });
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
  const logRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const history = useRef<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [value, setValue] = useState('');
  const [entries, setEntries] = useState<Entry[]>([{ id: 0, output: null }]);

  const close = () => dialogRef.current?.close();

  function push(entry: Omit<Entry, 'id'>) {
    setEntries((list) => [...list, { ...entry, id: nextId.current++ }]);
  }

  const context: Context = {
    run: (line) => execute(line),
    clear: () => setEntries([]),
    close,
    navigate: (href) => {
      close();
      router.push(href);
    },
  };

  function execute(raw: string) {
    const line = raw.trim();
    if (line) history.current = [...history.current.filter((item) => item !== line), line];
    setHistoryIndex(null);
    setValue('');

    const [name = '', ...args] = line.split(/\s+/);
    const command = resolve(name.toLowerCase());
    if (!line) return push({ input: raw, output: null });
    if (!command) {
      const guess = closest(name.toLowerCase());
      return push({
        input: line,
        output: (
          <p>
            <Muted>command not found: {name}.</Muted>{' '}
            {guess ? (
              <>
                Did you mean <Cmd name={guess} run={context.run} />?
              </>
            ) : (
              <>
                Try <Cmd name="help" run={context.run} />.
              </>
            )}
          </p>
        ),
      });
    }
    // `clear` empties the log itself, so it isn't echoed back.
    if (name.toLowerCase() === 'clear') return command.run(args, context);
    push({ input: line, output: command.run(args, context) });
  }

  function complete() {
    const [name, ...rest] = value.split(' ');
    if (rest.length === 0) {
      const matches = allNames.filter((candidate) => candidate.startsWith(name.toLowerCase()));
      if (matches.length === 1) setValue(`${matches[0]} `);
      else if (matches.length > 1) {
        const prefix = sharedPrefix(matches);
        if (prefix.length > name.length) setValue(prefix);
        else push({ input: value, output: <Muted>{matches.sort().join('  ')}</Muted> });
      }
      return;
    }
    const args = resolve(name.toLowerCase())?.args;
    if (!args || rest.length > 1) return;
    const matches = args.filter((arg) => arg.startsWith(rest[0].toLowerCase()));
    if (matches.length === 1) setValue(`${name} ${matches[0]}`);
    else if (matches.length > 1) {
      push({ input: value, output: <Muted>{matches.join('  ')}</Muted> });
    }
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const items = history.current;
    if (event.key === 'Enter') {
      event.preventDefault();
      execute(value);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      complete();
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
    } else if (event.ctrlKey && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      push({ input: `${value}^C`, output: null });
      setValue('');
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
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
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
      onClose={onClose}
      className="command-dialog mx-auto mt-[min(12vh,6rem)] w-[calc(100%-2rem)] max-w-[44rem] overflow-hidden rounded-xl border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-0 font-mono text-small text-[var(--terminal-fg)] elevation-dialog"
    >
      <div className="flex max-h-[min(36rem,calc(100dvh-4rem))] flex-col">
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-[var(--terminal-border)] pr-1.5 pl-4">
          <span className="text-caption text-[var(--terminal-muted)]">{PROMPT.slice(0, -1)}</span>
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
          ref={logRef}
          onClick={focusPrompt}
          className="min-h-40 flex-1 overflow-y-auto overscroll-contain px-4 py-3 leading-relaxed"
        >
          <div role="log" aria-live="polite" aria-label="Terminal output" className="space-y-4">
            {entries.map((entry) =>
              entry.id === 0 ? (
                <Welcome key={0} run={context.run} />
              ) : (
                <div key={entry.id}>
                  {entry.input !== undefined ? (
                    <p className="break-words">
                      <span className="text-[var(--terminal-accent)]" aria-hidden>
                        {PROMPT}{' '}
                      </span>
                      {entry.input}
                    </p>
                  ) : null}
                  {entry.output ? <div className="mt-1">{entry.output}</div> : null}
                </div>
              )
            )}
          </div>

          <label className="mt-4 flex items-center gap-2">
            <span className="shrink-0 text-[var(--terminal-accent)]" aria-hidden>
              {PROMPT}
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
              placeholder="type help"
              // 16px on phones: anything smaller makes iOS Safari zoom the page on focus.
              className="w-full min-w-0 bg-transparent text-base text-[var(--terminal-fg)] caret-[var(--terminal-accent)] placeholder:text-[var(--terminal-muted)] focus-visible:outline-none sm:text-small"
            />
          </label>
        </div>

        {/* Phones: one-tap commands, since typing on a phone keyboard is slow. */}
        <div className="flex shrink-0 [scrollbar-width:none] gap-1.5 overflow-x-auto border-t border-[var(--terminal-border)] px-3 py-2 pointer-fine:hidden [&::-webkit-scrollbar]:hidden">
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
      <p className="text-body font-semibold text-[var(--terminal-fg)]">{profile.name}</p>
      <p className="text-[var(--terminal-muted)]">
        {profile.title}
        {currentRole ? ` at ${currentRole.company}` : null}. The portfolio, in a terminal.
      </p>
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        <span className="text-[var(--terminal-muted)]">Try</span>
        {suggestions.map((name) => (
          <Cmd key={name} name={name} run={run} />
        ))}
        <span className="text-[var(--terminal-muted)]">
          or <Cmd name="help" run={run} />
        </span>
      </p>
    </div>
  );
}
