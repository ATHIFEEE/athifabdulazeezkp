import { useEffect, useRef, useState } from 'react';
import { SkipForward } from 'lucide-react';

interface SlowMotionLoaderProps {
  videoSrc?: string;
  name?: string;
  onComplete: () => void;
}

const DEFAULT_LOADING_VIDEO =
  '/assets/aistudio/95003e7fb968d5cd067e949702680163_aef56cff.mp4';

export function SlowMotionLoader({
  videoSrc = DEFAULT_LOADING_VIDEO,
  name = 'ATHIF ABDUL AZEEZ',
  onComplete,
}: SlowMotionLoaderProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [fadingOut, setFadingOut] = useState(false);

  const finishTransition = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setFadingOut(true);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 950);
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) {
      finishTransition();
      return;
    }

    const video = videoRef.current;
    if (video) {
      video.playbackRate = 0.62;
      video.defaultPlaybackRate = 0.62;
      video.play().catch(() => {});
    }

    const safetyTimer = window.setTimeout(() => {
      finishTransition();
    }, 10500);

    return () => {
      window.clearTimeout(safetyTimer);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Slow motion loading transition"
      className={`fixed inset-0 z-[58] flex items-center justify-center overflow-hidden bg-black transition-all duration-[950ms] ease-out ${
        fadingOut ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      {/* Slow-motion glitch LOADING video */}
      <div className="animate-slow-zoom relative flex h-full w-full items-center justify-center">
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={() => {
            if (videoRef.current) {
              videoRef.current.playbackRate = 0.62;
            }
          }}
          onPlay={() => {
            if (videoRef.current) {
              videoRef.current.playbackRate = 0.62;
            }
          }}
          onEnded={finishTransition}
          onError={finishTransition}
          className="h-full w-full object-contain md:max-w-4xl"
        />
      </div>

      {/* Subtle green phosphor aura and vignette to blend with green universe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,230,118,0.12)_0%,rgba(0,0,0,0.45)_65%,rgba(0,0,0,0.92)_100%)] mix-blend-screen"
      />
      <div
        aria-hidden="true"
        className="scanline pointer-events-none absolute inset-x-0 h-24 opacity-40"
      />

      {/* Name lockup in Press Start 2P beneath loading bar */}
      <div className="pointer-events-none absolute bottom-16 inset-x-0 flex flex-col items-center px-6 text-center">
        <p className="font-pixel text-base leading-relaxed tracking-wider text-cyber-gradient sm:text-2xl">
          {name}
        </p>
      </div>

      <button
        type="button"
        onClick={finishTransition}
        className="glass-toolbar btn-hacker-outline !absolute bottom-6 right-6 z-20 !min-h-[40px] !rounded-xl !px-4 !py-2 !text-[11px]"
      >
        <span>Skip</span>
        <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
