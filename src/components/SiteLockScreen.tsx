import { Lock } from 'lucide-react';
import type { SiteLockState } from '../hooks/useSiteLock';

interface SiteLockScreenProps {
  lockState: SiteLockState;
  onOpenAdmin: () => void;
}

export function SiteLockScreen({ lockState, onOpenAdmin }: SiteLockScreenProps) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#050505] text-[#E6F4EA]">
      {/* Subtle hacker atmospheric layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(0,255,136,0.08)_0%,rgba(5,5,5,0.78)_60%,#050505_100%)]"
      />
      <div
        aria-hidden="true"
        className="grid-pan pointer-events-none fixed inset-0 z-0 opacity-20"
      />
      <div
        aria-hidden="true"
        className="scanline pointer-events-none fixed inset-x-0 z-0 h-28 opacity-75"
      />

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <div className="glass-panel w-full rounded-3xl border border-cyber/35 bg-[#080C09]/92 p-8 shadow-[0_0_54px_-14px_rgba(0,255,136,0.3)] sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyber/45 bg-cyber/10 text-cyber shadow-[0_0_24px_rgba(0,255,136,0.25)]">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="mt-6 font-mono text-xs uppercase tracking-[0.34em] text-cyber">
            SECURITY STATUS · RESTRICTED
          </p>

          <h1 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
            {lockState.lockTitle}
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-sm font-light leading-relaxed text-[#8BA395] sm:text-base">
            {lockState.lockMessage}
          </p>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="btn-hacker-outline !min-h-[42px] !px-5 !text-xs"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin Unlock (Ctrl+E)</span>
            </button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-cyber/15 bg-[#050505]/85 px-6 py-4 text-center font-mono text-[11px] uppercase tracking-[0.22em] text-[#8BA395]">
        <span className="inline-flex items-center gap-2 text-cyber">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-cyber shadow-[0_0_8px_#00FF88]"
          />
          WEBSITE LOCKED BY ADMINISTRATOR
        </span>
      </footer>
    </div>
  );
}
