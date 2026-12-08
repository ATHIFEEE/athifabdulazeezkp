import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Lock,
  Mail,
  Menu,
  Terminal,
  X,
} from 'lucide-react';
import { DISCIPLINE_FILTERS, NAV_LINKS } from './data/portfolioData';
import type { DisciplineCategory, DisciplineItem } from './types/siteContent';
import { useSiteContent } from './hooks/useSiteContent';
import { ResilientImage } from './components/ResilientImage';
import { GalleryLightbox } from './components/GalleryLightbox';
import { ContactInquiry } from './components/ContactInquiry';
import { AdminPortalModal } from './components/AdminPortalModal';
import { CursorShockOverlay } from './components/CursorShockOverlay';
import { IntroSequence } from './components/IntroSequence';
import { SlowMotionLoader } from './components/SlowMotionLoader';
import { TerminalSection } from './components/TerminalSection';
import { CyberLabSection } from './components/CyberLabSection';
import { HackerNotFoundPage } from './components/HackerNotFoundPage';
import {
  DisciplineHoverPreview,
  DisciplinePreviewArtwork,
} from './components/DisciplineHoverPreview';
import { getServiceForDisciplineId } from './services/inquiriesService';
import { useSiteLock } from './hooks/useSiteLock';
import { SiteLockScreen } from './components/SiteLockScreen';

function isKnownRoute(pathname: string): boolean {
  const normalized = pathname === '' ? '/' : pathname;
  return normalized === '/' || normalized === '/index.html';
}

function useReveal(dependencyKey: string) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
          }
        });
      },
      { threshold: 0.12 },
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [dependencyKey]);
}

