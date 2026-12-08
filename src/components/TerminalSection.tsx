import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { RotateCcw, ArrowUpRight, CornerDownLeft } from 'lucide-react';
import type { SiteContent } from '../types/siteContent';

interface TerminalSectionProps {
  content: SiteContent;
}

type LineTone = 'default' | 'accent' | 'muted' | 'error' | 'heading';

interface OutputLine {
  text: string;
  tone?: LineTone;
  href?: string;
  scrollTarget?: string;
}

interface TerminalEntry {
  id: string;
  command?: string;
  lines: OutputLine[];
}

const WELCOME_LINES = [
  'Welcome to ATHIFEE TERMINAL.',
  'Initializing personal interface...',
  'Connection established successfully.',
  "Type 'help' to discover available commands.",
];

const COMMAND_LIST: { name: string; description: string }[] = [
  { name: 'help', description: 'Display all available commands' },
  { name: 'about', description: 'Short introduction and mindset' },
  { name: 'skills', description: 'Technical skills and cybersecurity focus' },
  { name: 'projects', description: 'Portfolio tracks and security explorations' },
  { name: 'gallery', description: 'Inspect frames in the Gallery section' },
  { name: 'achievements', description: 'Milestones and certifications earned' },
  { name: 'contact', description: 'Email, phone, and direct channels' },
  { name: 'social', description: 'Available social media links' },
  { name: 'date', description: 'Display current local date' },
  { name: 'time', description: 'Display current local time' },
  { name: 'whoami', description: 'Display portfolio identity' },
  { name: 'clear', description: 'Clear all terminal output' },
  { name: 'exit', description: 'Continue exploring the portfolio' },
];

const QUICK_COMMANDS = [
  'help',
  'about',
  'skills',
  'projects',
  'gallery',
  'achievements',
  'contact',
  'social',
  'whoami',
  'clear',
];

