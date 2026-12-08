import { useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  FileWarning,
  Hash,
  KeyRound,
  Lock,
  MailWarning,
  Network,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  CYBER_CHALLENGES,
  NETWORK_CONCEPTS,
  PHISHING_SCENARIOS,
  QUIZ_QUESTIONS,
  type NetworkConceptId,
} from '../data/cyberLabData';
import {
  TOTAL_LAB_COUNT,
  useCyberLabProgress,
  type LabModuleId,
} from '../hooks/useCyberLabProgress';

const LAB_TABS: { id: LabModuleId; label: string }[] = [
  { id: 'password', label: '01 · Password' },
  { id: 'encryption', label: '02 · Encoding' },
  { id: 'hash', label: '03 · SHA-256' },
  { id: 'phishing', label: '04 · Phishing' },
  { id: 'quiz', label: '05 · Quiz' },
  { id: 'challenges', label: '06 · Challenges' },
];

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeUtf8Base64(base64: string): string {
  const binary = atob(base64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function NetworkIllustration({ id }: { id: NetworkConceptId }) {
  switch (id) {
    case 'firewall':
      return (
        <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
          <circle cx="18" cy="24" r="6" fill="none" stroke="#8BA395" strokeWidth="1.5" />
          <line x1="24" y1="24" x2="50" y2="24" stroke="#00FF88" strokeWidth="1.5" strokeDasharray="3 3" />
          <rect x="54" y="6" width="12" height="36" rx="2" fill="rgba(0,255,136,0.14)" stroke="#00FF88" strokeWidth="1.5" />
          <line x1="60" y1="12" x2="60" y2="36" stroke="#00FF88" strokeWidth="1.2" />
          <line x1="66" y1="24" x2="96" y2="24" stroke="#00FF88" strokeWidth="1.5" />
          <rect x="96" y="16" width="14" height="16" rx="2" fill="none" stroke="#69F0AE" strokeWidth="1.5" />
        </svg>
      );
    case 'vpn':
      return (
        <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
          <rect x="10" y="16" width="18" height="16" rx="3" fill="none" stroke="#69F0AE" strokeWidth="1.5" />
          <rect x="34" y="12" width="52" height="24" rx="12" fill="rgba(0,255,136,0.1)" stroke="#00FF88" strokeWidth="1.5" />
          <line x1="40" y1="24" x2="80" y2="24" stroke="#00FF88" strokeWidth="1.8" />
          <rect x="92" y="16" width="18" height="16" rx="3" fill="none" stroke="#69F0AE" strokeWidth="1.5" />
        </svg>
      );
    case 'dns':
      return (
        <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
          <rect x="8" y="14" width="34" height="20" rx="3" fill="none" stroke="#8BA395" strokeWidth="1.4" />
          <text x="25" y="27" textAnchor="middle" fill="#E6F4EA" fontSize="8" fontFamily="monospace">.com</text>
          <path d="M44 24 L74 24 M69 19 L74 24 L69 29" fill="none" stroke="#00FF88" strokeWidth="1.6" />
          <rect x="78" y="14" width="34" height="20" rx="3" fill="rgba(0,255,136,0.12)" stroke="#00FF88" strokeWidth="1.4" />
          <text x="95" y="27" textAnchor="middle" fill="#00FF88" fontSize="8" fontFamily="monospace">IP</text>
        </svg>
      );
    case 'https':
      return (
        <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
          <rect x="46" y="20" width="28" height="20" rx="3" fill="rgba(0,255,136,0.14)" stroke="#00FF88" strokeWidth="1.6" />
          <path d="M52 20 V14 A8 8 0 0 1 68 14 V20" fill="none" stroke="#69F0AE" strokeWidth="1.6" />
          <circle cx="60" cy="30" r="2.5" fill="#00FF88" />
          <line x1="16" y1="30" x2="42" y2="30" stroke="#00FF88" strokeWidth="1.3" strokeDasharray="3 3" />
          <line x1="78" y1="30" x2="104" y2="30" stroke="#00FF88" strokeWidth="1.3" strokeDasharray="3 3" />
        </svg>
      );
    case 'ip':
      return (
        <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
          <circle cx="24" cy="24" r="9" fill="rgba(0,255,136,0.12)" stroke="#00FF88" strokeWidth="1.4" />
          <circle cx="60" cy="14" r="6" fill="none" stroke="#69F0AE" strokeWidth="1.4" />
          <circle cx="60" cy="34" r="6" fill="none" stroke="#69F0AE" strokeWidth="1.4" />
          <circle cx="96" cy="24" r="9" fill="rgba(0,255,136,0.12)" stroke="#00FF88" strokeWidth="1.4" />
          <line x1="33" y1="21" x2="54" y2="15" stroke="#00FF88" strokeWidth="1.2" />
          <line x1="33" y1="27" x2="54" y2="33" stroke="#00FF88" strokeWidth="1.2" />
          <line x1="66" y1="15" x2="87" y2="21" stroke="#00FF88" strokeWidth="1.2" />
          <line x1="66" y1="33" x2="87" y2="27" stroke="#00FF88" strokeWidth="1.2" />
        </svg>
      );
    case '2fa':
      return (
        <svg viewBox="0 0 120 48" className="h-12 w-full" aria-hidden="true">
          <rect x="20" y="14" width="24" height="20" rx="3" fill="none" stroke="#69F0AE" strokeWidth="1.4" />
          <text x="32" y="27" textAnchor="middle" fill="#E6F4EA" fontSize="8" fontFamily="monospace">PW</text>
          <text x="60" y="28" textAnchor="middle" fill="#00FF88" fontSize="12" fontFamily="monospace">+</text>
          <rect x="76" y="10" width="22" height="28" rx="3" fill="rgba(0,255,136,0.14)" stroke="#00FF88" strokeWidth="1.5" />
          <text x="87" y="27" textAnchor="middle" fill="#00FF88" fontSize="7" fontFamily="monospace">2FA</text>
        </svg>
      );
  }
}

export function CyberLabSection() {
  const {
    progress,
    completedCount,
    displayedCompleted,
    skillLevel,
    markLabCompleted,
    recordQuizResult,
    recordChallengeSolved,
    recordNetworkConcept,
    resetProgress,
  } = useCyberLabProgress();

  const [activeTab, setActiveTab] = useState<LabModuleId>('password');

  // 1. Password Lab state (strictly local memory, never stored or logged)
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // 2. Encoding Lab state
  const [codecInput, setCodecInput] = useState('');
  const [codecOutput, setCodecOutput] = useState('');
  const [codecError, setCodecError] = useState('');
  const [codecCopied, setCodecCopied] = useState(false);

  // 3. SHA-256 Hash Generator state
  const [hashInput, setHashInput] = useState('');
  const [hashOutput, setHashOutput] = useState('');
  const [hashError, setHashError] = useState('');
  const [hashCopied, setHashCopied] = useState(false);

  // 4. Phishing Lab state
  const [phishIndex, setPhishIndex] = useState(0);
  const [phishAnswers, setPhishAnswers] = useState<Record<string, string>>({});

  // 5. Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  // 6. Challenges state
  const [challengeSelections, setChallengeSelections] = useState<Record<string, number>>({});

  // 7. Network Concepts accordion state
  const [expandedNetworkId, setExpandedNetworkId] = useState<NetworkConceptId | null>(null);

  // Password Strength Evaluation (purely local)
  const passwordAnalysis = useMemo(() => {
    const val = passwordInput;
    const hasLower = /[a-z]/.test(val);
    const hasUpper = /[A-Z]/.test(val);
    const hasDigit = /\d/.test(val);
    const hasSymbol = /[^A-Za-z0-9]/.test(val);
    const hasLength12 = val.length >= 12;
    const hasLength16 = val.length >= 16;
    const lowerVal = val.toLowerCase();
    const hasCommonPattern =
      /(password|1234|qwerty|admin|letmein|welcome|abc123)/.test(lowerVal) ||
      /(.)\1{3,}/.test(val);

    let score = 0;
    if (val.length >= 8) score += 1;
    if (hasLength12) score += 2;
    if (hasLength16) score += 1;
    if (hasLower) score += 1;
    if (hasUpper) score += 1;
    if (hasDigit) score += 1;
    if (hasSymbol) score += 2;
    if (hasCommonPattern && val.length > 0) score = Math.max(0, score - 3);

    let label = 'Enter Password';
    let pct = 0;
    let barColor = 'bg-slate-600';
    let textColor = 'text-slate-400';

    if (val.length > 0) {
      if (score <= 2) {
        label = 'Weak';
        pct = 25;
        barColor = 'bg-rose-500';
        textColor = 'text-rose-400';
      } else if (score <= 4) {
        label = 'Fair';
        pct = 50;
        barColor = 'bg-amber-400';
        textColor = 'text-amber-300';
      } else if (score <= 6) {
        label = 'Strong';
        pct = 78;
        barColor = 'bg-[#34D399]';
        textColor = 'text-[#69F0AE]';
      } else {
        label = 'Very Strong';
        pct = 100;
        barColor = 'bg-[#00FF88]';
        textColor = 'text-[#00FF88]';
      }
    }

    const suggestions: string[] = [];
    if (val.length > 0) {
      if (!hasLength12) suggestions.push('Increase length to at least 12–16 characters (or 4 unrelated words).');
      if (!hasUpper) suggestions.push('Mix in uppercase letters for higher character variety.');
      if (!hasLower) suggestions.push('Include lowercase letters.');
      if (!hasDigit) suggestions.push('Add numbers that do not form dates or sequences.');
      if (!hasSymbol) suggestions.push('Include special symbols (e.g., ! @ # % ^ &).');
      if (hasCommonPattern) suggestions.push('Avoid predictable dictionary words, "1234", or repeated characters.');
      if (suggestions.length === 0) {
        suggestions.push('Strong composition! Store unique credentials per account in a reputable password manager and pair with 2FA.');
      }
    }

    return {
      hasLower,
      hasUpper,
      hasDigit,
      hasSymbol,
      hasLength12,
      hasCommonPattern,
      label,
      pct,
      barColor,
      textColor,
      suggestions,
    };
  }, [passwordInput]);

  const handlePasswordChange = (val: string) => {
    setPasswordInput(val);
    if (val.length >= 4) {
      markLabCompleted('password');
    }
  };

  // Base64 Encode / Decode
  const handleEncodeBase64 = () => {
    setCodecError('');
    if (!codecInput) {
      setCodecOutput('');
      return;
    }
    try {
      setCodecOutput(encodeUtf8Base64(codecInput));
      markLabCompleted('encryption');
    } catch {
      setCodecError('Unable to encode the provided characters.');
    }
  };

  const handleDecodeBase64 = () => {
    setCodecError('');
    if (!codecInput.trim()) {
      setCodecOutput('');
      return;
    }
    try {
      setCodecOutput(decodeUtf8Base64(codecInput));
      markLabCompleted('encryption');
    } catch {
      setCodecError('Input is not valid Base64 text. Verify padding (=) and characters.');
      setCodecOutput('');
    }
  };

  const handleCopyText = async (
    value: string,
    setFlag: (v: boolean) => void,
  ) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setFlag(true);
      window.setTimeout(() => setFlag(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  // SHA-256 via Web Crypto API
  const handleGenerateSha256 = async () => {
    setHashError('');
    if (!hashInput) {
      setHashOutput('');
      return;
    }
    if (!window.crypto?.subtle) {
      setHashError('Web Crypto API is unavailable in this browser context.');
      return;
    }
    try {
      const encoded = new TextEncoder().encode(hashInput);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      setHashOutput(hex);
      markLabCompleted('hash');
    } catch {
      setHashError('Failed to compute SHA-256 digest.');
    }
  };

  // Phishing Lab handlers
  const activeScenario = PHISHING_SCENARIOS[phishIndex];
  const selectedPhishOption = phishAnswers[activeScenario.id];

  const handleSelectPhishOption = (optionId: string) => {
    const next = { ...phishAnswers, [activeScenario.id]: optionId };
    setPhishAnswers(next);
    if (Object.keys(next).length >= PHISHING_SCENARIOS.length) {
      markLabCompleted('phishing');
    }
  };

  // Quiz handlers
  const activeQuizQ = QUIZ_QUESTIONS[quizIndex];
  const selectedQuizOption = quizAnswers[activeQuizQ.id];
  const currentQuizScore = useMemo(
    () =>
      QUIZ_QUESTIONS.reduce(
        (acc, q) => (quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
        0,
      ),
    [quizAnswers],
  );

  const handleSelectQuizOption = (idx: number) => {
    if (quizAnswers[activeQuizQ.id] !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [activeQuizQ.id]: idx }));
  };

  const handleNextQuizQuestion = () => {
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizIndex((prev) => prev + 1);
    } else {
      setQuizFinished(true);
      recordQuizResult(currentQuizScore);
    }
  };

  const handleRestartQuiz = () => {
    setQuizIndex(0);
    setQuizAnswers({});
    setQuizFinished(false);
  };

  // Challenge handler
  const handleSelectChallenge = (challengeId: string, optionIdx: number, correctIdx: number, points: number) => {
    if (challengeSelections[challengeId] !== undefined) return;
    setChallengeSelections((prev) => ({ ...prev, [challengeId]: optionIdx }));
    if (optionIdx === correctIdx) {
      recordChallengeSolved(challengeId, points);
    }
  };

  const completionPct = Math.round((displayedCompleted / TOTAL_LAB_COUNT) * 100);

  const badges = [
    {
      id: 'first',
      title: 'First Signal',
      desc: 'Complete 1st lab',
      unlocked: completedCount >= 1,
    },
    {
      id: 'crypto',
      title: 'Hash & Codec',
      desc: 'Encoding + SHA-256',
      unlocked:
        progress.completedLabs.includes('encryption') &&
        progress.completedLabs.includes('hash'),
    },
    {
      id: 'phish',
      title: 'Phish Spotter',
      desc: 'Finish Phishing Lab',
      unlocked: progress.completedLabs.includes('phishing'),
    },
    {
      id: 'quiz',
      title: 'Quiz Guardian',
      desc: 'Score 7+ / 10 in Quiz',
      unlocked: progress.quizBestScore >= 7,
    },
    {
      id: 'challenge',
      title: 'Challenge Victor',
      desc: 'Solve all 5 challenges',
      unlocked: progress.completedChallengeIds.length >= 5,
    },
    {
      id: 'master',
      title: 'Lab Explorer',
      desc: 'Complete all 36 labs',
      unlocked: displayedCompleted >= TOTAL_LAB_COUNT,
    },
  ];

  return (
    <section
      id="cyber-lab"
      aria-label="Cyber Lab"
      className="relative border-t border-border/60 bg-transparent px-4 py-28 sm:px-6 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="reveal max-w-3xl">
          <p className="mb-6 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.35em] text-cyber">
            <span className="tabular-nums">LAB</span>
            <span className="h-px w-12 bg-cyber/60" aria-hidden="true" />
            <span>Cyber Lab</span>
          </p>
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-wide text-balance sm:text-4xl md:text-5xl lg:text-6xl">
            CYBER <span className="text-cyber-gradient">LAB</span>
          </h2>
          <p className="mt-4 font-mono text-sm uppercase tracking-[0.26em] text-[#00FF88]">
            “EXPLORE. EXPERIMENT. LEARN.”
          </p>
          <p className="mt-4 text-base font-light tracking-wide text-muted-foreground md:text-xl">
            An interactive digital laboratory for exploring cybersecurity and ethical hacking concepts.
          </p>
        </div>

        {/* 2. LAB DASHBOARD — 4 Stat Cards */}
        <div className="reveal mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="glass-panel rounded-2xl border border-[#00FF88]/25 bg-[#050505]/90 p-5 transition-all hover:border-[#00FF88]/55">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Total Labs
            </p>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#E6F4EA] md:text-4xl">
              {String(TOTAL_LAB_COUNT).padStart(2, '0')}
            </p>
          </div>

          <div className="glass-panel rounded-2xl border border-[#00FF88]/25 bg-[#050505]/90 p-5 transition-all hover:border-[#00FF88]/55">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Completed
            </p>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#00FF88] md:text-4xl">
              {String(displayedCompleted).padStart(2, '0')}
            </p>
          </div>

          <div className="glass-panel rounded-2xl border border-[#00FF88]/25 bg-[#050505]/90 p-5 transition-all hover:border-[#00FF88]/55">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Skill Level
            </p>
            <p className="mt-3 font-mono text-2xl font-bold text-[#69F0AE] md:text-3xl">
              {skillLevel}
            </p>
          </div>

          <div className="glass-panel rounded-2xl border border-[#00FF88]/25 bg-[#050505]/90 p-5 transition-all hover:border-[#00FF88]/55">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Status
            </p>
            <div className="mt-3 flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#00FF88] shadow-[0_0_12px_#00FF88]"
              />
              <p className="font-mono text-2xl font-bold tracking-wider text-[#00FF88] md:text-3xl">
                ONLINE
              </p>
            </div>
          </div>
        </div>

        {/* 10. PROGRESS SYSTEM & BADGES BAR */}
        <div className="reveal glass-panel mt-5 rounded-2xl border border-[#00FF88]/20 bg-[#050505]/90 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-muted-foreground">
              <span className="text-[#E6F4EA]">
                Progress: <strong className="tabular-nums text-[#00FF88]">{completionPct}%</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Challenges:{' '}
                <strong className="tabular-nums text-[#69F0AE]">
                  {progress.completedChallengeIds.length} / {CYBER_CHALLENGES.length}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Points:{' '}
                <strong className="tabular-nums text-[#00FF88]">
                  {progress.challengePoints} / 100
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Quiz Best:{' '}
                <strong className="tabular-nums text-[#69F0AE]">
                  {progress.quizBestScore} / {QUIZ_QUESTIONS.length}
                </strong>
              </span>
            </div>

            <button
              type="button"
              onClick={resetProgress}
              className="inline-flex min-h-[38px] items-center gap-2 self-start rounded-lg border border-white/15 bg-[#0A110C] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:border-rose-400/50 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00FF88] md:self-auto whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Progress</span>
            </button>
          </div>

          <div
            role="progressbar"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Cyber Lab overall progress"
            className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10"
          >
            <div
              style={{ width: `${completionPct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-[#00FF88] transition-all duration-500"
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border px-3 py-2.5 transition-colors ${
                  badge.unlocked
                    ? 'border-[#00FF88]/45 bg-[#00FF88]/10 text-[#E6F4EA]'
                    : 'border-white/10 bg-[#080C09] text-muted-foreground/65'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold">
                  {badge.unlocked ? (
                    <Award className="h-3.5 w-3.5 shrink-0 text-[#00FF88]" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                  )}
                  <span className="truncate">{badge.title}</span>
                </div>
                <p className="mt-1 font-sans text-[11px] opacity-80">{badge.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* INTERACTIVE LAB WORKBENCH */}
        <div className="reveal mt-8 overflow-hidden rounded-2xl border border-[#00FF88]/30 bg-[#050505]/95 shadow-[0_0_52px_-16px_rgba(0,255,136,0.22)] backdrop-blur-xl">
          {/* Lab Module Selector Toolbar */}
          <div
            role="tablist"
            aria-label="Cyber Lab interactive modules"
            className="glass-toolbar flex items-center gap-1.5 overflow-x-auto border-b border-[#00FF88]/20 px-4 py-3"
          >
            {LAB_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const isDone = progress.completedLabs.includes(tab.id);
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00FF88] whitespace-nowrap ${
                    isActive
                      ? 'bg-[#00FF88] font-semibold text-[#030604]'
                      : 'border border-white/10 bg-[#0A100C] text-muted-foreground hover:border-[#00FF88]/45 hover:text-[#00FF88]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isDone && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#030604]' : 'text-[#00FF88]'}`}
                      aria-label="Completed"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-6 sm:p-8">
            {/* TAB 1: PASSWORD SECURITY LAB */}
            {activeTab === 'password' && (
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
                <div>
                  <div className="flex items-center gap-3">
                    <KeyRound className="h-5 w-5 text-[#00FF88]" aria-hidden="true" />
                    <h3 className="font-display text-2xl font-bold text-foreground">
                      Password Strength Analyzer
                    </h3>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Test password patterns locally in your browser. Nothing entered here is ever stored, transmitted, or logged.
                  </p>

                  <div className="mt-6">
                    <label
                      htmlFor="lab-password-input"
                      className="block font-mono text-xs uppercase tracking-[0.2em] text-[#69F0AE]"
                    >
                      Test Password Input (Local Only)
                    </label>
                    <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#00FF88]/30 bg-[#0A100C] px-4 py-1 focus-within:border-[#00FF88]">
                      <input
                        id="lab-password-input"
                        type={showPassword ? 'text' : 'password'}
                        value={passwordInput}
                        onChange={(e) => handlePasswordChange(e.target.value)}
                        placeholder="Type a fictional password to analyze..."
                        autoComplete="off"
                        spellCheck={false}
                        className="min-h-[44px] w-full min-w-0 bg-transparent font-mono text-sm text-foreground placeholder:text-slate-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-[#00FF88]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                      {passwordInput && (
                        <button
                          type="button"
                          onClick={() => setPasswordInput('')}
                          className="shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground hover:text-[#00FF88]"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Strength Indicator */}
                  <div className="mt-6 rounded-xl border border-white/10 bg-[#090D0A] p-4">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="uppercase tracking-[0.18em] text-muted-foreground">
                        Strength Rating
                      </span>
                      <span className={`font-semibold uppercase tracking-[0.16em] ${passwordAnalysis.textColor}`}>
                        {passwordAnalysis.label}
                      </span>
                    </div>
                    <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        style={{ width: `${passwordAnalysis.pct}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${passwordAnalysis.barColor}`}
                      />
                    </div>
                    <p className="mt-3 font-mono text-xs tabular-nums text-muted-foreground">
                      Length: {passwordInput.length} characters
                    </p>
                  </div>

                  {passwordAnalysis.suggestions.length > 0 && (
                    <div className="mt-5 space-y-2 rounded-xl border border-[#00FF88]/20 bg-[#08100B] p-4">
                      <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#00FF88]">
                        How to Improve Security
                      </p>
                      <ul className="space-y-1.5 text-sm text-foreground/85">
                        {passwordAnalysis.suggestions.map((tip) => (
                          <li key={tip} className="flex items-start gap-2">
                            <span className="mt-1 text-[#00FF88]" aria-hidden="true">›</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Security Checklist */}
                <div className="rounded-xl border border-white/10 bg-[#080C09] p-5">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#00FF88]">
                    Security Checklist
                  </p>
                  <ul className="mt-4 space-y-3 text-sm">
                    {[
                      { label: 'At least 12 characters long', ok: passwordAnalysis.hasLength12 },
                      { label: 'Contains lowercase letters (a-z)', ok: passwordAnalysis.hasLower },
                      { label: 'Contains uppercase letters (A-Z)', ok: passwordAnalysis.hasUpper },
                      { label: 'Contains numbers (0-9)', ok: passwordAnalysis.hasDigit },
                      { label: 'Contains special symbols (!@#$)', ok: passwordAnalysis.hasSymbol },
                      {
                        label: 'Free of common words / sequences',
                        ok: passwordInput.length > 0 && !passwordAnalysis.hasCommonPattern,
                      },
                    ].map((item) => (
                      <li
                        key={item.label}
                        className={`flex items-center gap-3 ${
                          item.ok ? 'text-[#E6F4EA]' : 'text-muted-foreground'
                        }`}
                      >
                        {item.ok ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00FF88]" aria-hidden="true" />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 rounded-full border border-white/25"
                          />
                        )}
                        <span>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 2: ENCRYPTION / BASE64 LAB */}
            {activeTab === 'encryption' && (
              <div>
                <div className="flex items-center gap-3">
                  <Lock className="h-5 w-5 text-[#00FF88]" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-bold text-foreground">
                    Base64 Encoding & Decoding Lab
                  </h3>
                </div>

                <div className="mt-4 rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-sm text-amber-100">
                  <strong className="font-mono uppercase tracking-wider text-amber-300">
                    Important Distinction:{' '}
                  </strong>
                  Base64 is <strong>encoding</strong> (reformatting text so systems can transmit it cleanly), <strong>NOT encryption</strong>. Anyone can reverse Base64 without a secret key—never use Base64 to protect secrets.
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lab-codec-input"
                      className="block font-mono text-xs uppercase tracking-[0.2em] text-[#69F0AE]"
                    >
                      Source Text or Base64 Input
                    </label>
                    <textarea
                      id="lab-codec-input"
                      rows={5}
                      value={codecInput}
                      onChange={(e) => setCodecInput(e.target.value)}
                      placeholder="Enter text to encode or Base64 string to decode..."
                      className="mt-2 w-full rounded-xl border border-[#00FF88]/30 bg-[#0A100C] p-3.5 font-mono text-sm text-foreground placeholder:text-slate-500 focus:border-[#00FF88] focus:outline-none"
                    />
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={handleEncodeBase64}
                        className="btn-hacker-primary !min-h-[40px] !px-5 !py-2"
                      >
                        Encode Base64
                      </button>
                      <button
                        type="button"
                        onClick={handleDecodeBase64}
                        className="btn-hacker-outline !min-h-[40px] !px-5 !py-2"
                      >
                        Decode Base64
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCodecInput('');
                          setCodecOutput('');
                          setCodecError('');
                        }}
                        className="btn-hacker-outline !min-h-[40px] !px-4 !py-2"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#69F0AE]">
                        Transformed Output
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(codecOutput, setCodecCopied)}
                        disabled={!codecOutput}
                        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#00FF88]/30 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#00FF88] transition-colors hover:bg-[#00FF88]/10 disabled:opacity-40"
                      >
                        {codecCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy Result</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-2 min-h-[136px] break-all rounded-xl border border-white/15 bg-[#080C09] p-3.5 font-mono text-sm text-[#E6F4EA]">
                      {codecError ? (
                        <span className="text-rose-400">{codecError}</span>
                      ) : codecOutput ? (
                        codecOutput
                      ) : (
                        <span className="text-slate-500">Output will appear here...</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SHA-256 HASH GENERATOR */}
            {activeTab === 'hash' && (
              <div>
                <div className="flex items-center gap-3">
                  <Hash className="h-5 w-5 text-[#00FF88]" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-bold text-foreground">
                    SHA-256 Cryptographic Hash Generator
                  </h3>
                </div>
                <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                  Powered by your browser’s native Web Crypto API. Hashing converts any input into a fixed-length 256-bit fingerprint. It is strictly one-way—useful for verifying file integrity and checking data changes without revealing the source text.
                </p>

                <div className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="lab-hash-input"
                      className="block font-mono text-xs uppercase tracking-[0.2em] text-[#69F0AE]"
                    >
                      Input Message
                    </label>
                    <textarea
                      id="lab-hash-input"
                      rows={3}
                      value={hashInput}
                      onChange={(e) => setHashInput(e.target.value)}
                      placeholder="Type any sentence—notice how changing 1 letter completely changes the hash..."
                      className="mt-2 w-full rounded-xl border border-[#00FF88]/30 bg-[#0A100C] p-3.5 font-mono text-sm text-foreground placeholder:text-slate-500 focus:border-[#00FF88] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleGenerateSha256}
                      className="btn-hacker-primary !min-h-[42px] !px-5 !py-2"
                    >
                      Generate SHA-256
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyText(hashOutput, setHashCopied)}
                      disabled={!hashOutput}
                      className="btn-hacker-outline !min-h-[42px] !px-5 !py-2 disabled:opacity-40"
                    >
                      {hashCopied ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Copy Hash</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHashInput('');
                        setHashOutput('');
                        setHashError('');
                      }}
                      className="btn-hacker-outline !min-h-[42px] !px-4 !py-2"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/15 bg-[#080C09] p-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      SHA-256 Digest (64 Hex Characters)
                    </p>
                    <p className="mt-2 break-all font-mono text-xs text-[#00FF88] sm:text-sm">
                      {hashError ? (
                        <span className="text-rose-400">{hashError}</span>
                      ) : hashOutput ? (
                        hashOutput
                      ) : (
                        <span className="text-slate-500">Click Generate SHA-256 to compute digest...</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: PHISHING AWARENESS LAB */}
            {activeTab === 'phishing' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <MailWarning className="h-5 w-5 text-[#00FF88]" aria-hidden="true" />
                    <h3 className="font-display text-2xl font-bold text-foreground">
                      Phishing Awareness Lab (Fictional Samples)
                    </h3>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#69F0AE]">
                    Scenario {phishIndex + 1} / {PHISHING_SCENARIOS.length}
                  </span>
                </div>

                {/* Simulated Fictional Email Card */}
                <div className="mt-6 rounded-xl border border-[#00FF88]/25 bg-[#080C09] p-5">
                  <div className="space-y-1.5 border-b border-white/10 pb-4 font-mono text-xs">
                    <p className="text-muted-foreground">
                      From:{' '}
                      <span className="text-[#E6F4EA]">{activeScenario.senderName}</span>{' '}
                      <span className="text-amber-300">&lt;{activeScenario.senderEmail}&gt;</span>
                    </p>
                    <p className="text-muted-foreground">
                      Subject:{' '}
                      <span className="font-semibold text-white">{activeScenario.subject}</span>
                    </p>
                    {activeScenario.linkPreview && (
                      <p className="text-muted-foreground">
                        Link Hover Preview:{' '}
                        <span className="break-all text-rose-300">{activeScenario.linkPreview}</span>
                      </p>
                    )}
                    {activeScenario.attachment && (
                      <p className="flex items-center gap-1.5 text-muted-foreground">
                        <FileWarning className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                        <span>Attachment:</span>
                        <span className="text-amber-300">{activeScenario.attachment}</span>
                      </p>
                    )}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#E6F4EA]/90">
                    {activeScenario.body}
                  </p>
                </div>

                <p className="mt-6 font-medium text-foreground">{activeScenario.question}</p>

                <div className="mt-3 grid gap-2.5">
                  {activeScenario.options.map((opt) => {
                    const isPicked = selectedPhishOption === opt.id;
                    const isCorrect = opt.id === activeScenario.correctOptionId;
                    const revealed = selectedPhishOption !== undefined;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectPhishOption(opt.id)}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                          revealed
                            ? isCorrect
                              ? 'border-[#00FF88] bg-[#00FF88]/15 text-white'
                              : isPicked
                                ? 'border-rose-400 bg-rose-500/15 text-rose-100'
                                : 'border-white/10 bg-[#090D0A] text-muted-foreground'
                            : 'border-white/15 bg-[#090D0A] text-foreground hover:border-[#00FF88]/60 hover:bg-[#00FF88]/10'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {revealed && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00FF88]" aria-hidden="true" />
                        )}
                        {revealed && isPicked && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedPhishOption !== undefined && (
                  <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[#00FF88]/30 bg-[#07110A] p-4 sm:flex-row sm:items-center">
                    <p className="text-sm text-[#E6F4EA]/90">{activeScenario.explanation}</p>
                    <button
                      type="button"
                      onClick={() =>
                        setPhishIndex((prev) => (prev + 1) % PHISHING_SCENARIOS.length)
                      }
                      className="btn-hacker-primary !min-h-[40px] !px-4 !py-2 shrink-0"
                    >
                      {phishIndex < PHISHING_SCENARIOS.length - 1
                        ? 'Next Sample'
                        : 'Replay Samples'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: 10-QUESTION CYBERSECURITY QUIZ */}
            {activeTab === 'quiz' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-5 w-5 text-[#00FF88]" aria-hidden="true" />
                    <h3 className="font-display text-2xl font-bold text-foreground">
                      Cybersecurity Knowledge Quiz
                    </h3>
                  </div>
                  {!quizFinished && (
                    <span className="font-mono text-xs tabular-nums text-[#69F0AE]">
                      Question {quizIndex + 1} / {QUIZ_QUESTIONS.length} · Score {currentQuizScore}
                    </span>
                  )}
                </div>

                {quizFinished ? (
                  <div className="mt-6 rounded-2xl border border-[#00FF88]/35 bg-[#08100B] p-6 text-center">
                    <Trophy className="mx-auto h-10 w-10 text-[#00FF88]" aria-hidden="true" />
                    <p className="mt-4 font-mono text-xs uppercase tracking-[0.26em] text-[#69F0AE]">
                      Quiz Completed
                    </p>
                    <p className="mt-2 font-display text-4xl font-extrabold tabular-nums text-white">
                      {currentQuizScore} / {QUIZ_QUESTIONS.length}
                    </p>
                    <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
                      {currentQuizScore >= 8
                        ? 'Strong command of foundational cybersecurity concepts across privacy, authentication, and network defense.'
                        : 'Great practice run! Review the lab modules and try again to raise your accuracy.'}
                    </p>
                    <button
                      type="button"
                      onClick={handleRestartQuiz}
                      className="btn-hacker-primary mt-6"
                    >
                      Restart Quiz
                    </button>
                  </div>
                ) : (
                  <div className="mt-6">
                    <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        style={{
                          width: `${((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                        }}
                        className="h-full rounded-full bg-[#00FF88] transition-all duration-300"
                      />
                    </div>

                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#00FF88]">
                      Topic · {activeQuizQ.topic}
                    </p>
                    <h4 className="mt-2 font-display text-xl font-semibold text-white">
                      {activeQuizQ.question}
                    </h4>

                    <div className="mt-4 grid gap-2.5">
                      {activeQuizQ.options.map((opt, idx) => {
                        const isPicked = selectedQuizOption === idx;
                        const isCorrect = idx === activeQuizQ.correctIndex;
                        const revealed = selectedQuizOption !== undefined;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectQuizOption(idx)}
                            className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                              revealed
                                ? isCorrect
                                  ? 'border-[#00FF88] bg-[#00FF88]/15 text-white'
                                  : isPicked
                                    ? 'border-rose-400 bg-rose-500/15 text-rose-100'
                                    : 'border-white/10 bg-[#090D0A] text-muted-foreground'
                                : 'border-white/15 bg-[#090D0A] text-foreground hover:border-[#00FF88]/60 hover:bg-[#00FF88]/10'
                            }`}
                          >
                            <span>{opt}</span>
                            {revealed && isCorrect && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00FF88]" aria-hidden="true" />
                            )}
                            {revealed && isPicked && !isCorrect && (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {selectedQuizOption !== undefined && (
                      <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[#00FF88]/30 bg-[#07110A] p-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-[#E6F4EA]/90">{activeQuizQ.explanation}</p>
                        <button
                          type="button"
                          onClick={handleNextQuizQuestion}
                          className="btn-hacker-primary !min-h-[40px] !px-5 !py-2 shrink-0"
                        >
                          {quizIndex < QUIZ_QUESTIONS.length - 1
                            ? 'Next Question'
                            : 'View Results'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: 5 SAFE BEGINNER CYBER CHALLENGES */}
            {activeTab === 'challenges' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Terminal className="h-5 w-5 text-[#00FF88]" aria-hidden="true" />
                    <h3 className="font-display text-2xl font-bold text-foreground">
                      Beginner Cyber Defense Challenges
                    </h3>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#00FF88]">
                    {progress.challengePoints} / 100 pts earned
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Safe, fictional simulations designed to build sharp defensive instincts.
                </p>

                <div className="mt-6 space-y-5">
                  {CYBER_CHALLENGES.map((challenge) => {
                    const pickedIdx = challengeSelections[challenge.id];
                    const alreadySolved = progress.completedChallengeIds.includes(challenge.id);
                    const revealed = pickedIdx !== undefined || alreadySolved;
                    const resolvedPicked =
                      pickedIdx !== undefined ? pickedIdx : alreadySolved ? challenge.correctIndex : undefined;

                    return (
                      <div
                        key={challenge.id}
                        className="rounded-xl border border-white/12 bg-[#080C09] p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#00FF88]">
                            {challenge.title}
                          </p>
                          <span className="font-mono text-xs tabular-nums text-[#69F0AE]">
                            {alreadySolved ? `+${challenge.points} pts earned` : `${challenge.points} pts`}
                          </span>
                        </div>

                        <p className="mt-2 text-sm font-medium text-white">{challenge.prompt}</p>

                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {challenge.options.map((opt, idx) => {
                            const isPicked = resolvedPicked === idx;
                            const isCorrect = idx === challenge.correctIndex;
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={revealed}
                                onClick={() =>
                                  handleSelectChallenge(
                                    challenge.id,
                                    idx,
                                    challenge.correctIndex,
                                    challenge.points,
                                  )
                                }
                                className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left font-mono text-xs transition-all ${
                                  revealed
                                    ? isCorrect
                                      ? 'border-[#00FF88] bg-[#00FF88]/15 text-white'
                                      : isPicked
                                        ? 'border-rose-400 bg-rose-500/15 text-rose-100'
                                        : 'border-white/10 bg-[#050706] text-muted-foreground'
                                    : 'border-white/15 bg-[#050706] text-[#E6F4EA] hover:border-[#00FF88]/60 hover:bg-[#00FF88]/10'
                                }`}
                              >
                                <span className="break-all">{opt}</span>
                                {revealed && isCorrect && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00FF88]" aria-hidden="true" />
                                )}
                                {revealed && isPicked && !isCorrect && (
                                  <XCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {revealed && (
                          <p className="mt-3 rounded-lg border border-[#00FF88]/25 bg-[#07110A] px-3.5 py-2.5 text-xs leading-relaxed text-[#E6F4EA]/90">
                            {challenge.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 8. NETWORK SECURITY LEARNING — 6 Interactive Concept Cards */}
        <div className="reveal mt-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.26em] text-[#00FF88]">
                <Network className="h-4 w-4" aria-hidden="true" />
                <span>Network Security Learning</span>
              </div>
              <h3 className="mt-3 font-display text-3xl font-bold text-white md:text-4xl">
                Core Defense Concepts
              </h3>
            </div>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              Explored {progress.networkConceptsExplored.length} / {NETWORK_CONCEPTS.length}
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {NETWORK_CONCEPTS.map((concept) => {
              const isOpen = expandedNetworkId === concept.id;
              return (
                <article
                  key={concept.id}
                  className="glass-panel flex flex-col justify-between rounded-2xl border border-[#00FF88]/20 bg-[#050505]/90 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#00FF88]/55"
                >
                  <div>
                    <div className="rounded-xl border border-white/10 bg-[#080E0A] p-3">
                      <NetworkIllustration id={concept.id} />
                    </div>
                    <h4 className="mt-5 font-display text-xl font-bold text-white">
                      {concept.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {concept.shortDesc}
                    </p>

                    {isOpen && (
                      <div className="mt-4 space-y-2 border-t border-[#00FF88]/20 pt-4 text-sm">
                        <p className="leading-relaxed text-[#E6F4EA]/90">
                          {concept.deepDive}
                        </p>
                        <p className="font-mono text-xs text-[#00FF88]">
                          Key habit: {concept.keyTakeaway}
                        </p>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      recordNetworkConcept(concept.id);
                      setExpandedNetworkId(isOpen ? null : concept.id);
                    }}
                    className="mt-5 inline-flex min-h-[38px] items-center gap-2 self-start font-mono text-xs uppercase tracking-[0.18em] text-[#00FF88] transition-colors hover:text-[#69F0AE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00FF88]"
                  >
                    {isOpen ? (
                      <>
                        <span>Hide Details</span>
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <span>Learn More</span>
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
