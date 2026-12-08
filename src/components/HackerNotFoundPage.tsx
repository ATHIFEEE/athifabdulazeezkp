import { useEffect, useRef, useState } from 'react';
import { Home, Terminal } from 'lucide-react';

interface HackerNotFoundPageProps {
  requestedPath: string;
  onReturnHome: () => void;
  onOpenTerminal: () => void;
  variant?: 'page' | 'embedded';
  active?: boolean;
}

const MATRIX_CHARS = '01アイウエオカキクケコABCDEF0123456789#$%';

const MINI_TERMINAL_OUTPUT = [
  'Searching digital space...',
  'Page not found.',
  'Returning to main system...',
];

export function HackerNotFoundPage({
  requestedPath,
  onReturnHome,
  onOpenTerminal,
  variant = 'page',
  active = true,
}: HackerNotFoundPageProps) {
  const isEmbedded = variant === 'embedded';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visibleLineCount, setVisibleLineCount] = useState(0);

  // Lightweight optimized Matrix falling code background
  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const getSize = () => {
      if (isEmbedded && containerRef.current) {
        return {
          w: Math.max(320, containerRef.current.clientWidth),
          h: Math.max(320, containerRef.current.clientHeight),
        };
      }
      return {
        w: window.innerWidth,
        h: window.innerHeight,
      };
    };

    let { w: width, h: height } = getSize();
    const fontSize = isEmbedded ? 14 : 15;
    let columns = Math.max(12, Math.floor(width / fontSize));
    let drops = Array.from({ length: columns }, () => Math.random() * -40);

    const resize = () => {
      const next = getSize();
      width = next.w;
      height = next.h;
      canvas.width = width;
      canvas.height = height;
      columns = Math.max(12, Math.floor(width / fontSize));
      drops = Array.from({ length: columns }, () => Math.random() * -40);
    };
    resize();

    let resizeObserver: ResizeObserver | null = null;
    if (isEmbedded && containerRef.current && 'ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(containerRef.current);
    } else {
      window.addEventListener('resize', resize);
    }

    if (prefersReducedMotion) {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
      ctx.fillStyle = 'rgba(0, 255, 136, 0.14)';
      for (let i = 0; i < columns; i += 2) {
        const ch = MATRIX_CHARS[i % MATRIX_CHARS.length];
        ctx.fillText(ch, i * fontSize, (i * 37) % Math.max(100, height));
      }
      return () => {
        resizeObserver?.disconnect();
        window.removeEventListener('resize', resize);
      };
    }

    let rafId = 0;
    let lastTick = 0;

    const draw = (now: number) => {
      rafId = window.requestAnimationFrame(draw);
      if (now - lastTick < 48) return;
      lastTick = now;

      ctx.fillStyle = 'rgba(5, 5, 5, 0.12)';
      ctx.fillRect(0, 0, width, height);

      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const ch = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        ctx.fillStyle =
          Math.random() > 0.85
            ? 'rgba(185, 246, 202, 0.55)'
            : 'rgba(0, 255, 136, 0.24)';
        ctx.fillText(ch, x, y);

        if (y > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 1;
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [active, isEmbedded]);

  // Sequenced output inside the mini terminal window (replays each time active becomes true)
  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) {
      setVisibleLineCount(MINI_TERMINAL_OUTPUT.length);
      return;
    }

    setVisibleLineCount(0);
    const timers = MINI_TERMINAL_OUTPUT.map((_, idx) =>
      window.setTimeout(() => {
        setVisibleLineCount(idx + 1);
      }, 420 + idx * 520),
    );

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [active, requestedPath]);

  const positionMode = isEmbedded ? 'absolute' : 'fixed';

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col justify-between overflow-hidden bg-[#050505] text-[#E6F4EA] ${
        isEmbedded ? 'h-full w-full' : 'min-h-screen overflow-x-hidden'
      }`}
    >
      {/* Matrix falling code canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none ${positionMode} inset-0 z-0 h-full w-full`}
      />

      {/* Atmospheric glow, subtle grid & scanline light sweep */}
      <div
        aria-hidden="true"
        className={`pointer-events-none ${positionMode} inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(0,255,136,0.08)_0%,rgba(5,5,5,0.72)_60%,#050505_100%)]`}
      />
      <div
        aria-hidden="true"
        className={`grid-pan pointer-events-none ${positionMode} inset-0 z-0 opacity-20`}
      />
      <div
        aria-hidden="true"
        className={`scanline pointer-events-none ${positionMode} inset-x-0 z-0 h-28 opacity-75`}
      />

      {/* Main Centered Error Display */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center ${
          isEmbedded ? 'px-4 py-8 sm:px-8 sm:py-10' : 'px-5 py-16 sm:px-8'
        }`}
      >
        <div className="w-full">
          {/* Enormous Glitch 404 */}
          <h2
            aria-label="Error 404"
            className={`animate-glitch-404 font-display select-none font-extrabold leading-none tracking-[0.08em] text-[#00FF88] ${
              isEmbedded
                ? 'text-[4.5rem] sm:text-[6.25rem] md:text-[7.5rem]'
                : 'text-[5.5rem] sm:text-[8.5rem] md:text-[11rem]'
            }`}
          >
            404
          </h2>

          <p
            className={`font-mono font-semibold uppercase tracking-[0.34em] text-white ${
              isEmbedded ? 'mt-3 text-sm sm:text-lg' : 'mt-4 text-base sm:text-xl'
            }`}
          >
            ACCESS NOT FOUND
          </p>

          <p className="mx-auto mt-2.5 max-w-xl text-xs font-light tracking-wide text-[#8BA395] sm:text-sm md:text-base">
            Looks like you&apos;ve entered an unknown digital dimension.
          </p>

          {/* Terminal Diagnostic Block */}
          <div
            className={`mx-auto inline-grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-xl border border-[#00FF88]/25 bg-[#080C09]/90 px-4 py-3 text-left font-mono text-[11px] backdrop-blur-md sm:grid-cols-4 sm:gap-x-6 sm:px-5 sm:text-xs ${
              isEmbedded ? 'mt-5' : 'mt-7'
            }`}
          >
            <div>
              <span className="text-slate-500">ERROR_CODE:</span>{' '}
              <span className="text-[#00FF88]">404</span>
            </div>
            <div>
              <span className="text-slate-500">LOCATION:</span>{' '}
              <span className="text-white">UNKNOWN</span>
            </div>
            <div>
              <span className="text-slate-500">STATUS:</span>{' '}
              <span className="text-amber-300">PAGE NOT FOUND</span>
            </div>
            <div>
              <span className="text-slate-500">SYSTEM:</span>{' '}
              <span className="text-[#00FF88]">ONLINE</span>
            </div>
          </div>

          {/* Interactive Mini Terminal Window */}
          <div
            className={`mx-auto max-w-xl overflow-hidden rounded-2xl border border-[#00FF88]/30 bg-[#080B09]/95 text-left shadow-[0_0_48px_-14px_rgba(0,255,136,0.3)] backdrop-blur-xl ${
              isEmbedded ? 'mt-5' : 'mt-8'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#00FF88]/20 bg-[#0D110E] px-4 py-2">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8BA395] sm:text-[11px]">
                ATHIFEE TERMINAL · LOCATOR
              </span>
            </div>

            <div className="space-y-1.5 px-4 py-3.5 font-mono text-xs leading-relaxed sm:px-5 sm:py-4 sm:text-sm">
              <p className="text-[#00FF88]">
                <span className="text-[#00FF88]/75">visitor@athifee:~$</span>{' '}
                <span className="text-white">locate page</span>
                {requestedPath && requestedPath !== '/' && (
                  <span className="ml-2 text-slate-500">({requestedPath})</span>
                )}
              </p>

              <div className="min-h-[68px] space-y-1 pt-1 text-[#E6F4EA]/90">
                {MINI_TERMINAL_OUTPUT.slice(0, visibleLineCount).map((line, i) => (
                  <p
                    key={line}
                    className={
                      i === 1
                        ? 'text-rose-400'
                        : i === 2
                          ? 'text-[#69F0AE]'
                          : 'text-[#E6F4EA]/85'
                    }
                  >
                    {line}
                  </p>
                ))}
                <span
                  aria-hidden="true"
                  className="mt-1 inline-block h-4 w-2 animate-pulse bg-[#00FF88] align-middle"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div
            className={`flex flex-wrap items-center justify-center gap-3.5 sm:gap-4 ${
              isEmbedded ? 'mt-6' : 'mt-9'
            }`}
          >
            <button
              type="button"
              onClick={onReturnHome}
              className="btn-hacker-primary !min-h-[44px] !px-5 hover:shadow-[0_0_26px_rgba(0,255,136,0.45)] sm:!px-6"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>[ RETURN TO HOME ]</span>
            </button>
            <button
              type="button"
              onClick={onOpenTerminal}
              className="btn-hacker-outline !min-h-[44px] !border-[#00FF88]/60 !px-5 hover:shadow-[0_0_26px_rgba(0,255,136,0.35)] sm:!px-6"
            >
              <Terminal className="h-4 w-4" aria-hidden="true" />
              <span>[ OPEN TERMINAL ]</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Quote & System Indicator */}
      <div className="relative z-10 border-t border-[#00FF88]/15 bg-[#050505]/85 px-5 py-3.5 backdrop-blur-md sm:px-6 sm:py-4">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 text-center font-mono text-[10px] uppercase tracking-[0.2em] sm:flex-row sm:text-[11px]">
          <p className="text-[#8BA395]">
            “EVEN THE BEST EXPLORERS SOMETIMES LOSE THEIR WAY.”
          </p>
          <p className="flex items-center gap-2 text-[#00FF88] whitespace-nowrap shrink-0">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#00FF88] shadow-[0_0_10px_#00FF88]"
            />
            <span>SYSTEM OPERATIONAL</span>
          </p>
        </div>
      </div>
    </div>
  );
}