function Eyebrow({ n, label }: { n: string; label: string }) {
  return (
    <p className="mb-6 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.35em] text-cyber">
      <span className="tabular-nums">{n}</span>
      <span className="h-px w-12 bg-cyber/60" aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}

export default function App() {
  const {
    content,
    updateContent,
    resetContent,
    verifyPassword,
    changePassword,
  } = useSiteContent();

  const { siteLock, savingSiteLock, updateSiteLock } = useSiteLock();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<DisciplineCategory>('all');
  const [expandedDisciplineId, setExpandedDisciplineId] = useState<string | null>(null);
  const [hoveredDiscipline, setHoveredDiscipline] = useState<{
    item: DisciplineItem;
    x: number;
    y: number;
  } | null>(null);
  const [selectedContactService, setSelectedContactService] = useState<{
    service?: string;
    tick: number;
  }>({ tick: 0 });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [outroResponse, setOutroResponse] = useState<'idle' | 'declined'>('idle');
  const [outroMode, setOutroMode] = useState<'game-over' | '404'>('game-over');
  const [outroCycleTick, setOutroCycleTick] = useState(0);

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [introStage, setIntroStage] = useState<'intro' | 'loading' | 'done'>('intro');
  const [slowReveal, setSlowReveal] = useState(false);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/',
  );
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);

  const isNotFound = !isKnownRoute(currentPath);

  useEffect(() => {
    const syncPath = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', syncPath);
    return () => window.removeEventListener('popstate', syncPath);
  }, []);

  // Switch between Game Over and 404 showcase every 8 seconds at the bottom of the page
  useEffect(() => {
    if (isNotFound) return;
    const timer = window.setTimeout(() => {
      setOutroMode((prev) => (prev === 'game-over' ? '404' : 'game-over'));
      setOutroCycleTick((prev) => prev + 1);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [isNotFound, outroMode, outroCycleTick]);

  useEffect(() => {
    const video = bgVideoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {});
  }, [content.globalBackgroundVideo, isNotFound]);

  useReveal(
    `${activeFilter}-${content.about.disciplines.length}-${content.gallery.frames.length}-${isNotFound ? '404' : 'main'}-${siteLock.locked ? 'locked' : 'open'}`,
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Global Ctrl+E (or Cmd+E) shortcut to toggle Admin Portal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setAdminOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredDisciplines = useMemo(() => {
    if (activeFilter === 'all') return content.about.disciplines;
    return content.about.disciplines.filter((item) => item.category === activeFilter);
  }, [activeFilter, content.about.disciplines]);

  const jumpToContact = (disciplineId?: string) => {
    setHoveredDiscipline(null);
    if (disciplineId) {
      setSelectedContactService((prev) => ({
        service: getServiceForDisciplineId(disciplineId),
        tick: prev.tick + 1,
      }));
    }
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (siteLock.locked) {
    return (
      <>
        <SiteLockScreen
          lockState={siteLock}
          onOpenAdmin={() => setAdminOpen(true)}
        />
        <AdminPortalModal
          isOpen={adminOpen}
          isUnlocked={adminUnlocked}
          content={content}
          siteLock={siteLock}
          savingSiteLock={savingSiteLock}
          onUpdateSiteLock={updateSiteLock}
          onClose={() => setAdminOpen(false)}
          onUnlock={(pw) => {
            const ok = verifyPassword(pw);
            if (ok) setAdminUnlocked(true);
            return ok;
          }}
          onLock={() => setAdminUnlocked(false)}
          onSaveContent={updateContent}
          onResetContent={resetContent}
          onChangePassword={changePassword}
        />
        <CursorShockOverlay />
      </>
    );
  }

  if (isNotFound) {
    return (
      <>
        <HackerNotFoundPage
          requestedPath={currentPath}
          onReturnHome={() => {
            window.history.pushState({}, '', '/');
            setCurrentPath('/');
            setIntroStage('done');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenTerminal={() => {
            window.history.pushState({}, '', '/#terminal');
            setCurrentPath('/');
            setIntroStage('done');
            window.setTimeout(() => {
              document.getElementById('terminal')?.scrollIntoView({ behavior: 'smooth' });
            }, 80);
          }}
        />
        <CursorShockOverlay />
      </>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden text-foreground">
      {/* Single Global Background Video Layer across the entire website */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#020403]">
        <video
          ref={bgVideoRef}
          key={content.globalBackgroundVideo}
          src={content.globalBackgroundVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={() => {
            bgVideoRef.current?.play().catch(() => {});
          }}
          className="h-full w-full object-cover opacity-90 brightness-110 contrast-110"
        />
        <div className="orb absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-cyber/10 blur-3xl" />
        <div className="orb orb-2 absolute right-[-10%] top-1/3 h-[620px] w-[620px] rounded-full bg-cyber-soft/8 blur-3xl" />
        <div className="grid-pan absolute inset-0 opacity-20" />
        <div className="scanline absolute inset-x-0 h-32" />
        <div className="absolute inset-0 bg-black/25" />
      </div>

      {/* Top Glassmorphic Toolbar (3-zone contract) */}
      <header className="fixed inset-x-0 top-0 z-40 px-4 pt-3">
        <nav
          key={introStage === 'done' ? 'nav-active' : 'nav-idle'}
          aria-label="Primary navigation"
          className={`glass-toolbar toolbar-shock-enter mx-auto flex max-w-7xl items-center justify-between gap-8 rounded-2xl px-5 py-3 transition-all duration-300 ${
            scrolled ? 'border-white/20' : ''
          }`}
        >
          <a
            href="#home"
            className="font-pixel text-base font-normal tracking-[0.14em] text-cyber-gradient whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyber sm:text-lg"
          >
            {content.brandWordmark}
          </a>

          <ul className="hidden items-center gap-4 lg:flex xl:gap-6">
            {NAV_LINKS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="group relative py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors duration-200 hover:text-cyber whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyber xl:text-xs xl:tracking-[0.2em]"
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-cyber transition-transform duration-200 group-hover:scale-x-100"
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contact"
              className="btn-hacker-outline !hidden !min-h-[40px] !px-5 !py-2 lg:!inline-flex"
            >
              Contact
            </a>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="btn-hacker-outline !min-h-[44px] !w-11 !p-0 lg:!hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <ul className="glass-toolbar toolbar-shock-enter mx-auto mt-2 flex max-w-7xl flex-col gap-1 rounded-2xl px-6 py-4 lg:hidden">
            {[...NAV_LINKS, { id: 'contact', label: 'Contact' }].map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 font-mono text-base uppercase tracking-[0.2em] text-foreground transition-colors hover:text-cyber"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      <main className="relative z-10">
        {/* HOME / HERO */}
        <section
          id="home"
          className="relative flex min-h-screen items-end overflow-hidden"
        >
          <div
            key={introStage === 'done' ? 'hero-active' : 'hero-idle'}
            className="relative mx-auto grid w-full max-w-7xl items-end gap-12 px-6 pb-20 pt-28 md:pb-28 lg:grid-cols-[minmax(0,1fr)_420px]"
          >
            <div className="min-w-0">
              <p
                className={`${slowReveal ? 'animate-rise-slow' : 'animate-rise'} mb-6 font-mono text-xs uppercase tracking-[0.42em] text-cyber`}
              >
                {content.hero.kicker}
              </p>
              <h1
                className={`${slowReveal ? 'animate-rise-slow [animation-delay:.3s]' : 'animate-rise [animation-delay:.15s]'} font-pixel pb-2 text-3xl font-normal leading-[1.32] tracking-normal text-balance sm:text-5xl md:text-[3.2rem] xl:text-[3.85rem]`}
              >
                <span className="text-cyber-gradient">{content.hero.firstName}</span>
                <br />
                <span className="text-foreground">{content.hero.lastName}</span>
              </h1>
              <p
                className={`${slowReveal ? 'animate-rise-slow [animation-delay:.6s]' : 'animate-rise [animation-delay:.3s]'} mt-8 max-w-xl text-lg font-light leading-relaxed text-foreground/90 md:text-2xl`}
              >
                {content.hero.taglineLead}{' '}
                <span className="text-cyber-soft">{content.hero.taglineHighlight}</span>
              </p>
              <div
                className={`${slowReveal ? 'animate-rise-slow [animation-delay:.9s]' : 'animate-rise [animation-delay:.45s]'} mt-10 flex flex-wrap items-center gap-4`}
              >
                <a href="#about" className="btn-hacker-primary">
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                  <span>{content.hero.primaryCta}</span>
                </a>
                <a href="#contact" className="btn-hacker-outline">
                  <span>{content.hero.secondaryCta}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Profile Portrait Frame — Tactical Chamfered Octagon matching Home Controls */}
            <div
              className={`${slowReveal ? 'animate-rise-slow [animation-delay:.7s]' : 'animate-rise [animation-delay:.35s]'} relative mx-auto aspect-square w-72 sm:w-88 lg:w-[390px]`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 rounded-sm border border-cyber/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-2.5 -top-2.5 h-6 w-6 border-l-2 border-t-2 border-cyber"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2.5 -top-2.5 h-6 w-6 border-r-2 border-t-2 border-cyber"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2.5 -left-2.5 h-6 w-6 border-b-2 border-l-2 border-cyber"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2.5 -right-2.5 h-6 w-6 border-b-2 border-r-2 border-cyber"
              />
              <div className="hacker-portrait-octagon relative h-full w-full overflow-hidden p-[3px] shadow-[0_0_48px_-10px_rgba(0,230,118,0.45)] transition-shadow duration-300 hover:shadow-[0_0_62px_-6px_rgba(0,230,118,0.65)]">
                <div className="ring-spin absolute inset-[-25%]" aria-hidden="true" />
                <div className="hacker-portrait-octagon-inner relative flex h-full w-full items-center justify-center overflow-hidden bg-card">
                  <ResilientImage
                    src={content.hero.profileImage}
                    alt={`Portrait of ${content.hero.firstName} ${content.hero.lastName}`}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>

          <a
            href="#about"
            className="absolute bottom-8 right-6 hidden items-center gap-3 font-mono text-[10px] uppercase tracking-[0.4em] text-muted-foreground transition-colors hover:text-cyber md:flex"
          >
            Scroll <span className="h-px w-16 bg-cyber/60" aria-hidden="true" />
          </a>
        </section>

        {/* ABOUT ME — Sculpted Oval Hacker Pods */}
        <section id="about" className="mx-auto max-w-7xl px-6 py-28 md:py-32">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="reveal max-w-3xl">
              <Eyebrow
                n={content.about.eyebrowNumber}
                label={content.about.eyebrowLabel}
              />
              <h2 className="font-display text-3xl font-extrabold leading-tight tracking-wide text-balance sm:text-4xl md:text-5xl lg:text-6xl">
                {content.about.headingLead}{' '}
                <span className="text-cyber-gradient">
                  {content.about.headingAccent}
                </span>
              </h2>
              <p className="mt-6 text-lg font-light tracking-wide text-muted-foreground md:text-xl">
                {content.about.subtitle}
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter cybersecurity disciplines"
              className="reveal glass-toolbar flex flex-wrap gap-1 rounded-full p-1.5 self-start lg:flex-nowrap lg:self-end"
            >
              {DISCIPLINE_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveFilter(filter.id)}
                    className={`btn-hacker-tab rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyber ${
                      isActive
                        ? 'bg-cyber-gradient font-semibold text-primary-foreground'
                        : 'text-muted-foreground hover:text-cyber'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDisciplines.map((item, i) => {
              const isExpanded = expandedDisciplineId === item.id;
              const floatVariant = `hacker-oval-float-${(i % 3) + 1}`;
              return (
                <div
                  key={item.id}
                  style={{ transitionDelay: `${i * 60}ms` }}
                  className="reveal flex"
                >
                  <article
                    onMouseEnter={(e) =>
                      setHoveredDiscipline({ item, x: e.clientX, y: e.clientY })
                    }
                    onMouseMove={(e) =>
                      setHoveredDiscipline({ item, x: e.clientX, y: e.clientY })
                    }
                    onMouseLeave={() => setHoveredDiscipline(null)}
                    className={`hacker-oval-card hacker-oval-float ${floatVariant} group relative flex w-full flex-col items-center justify-between overflow-hidden px-10 py-12 text-center backdrop-blur-sm`}
                  >
                    <div className="w-full">
                      <div className="flex items-center justify-center gap-3 font-mono text-xs text-muted-foreground">
                        <span className="tabular-nums text-cyber">{item.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="uppercase tracking-[0.2em]">
                          {item.category}
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-2xl font-semibold uppercase tracking-wide text-foreground transition-colors group-hover:text-cyber">
                        {item.title}
                      </h3>
                      <p className="mt-3 font-light leading-relaxed text-foreground/85">
                        {item.lead}
                      </p>
                      {item.quote && (
                        <p className="mt-1.5 font-light italic leading-relaxed text-muted-foreground">
                          {item.quote}
                        </p>
                      )}
                    </div>

                    <div className="mt-7 w-full border-t border-border/80 pt-5">
                      {item.focusTitle && item.focusTitle !== item.title && (
                        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyber">
                          {item.focusTitle}
                        </p>
                      )}
                      {item.focusDetail && (
                        <p className="mt-2 text-sm font-light text-muted-foreground">
                          {item.focusDetail}
                        </p>
                      )}

                      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedDisciplineId(isExpanded ? null : item.id)
                          }
                          className="btn-hacker-outline !min-h-[40px] !px-4 !py-2 !text-[11px]"
                        >
                          <span>{isExpanded ? 'Hide Focus' : 'Focus Areas'}</span>
                          <ArrowUpRight
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                              isExpanded ? 'rotate-90' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpToContact(item.id)}
                          className="btn-hacker-primary !min-h-[40px] !px-4 !py-2 !text-[11px]"
                        >
                          <span>Contact</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 space-y-4 border-t border-border/70 pt-4 text-left">
                          <div className="lg:hidden">
                            <DisciplinePreviewArtwork discipline={item} />
                          </div>
                          <ul className="space-y-2 font-mono text-xs text-foreground/85">
                            {item.studyTopics.map((topic) => (
                              <li key={topic} className="flex items-start gap-2">
                                <span className="text-cyber" aria-hidden="true">
                                  &gt;
                                </span>
                                <span>{topic}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </section>

        {/* MY WORLD */}
        <section
          id="world"
          className="border-y border-border/60 bg-transparent py-28 md:py-32"
        >
          <div className="mx-auto max-w-7xl px-6">
            <div className="reveal max-w-3xl">
              <Eyebrow
                n={content.world.eyebrowNumber}
                label={content.world.eyebrowLabel}
              />
              <h2 className="font-display text-3xl font-bold leading-tight tracking-wide text-balance sm:text-4xl md:text-5xl">
                {content.world.headingLead}{' '}
                <span className="text-cyber-gradient">
                  {content.world.headingAccent}
                </span>
              </h2>
              <p className="mt-6 text-lg font-light leading-relaxed text-muted-foreground">
                {content.world.subtitle}
              </p>
            </div>

            <div className="reveal glass-panel mt-16 rounded-[3rem] px-8 py-8 md:px-12 md:py-10">
              <p className="font-mono text-base font-semibold uppercase tracking-[0.22em] text-cyber">
                {content.world.mindsetTitle}
              </p>
              <p className="mt-3 max-w-2xl text-base font-light leading-relaxed text-foreground/85 md:text-lg">
                {content.world.mindsetDescription}
              </p>
            </div>

            <p className="reveal mt-16 font-mono text-base uppercase tracking-[0.25em] text-cyber">
              {content.world.discoveriesTitle}
            </p>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {content.world.discoveries.map((item, i) => (
                <div
                  key={`${item.index}-${item.title}`}
                  style={{ transitionDelay: `${i * 90}ms` }}
                  className="reveal hacker-oval-card group px-9 py-10 text-center backdrop-blur-sm"
                >
                  <p className="font-mono text-sm tabular-nums text-cyber">
                    {item.index}
                  </p>
                  <h3 className="mt-6 font-display text-2xl font-semibold tracking-wide transition-colors group-hover:text-cyber">
                    {item.title}
                  </h3>
                  <p className="mt-4 font-light leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="reveal mt-20 text-center">
              <blockquote className="font-display text-2xl font-semibold text-cyber-gradient text-balance md:text-4xl">
                {content.world.quote}
              </blockquote>
              <p className="mt-6 font-mono text-xs uppercase tracking-[0.35em] text-cyber/85">
                {content.world.quoteCaption}
              </p>
            </div>
          </div>
        </section>

        {/* GALLERY */}
        <section id="gallery" className="mx-auto max-w-7xl px-6 py-28 md:py-32">
          <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Eyebrow
                n={content.gallery.eyebrowNumber}
                label={content.gallery.eyebrowLabel}
              />
              <h2 className="font-display text-3xl font-bold tracking-wide text-balance sm:text-4xl md:text-5xl">
                {content.gallery.headingLead}{' '}
                <span className="text-cyber-gradient">
                  {content.gallery.headingAccent}
                </span>
              </h2>
            </div>

            <div className="glass-toolbar flex items-center rounded-2xl px-4 py-2.5">
              <p className="px-2 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
                {content.gallery.helperText}
              </p>
            </div>
          </div>

          <div className="mt-16 grid auto-rows-[260px] gap-4 md:grid-cols-3">
            {content.gallery.frames.map((frame, index) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className={`reveal group relative overflow-hidden rounded-3xl border border-border bg-card/85 text-left transition-colors hover:border-cyber/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber ${frame.gridClass}`}
              >
                <ResilientImage
                  src={frame.src}
                  alt={frame.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-background/95 via-background/60 to-transparent p-6 opacity-90 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                  <div>
                    <p className="font-display text-sm font-semibold tracking-wide text-foreground">
                      {frame.title}
                    </p>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.22em] text-cyber">
                      {frame.alt}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-cyber/85">
                    0{index + 1}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ACHIEVEMENTS */}
        <section
          id="achievements"
          className="border-t border-border/60 bg-transparent py-28 md:py-32"
        >
          <div className="mx-auto max-w-5xl px-6">
            <div className="reveal text-center">
              <div className="flex justify-center">
                <Eyebrow
                  n={content.achievements.eyebrowNumber}
                  label={content.achievements.eyebrowLabel}
                />
              </div>
              <h2 className="font-display text-3xl font-bold tracking-wide text-balance sm:text-4xl md:text-5xl">
                {content.achievements.headingLead}{' '}
                <span className="text-cyber-gradient">
                  {content.achievements.headingAccent}
                </span>
              </h2>
            </div>

            <ol className="mt-20 space-y-0">
              {content.achievements.items.map((item, idx) => (
                <li
                  key={`${item.year}-${item.title}-${idx}`}
                  className="reveal group grid grid-cols-[88px_minmax(0,1fr)] gap-6 border-b border-border py-10 transition-colors hover:border-cyber/50 md:grid-cols-[160px_minmax(0,1fr)]"
                >
                  <span className="font-mono text-2xl font-semibold tabular-nums text-cyber md:text-4xl">
                    {item.year}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-semibold tracking-wide text-foreground transition-colors group-hover:text-cyber md:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-2 font-light text-muted-foreground">
                      {item.description}
                    </p>
                    <p className="mt-2 font-mono text-xs text-muted-foreground/80">
                      {item.context}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* MY TERMINAL */}
        <TerminalSection content={content} />

        {/* CYBER LAB */}
        <CyberLabSection />

        {/* CONTACT */}
        <section
          id="contact"
          className="relative flex min-h-[85vh] items-center overflow-hidden border-t border-border/60 bg-transparent"
        >
          <div className="relative mx-auto w-full max-w-5xl px-6 py-28 text-center md:py-32">
            <div className="reveal">
              <div className="flex justify-center">
                <Eyebrow
                  n={content.contact.eyebrowNumber}
                  label={content.contact.eyebrowLabel}
                />
              </div>
              <h2 className="font-display text-3xl font-extrabold leading-tight tracking-wide text-balance sm:text-5xl md:text-6xl lg:text-7xl">
                {content.contact.headingLead} <br />
                <span className="text-cyber-gradient">
                  {content.contact.headingAccent}
                </span>
              </h2>
              <ContactInquiry
                emailAddress={content.contact.email}
                phoneNumber={content.contact.phone}
                location={content.contact.location}
                socialChannels={content.contact.socialChannels}
                preselectedService={selectedContactService.service}
                selectionTick={selectedContactService.tick}
              />
            </div>
          </div>
        </section>

        {/* CLOSING SHOWCASE — GAME OVER & HACKER 404 CYCLING EVERY 8 SECONDS */}
        <section
          id="outro"
          aria-label="Closing showcase alternating between Game Over and 404 screen every 8 seconds"
          className="relative border-t border-border/60 bg-transparent px-6 py-20 md:py-28"
        >
          <div className="reveal glass-panel relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-cyber/30 bg-[#050505]">
            {/* Top mode bar + 8-second cycle progress */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-cyber/20 bg-[#080C09]/95 px-4 py-3 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOutroMode('game-over');
                    setOutroCycleTick((prev) => prev + 1);
                  }}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                    outroMode === 'game-over'
                      ? 'border-cyber/60 bg-cyber/15 text-cyber'
                      : 'border-white/10 text-muted-foreground hover:border-cyber/35 hover:text-foreground'
                  }`}
                >
                  01 // Game Over
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOutroMode('404');
                    setOutroCycleTick((prev) => prev + 1);
                  }}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                    outroMode === '404'
                      ? 'border-cyber/60 bg-cyber/15 text-cyber'
                      : 'border-white/10 text-muted-foreground hover:border-cyber/35 hover:text-foreground'
                  }`}
                >
                  02 // 404 Access Not Found
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-cyber/85">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyber"
                  />
                  Auto Cycle · 8s
                </span>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/5"
              >
                <div
                  key={`${outroMode}-${outroCycleTick}`}
                  className="animate-outro-8s h-full w-full bg-cyber shadow-[0_0_8px_rgba(0,255,136,0.65)]"
                />
              </div>
            </div>

            {/* Dual-stage container: both views share the same frame & crossfade cleanly */}
            <div className="grid">
              {/* Slide 1: GAME OVER / SEE AGAIN? */}
              <div
                aria-hidden={outroMode !== 'game-over'}
                className={`[grid-area:1/1] flex items-center justify-center bg-black transition-all duration-700 ${
                  outroMode === 'game-over'
                    ? 'z-10 opacity-100 scale-100 pointer-events-auto'
                    : 'z-0 opacity-0 scale-[0.985] pointer-events-none'
                }`}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <video
                    src="/assets/game-over-see-again.mp4"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    className="h-full w-full object-cover"
                  />

                  {/* Interactive SEE AGAIN? overlay */}
                  <div className="absolute inset-x-0 top-[67%] z-10 flex flex-col items-center justify-center px-4 text-center">
                    <p className="font-pixel text-xs tracking-[0.22em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:text-sm md:text-base">
                      SEE AGAIN?
                    </p>

                    {outroResponse === 'declined' ? (
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-cyber-soft">
                        Session paused · Scroll up anytime
                      </p>
                    ) : (
                      <div className="mt-2.5 flex items-center justify-center gap-6">
                        <button
                          type="button"
                          onClick={() => {
                            setOutroResponse('idle');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            setSlowReveal(false);
                            setIntroStage('intro');
                          }}
                          className="font-pixel min-h-[36px] px-3 py-1 text-xs tracking-[0.18em] text-white transition-all hover:scale-105 hover:text-cyber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber sm:text-sm"
                        >
                          YES
                        </button>
                        <button
                          type="button"
                          onClick={() => setOutroResponse('declined')}
                          className="font-pixel min-h-[36px] px-3 py-1 text-xs tracking-[0.18em] text-red-500 transition-all hover:scale-105 hover:text-red-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 sm:text-sm"
                        >
                          NO
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Slide 2: HACKER 404 ACCESS NOT FOUND */}
              <div
                aria-hidden={outroMode !== '404'}
                className={`[grid-area:1/1] transition-all duration-700 ${
                  outroMode === '404'
                    ? 'z-10 opacity-100 scale-100 pointer-events-auto'
                    : 'z-0 opacity-0 scale-[0.985] pointer-events-none'
                }`}
              >
                <HackerNotFoundPage
                  variant="embedded"
                  active={outroMode === '404'}
                  requestedPath="/unknown-dimension"
                  onReturnHome={() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenTerminal={() => {
                    document.getElementById('terminal')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 px-4 pb-6 pt-4">
        <div className="glass-toolbar mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 rounded-2xl px-6 py-5 text-center font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground md:flex-row">
          <p>{content.footerText}</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => {
                setSlowReveal(false);
                setIntroStage('intro');
              }}
              className="inline-flex items-center gap-2 text-[11px] text-muted-foreground/90 transition-colors hover:text-cyber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber whitespace-nowrap shrink-0"
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
            <button
              type="button"
              onClick={() => {
                window.history.pushState({}, '', '/404');
                setCurrentPath('/404');
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="inline-flex items-center gap-2 text-[11px] text-muted-foreground/90 transition-colors hover:text-cyber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber whitespace-nowrap shrink-0"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>404 Page</span>
            </button>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-2 text-[11px] text-muted-foreground/90 transition-colors hover:text-cyber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin Portal (Ctrl+E)</span>
            </button>
          </div>
        </div>
      </footer>

      <GalleryLightbox
        frames={content.gallery.frames}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />

      <AdminPortalModal
        isOpen={adminOpen}
        isUnlocked={adminUnlocked}
        content={content}
        siteLock={siteLock}
        savingSiteLock={savingSiteLock}
        onUpdateSiteLock={updateSiteLock}
        onClose={() => setAdminOpen(false)}
        onUnlock={(pw) => {
          const ok = verifyPassword(pw);
          if (ok) setAdminUnlocked(true);
          return ok;
        }}
        onLock={() => setAdminUnlocked(false)}
        onSaveContent={updateContent}
        onResetContent={resetContent}
        onChangePassword={changePassword}
      />

      {introStage === 'intro' && (
        <IntroSequence
          heading="HI I AM ATHIFEEE"
          subtitle={`${content.hero.taglineLead} ${content.hero.taglineHighlight}`}
          onComplete={() => setIntroStage('loading')}
          onSkip={() => {
            setSlowReveal(true);
            setIntroStage('done');
          }}
        />
      )}

      {introStage === 'loading' && (
        <SlowMotionLoader
          name="HI I AM ATHIFEEE"
          onComplete={() => {
            setSlowReveal(true);
            setIntroStage('done');
          }}
        />
      )}

      <DisciplineHoverPreview
        discipline={hoveredDiscipline?.item ?? null}
        x={hoveredDiscipline?.x ?? 0}
        y={hoveredDiscipline?.y ?? 0}
      />

      {/* Quick Side Contact Dock — keeps Contact reachable from anywhere */}
      {introStage === 'done' && (
        <>
          <button
            type="button"
            onClick={() => jumpToContact()}
            aria-label="Jump to Contact section"
            className="glass-toolbar group fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 rounded-2xl border border-cyber/45 px-2.5 py-4 text-cyber shadow-[0_0_28px_-8px_rgba(0,255,136,0.45)] transition-all duration-200 hover:-translate-x-1 hover:border-cyber hover:bg-cyber/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber md:flex"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 animate-pulse rounded-full bg-cyber shadow-[0_0_8px_#00FF88]"
            />
            <Mail className="h-4 w-4 transition-transform group-hover:scale-110" aria-hidden="true" />
            <span className="[writing-mode:vertical-rl] font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-foreground transition-colors group-hover:text-cyber">
              Contact
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => jumpToContact()}
            aria-label="Jump to Contact section"
            className="glass-toolbar fixed bottom-5 right-4 z-30 inline-flex items-center gap-2 rounded-xl border border-cyber/50 px-3.5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyber shadow-[0_0_24px_-6px_rgba(0,255,136,0.45)] md:hidden"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyber"
            />
            <span>Contact</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </>
      )}

      <CursorShockOverlay />
    </div>
  );
}