function createUid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function TerminalSection({ content }: TerminalSectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [typedWelcomeLines, setTypedWelcomeLines] = useState<string[]>([]);
  const [welcomeComplete, setWelcomeComplete] = useState(false);
  const [welcomeRunKey, setWelcomeRunKey] = useState(0);

  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [draftBeforeHistory, setDraftBeforeHistory] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Smooth character-by-character typing animation for the welcome screen
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      setTypedWelcomeLines(WELCOME_LINES);
      setWelcomeComplete(true);
      return;
    }

    setTypedWelcomeLines([]);
    setWelcomeComplete(false);

    let cancelled = false;
    let lineIndex = 0;
    let charIndex = 0;
    let timerId = 0;

    const tick = () => {
      if (cancelled) return;
      if (lineIndex >= WELCOME_LINES.length) {
        setWelcomeComplete(true);
        return;
      }

      const targetLine = WELCOME_LINES[lineIndex];
      charIndex += 1;

      setTypedWelcomeLines((prev) => {
        const next = [...prev];
        next[lineIndex] = targetLine.slice(0, charIndex);
        return next;
      });

      if (charIndex >= targetLine.length) {
        lineIndex += 1;
        charIndex = 0;
        timerId = window.setTimeout(tick, 220);
      } else {
        timerId = window.setTimeout(tick, 18);
      }
    };

    timerId = window.setTimeout(tick, 140);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [welcomeRunKey]);

  // Auto-scroll inside the terminal output viewport only
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [entries, typedWelcomeLines]);

  const inlineSuggestion = useMemo(() => {
    const clean = inputValue.trim().toLowerCase();
    if (!clean) return '';
    const match = COMMAND_LIST.find(
      (cmd) => cmd.name.startsWith(clean) && cmd.name !== clean,
    );
    return match ? match.name : '';
  }, [inputValue]);

  const scrollToPortfolioSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const buildCommandOutput = useCallback(
    (rawCommand: string): OutputLine[] => {
      const cmd = rawCommand.trim().toLowerCase();

      switch (cmd) {
        case 'help':
          return [
            { text: 'AVAILABLE COMMANDS', tone: 'heading' },
            ...COMMAND_LIST.map((item) => ({
              text: `${item.name.padEnd(14, ' ')} — ${item.description}`,
              tone: 'default' as LineTone,
            })),
            {
              text: 'Tip: Press Tab to autocomplete or Up/Down arrows for history.',
              tone: 'muted',
            },
          ];

        case 'about':
          return [
            {
              text: `${content.hero.firstName} ${content.hero.lastName}`,
              tone: 'heading',
            },
            {
              text: `${content.hero.taglineLead} ${content.hero.taglineHighlight}`,
              tone: 'accent',
            },
            { text: content.about.subtitle, tone: 'default' },
            { text: content.world.subtitle, tone: 'muted' },
            {
              text: `${content.world.mindsetTitle}: ${content.world.mindsetDescription}`,
              tone: 'default',
            },
            { text: content.world.quote, tone: 'accent' },
          ];

        case 'skills': {
          const disciplineLines: OutputLine[] = content.about.disciplines.map(
            (d) => ({
              text: `[${d.id}] ${d.title} (${d.category.toUpperCase()}) — ${d.focusDetail}`,
              tone: 'default',
            }),
          );
          const topicSummary = content.about.disciplines
            .flatMap((d) => d.studyTopics)
            .slice(0, 6)
            .join(' · ');

          return [
            { text: 'CYBERSECURITY DISCIPLINES & SKILLS', tone: 'heading' },
            ...disciplineLines,
            { text: `Focus areas: ${topicSummary}`, tone: 'muted' },
          ];
        }

        case 'projects': {
          const trackLines: OutputLine[] = content.about.disciplines.map(
            (d) => ({
              text: `• ${d.title} — ${d.focusTitle}: ${d.focusDetail}`,
              tone: 'default',
            }),
          );
          return [
            { text: 'PORTFOLIO EXPLORATIONS & FOCUS TRACKS', tone: 'heading' },
            ...trackLines,
            {
              text: `Visual archive includes ${content.gallery.frames.length} curated frames in Gallery.`,
              tone: 'accent',
              scrollTarget: 'gallery',
            },
            {
              text: 'Additional standalone project entries can be added anytime.',
              tone: 'muted',
            },
          ];
        }

        case 'gallery':
          return [
            { text: 'GALLERY ARCHIVE', tone: 'heading' },
            {
              text: `Explore ${content.gallery.frames.length} curated visual frames (${content.gallery.frames.map((f) => f.title).join(', ')}).`,
              tone: 'default',
            },
            {
              text: 'Jump to Gallery section (#gallery)',
              tone: 'accent',
              scrollTarget: 'gallery',
            },
          ];

        case 'achievements':
          return [
            { text: 'MILESTONES & ACHIEVEMENTS', tone: 'heading' },
            ...content.achievements.items.map((item) => ({
              text: `[${item.year}] ${item.title} — ${item.description}`,
              tone: 'default' as LineTone,
            })),
          ];

        case 'contact': {
          const socialLines: OutputLine[] = content.contact.socialChannels.map(
            (channel) => ({
              text: `${channel.name}: ${channel.handle}`,
              tone: channel.url ? 'accent' : 'default',
              href: channel.url,
            }),
          );
          return [
            { text: 'DIRECT CONTACT CHANNELS', tone: 'heading' },
            {
              text: `Email: ${content.contact.email}`,
              tone: 'accent',
              href: `mailto:${content.contact.email}`,
            },
            {
              text: `Phone: ${content.contact.phone}`,
              tone: 'accent',
              href: `tel:${content.contact.phone}`,
            },
            {
              text: `Place: ${content.contact.location}`,
              tone: 'default',
            },
            ...socialLines,
            {
              text: 'Open Contact form section (#contact)',
              tone: 'muted',
              scrollTarget: 'contact',
            },
          ];
        }

        case 'social':
          return [
            { text: 'SOCIAL & CURATED BOARDS', tone: 'heading' },
            ...content.contact.socialChannels.map((channel) => ({
              text: `${channel.name.padEnd(14, ' ')} — ${channel.url || channel.handle}`,
              tone: (channel.url ? 'accent' : 'default') as LineTone,
              href: channel.url,
            })),
          ];

        case 'date': {
          const formattedDate = new Date().toLocaleDateString(undefined, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });
          return [{ text: `Current Date: ${formattedDate}`, tone: 'accent' }];
        }

        case 'time': {
          const formattedTime = new Date().toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });
          return [{ text: `Current Local Time: ${formattedTime}`, tone: 'accent' }];
        }

        case 'whoami':
          return [
            {
              text: `${content.hero.firstName} ${content.hero.lastName} (${content.brandWordmark})`,
              tone: 'heading',
            },
            {
              text: `${content.hero.kicker} — ${content.hero.taglineLead} ${content.hero.taglineHighlight}`,
              tone: 'accent',
            },
          ];

        case 'exit':
          return [
            {
              text: 'Terminal session remains ready. Feel free to keep exploring the portfolio sections below or above.',
              tone: 'accent',
            },
            {
              text: 'Return to top (#home)',
              tone: 'muted',
              scrollTarget: 'home',
            },
          ];

        default: {
          const closeMatch = COMMAND_LIST.find(
            (item) =>
              item.name.startsWith(cmd.slice(0, 2)) ||
              cmd.includes(item.name) ||
              item.name.includes(cmd),
          );
          return [
            {
              text: `Command not recognized: "${rawCommand.trim()}". Type 'help' to see all supported commands.`,
              tone: 'error',
            },
            ...(closeMatch
              ? [
                  {
                    text: `Did you mean '${closeMatch.name}'?`,
                    tone: 'muted' as LineTone,
                  },
                ]
              : []),
          ];
        }
      }
    },
    [content],
  );

  const runCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      const normalized = trimmed.toLowerCase();
      setCommandHistory((prev) =>
        prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed],
      );
      setHistoryIndex(-1);
      setDraftBeforeHistory('');
      setInputValue('');

      if (normalized === 'clear') {
        setEntries([]);
        return;
      }

      const outputLines = buildCommandOutput(trimmed);
      setEntries((prev) => [
        ...prev,
        {
          id: createUid(),
          command: trimmed,
          lines: outputLines,
        },
      ]);
    },
    [buildCommandOutput],
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(inputValue);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      if (historyIndex === -1) {
        setDraftBeforeHistory(inputValue);
        const nextIdx = commandHistory.length - 1;
        setHistoryIndex(nextIdx);
        setInputValue(commandHistory[nextIdx]);
      } else if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInputValue(commandHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex < commandHistory.length - 1) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInputValue(commandHistory[nextIdx]);
      } else {
        setHistoryIndex(-1);
        setInputValue(draftBeforeHistory);
      }
    } else if (e.key === 'Tab' && inlineSuggestion) {
      e.preventDefault();
      setInputValue(inlineSuggestion);
    }
  };

  const handleResetTerminal = () => {
    setEntries([]);
    setInputValue('');
    setHistoryIndex(-1);
    setDraftBeforeHistory('');
    setWelcomeRunKey((prev) => prev + 1);
    inputRef.current?.focus();
  };

  const getToneClass = (tone?: LineTone) => {
    switch (tone) {
      case 'heading':
        return 'font-semibold tracking-[0.14em] text-[#00FF88]';
      case 'accent':
        return 'text-[#69F0AE]';
      case 'muted':
        return 'text-slate-400';
      case 'error':
        return 'text-rose-400';
      default:
        return 'text-[#E6F4EA]/90';
    }
  };

  return (
    <section
      id="terminal"
      aria-label="Interactive Portfolio Terminal"
      className="relative border-t border-border/60 bg-transparent px-4 py-28 sm:px-6 md:py-32"
    >
      <div className="mx-auto max-w-5xl">
        <div className="reveal">
          <p className="mb-6 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.35em] text-cyber">
            <span className="tabular-nums">CLI</span>
            <span className="h-px w-12 bg-cyber/60" aria-hidden="true" />
            <span>My Terminal</span>
          </p>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-3xl font-extrabold leading-tight tracking-wide text-balance sm:text-4xl md:text-5xl lg:text-6xl">
                Interactive{' '}
                <span className="text-cyber-gradient">command shell.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-base font-light tracking-wide text-muted-foreground md:text-lg">
                Query portfolio skills, milestones, gallery frames, and contact details directly from the command line.
              </p>
            </div>
          </div>
        </div>

        {/* Dark Charcoal & Deep Black Futuristic Terminal Window */}
        <div
          onClick={() => inputRef.current?.focus()}
          className="reveal mt-12 overflow-hidden rounded-2xl border border-[#00FF88]/30 bg-[#050505]/95 shadow-[0_0_52px_-16px_rgba(0,255,136,0.28)] backdrop-blur-xl transition-shadow duration-300 focus-within:border-[#00FF88]/65 focus-within:shadow-[0_0_64px_-12px_rgba(0,255,136,0.38)]"
        >
          {/* Terminal Window Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#00FF88]/20 bg-[#0D100E] px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
              </div>
              <span className="truncate font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#E6F4EA]">
                ATHIFEE TERMINAL
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#00FF88]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#00FF88] shadow-[0_0_10px_#00FF88]"
                />
                <span className="whitespace-nowrap">SYSTEM ONLINE</span>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-slate-400 whitespace-nowrap">
                v1.0.0
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleResetTerminal();
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#00FF88]/30 bg-[#070B08] px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#00FF88] transition-colors hover:border-[#00FF88] hover:bg-[#00FF88]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00FF88] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Terminal Scrollable Output */}
          <div
            ref={scrollContainerRef}
            className="max-h-[430px] min-h-[300px] space-y-4 overflow-y-auto overflow-x-hidden bg-[#050505] px-4 py-5 font-mono text-xs leading-relaxed sm:px-6 sm:py-6 sm:text-sm"
          >
            {/* Welcome Boot Sequence */}
            <div className="space-y-1.5 border-b border-[#00FF88]/15 pb-4">
              {typedWelcomeLines.map((line, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? 'font-semibold text-[#00FF88]'
                      : index === WELCOME_LINES.length - 1
                        ? 'text-[#69F0AE]'
                        : 'text-[#E6F4EA]/85'
                  }
                >
                  <span className="mr-2 text-[#00FF88]/70" aria-hidden="true">
                    &gt;
                  </span>
                  <span className="break-words">{line}</span>
                  {!welcomeComplete && index === typedWelcomeLines.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="ml-1 inline-block h-4 w-2 animate-pulse bg-[#00FF88] align-middle"
                    />
                  )}
                </p>
              ))}
            </div>

            {/* Executed Command History Output */}
            {entries.map((entry) => (
              <div key={entry.id} className="animate-rise space-y-2">
                {entry.command && (
                  <div className="flex flex-wrap items-center gap-2 text-[#00FF88]">
                    <span className="select-none text-[#00FF88]/80">
                      visitor@athifee:~$
                    </span>
                    <span className="break-all font-medium text-white">
                      {entry.command}
                    </span>
                  </div>
                )}

                <div className="space-y-1.5 pl-2 sm:pl-4">
                  {entry.lines.map((line, idx) => (
                    <div key={idx} className="break-words whitespace-pre-wrap">
                      {line.href ? (
                        <a
                          href={line.href}
                          target={line.href.startsWith('http') ? '_blank' : undefined}
                          rel={
                            line.href.startsWith('http')
                              ? 'noopener noreferrer'
                              : undefined
                          }
                          onClick={(e) => e.stopPropagation()}
                          className={`inline-flex items-center gap-1.5 underline decoration-[#00FF88]/40 underline-offset-4 transition-colors hover:text-[#00FF88] ${getToneClass(line.tone)}`}
                        >
                          <span>{line.text}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : line.scrollTarget ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            scrollToPortfolioSection(line.scrollTarget!);
                          }}
                          className={`inline-flex items-center gap-1.5 underline decoration-[#00FF88]/40 underline-offset-4 transition-colors hover:text-[#00FF88] ${getToneClass(line.tone)}`}
                        >
                          <span>{line.text}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      ) : (
                        <p className={getToneClass(line.tone)}>{line.text}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Command Prompt */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#00FF88]/20 bg-[#080B09] px-4 py-3 sm:px-6"
          >
            <div className="flex items-center gap-2.5 font-mono text-xs sm:text-sm">
              <label
                htmlFor="portfolio-terminal-input"
                className="shrink-0 select-none text-[#00FF88]"
              >
                visitor@athifee:~$
              </label>

              <div className="relative flex min-w-0 flex-1 items-center">
                <input
                  id="portfolio-terminal-input"
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    setHistoryIndex(-1);
                  }}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  placeholder="Type a command (e.g. help)"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-label="Terminal command input"
                  className="min-h-[44px] w-full min-w-0 bg-transparent pr-10 font-mono text-sm text-[#E6F4EA] placeholder:text-slate-500 focus:placeholder:text-transparent focus:outline-none"
                />

                {!inputValue && isInputFocused && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 h-4 w-2 animate-pulse bg-[#00FF88]"
                  />
                )}

                {inlineSuggestion && (
                  <button
                    type="button"
                    onClick={() => setInputValue(inlineSuggestion)}
                    className="hidden shrink-0 rounded border border-[#00FF88]/30 bg-[#0D1610] px-2 py-0.5 font-mono text-[11px] text-[#00FF88]/80 hover:text-[#00FF88] sm:inline-flex"
                  >
                    Tab: {inlineSuggestion}
                  </button>
                )}
              </div>

              <button
                type="submit"
                aria-label="Execute command"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[#00FF88]/40 bg-[#00FF88]/12 px-3 py-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#00FF88] transition-colors hover:bg-[#00FF88] hover:text-[#040705] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00FF88] whitespace-nowrap"
              >
                <span className="hidden sm:inline">Run</span>
                <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Command Suggestions Strip */}
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="mr-1 shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                Commands:
              </span>
              {QUICK_COMMANDS.map((cmdName) => (
                <button
                  key={cmdName}
                  type="button"
                  onClick={() => {
                    runCommand(cmdName);
                    inputRef.current?.focus();
                  }}
                  className="min-h-[32px] shrink-0 whitespace-nowrap rounded-md border border-[#00FF88]/25 bg-[#0A110C] px-2.5 py-1 font-mono text-[11px] text-[#69F0AE] transition-colors hover:border-[#00FF88]/70 hover:bg-[#00FF88]/15 hover:text-[#00FF88] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#00FF88]"
                >
                  {cmdName}
                </button>
              ))}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
